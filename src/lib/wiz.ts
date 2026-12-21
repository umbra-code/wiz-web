// UDP client for WiZ bulbs (JSON over UDP port 38899).
// SERVER ONLY (Node). Never import this from a client component: browsers have
// no 'dgram' and no UDP.
//
// The server is deliberately "dumb": it is told which IP to talk to. WHICH bulb
// to use (choice + memory) is decided by the client (localStorage). The server
// only knows how to (a) send a command to an IP and (b) scan the network
// (broadcast and, if nothing answers, a per-IP sweep).
import dgram from 'node:dgram';
import os from 'node:os';
import { isPrivateIPv4 } from './ip';
import { SCENE_IDS } from './scenes';
import type { SetPilotParams, WizResponse, PilotResult, DiscoveredBulb } from './types';

const PORT = 38899;
const BROADCAST = '255.255.255.255';
const TIMEOUT_MS = 2000;
const RESEND_MS = 500;
const DISCOVER_WINDOW_MS = 900;
const SWEEP_WINDOW_MS = 1500;
const PROBE_RESEND_MS = 400;
/** Max IPs swept per interface. Networks larger than /22 only sweep their own /24. */
const MAX_SWEEP_HOSTS = 1022;

const ipToInt = (ip: string) => ip.split('.').reduce((acc, o) => ((acc << 8) | Number(o)) >>> 0, 0);
const intToIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');

interface PrivateIface {
  ip: number;
  mask: number;
}

/** This machine's non-internal IPv4 interfaces on private networks. */
function privateInterfaces(): PrivateIface[] {
  const out: PrivateIface[] = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family !== 'IPv4' || a.internal || !isPrivateIPv4(a.address)) continue;
      out.push({ ip: ipToInt(a.address), mask: ipToInt(a.netmask) });
    }
  }
  return out;
}

/**
 * Broadcast targets: the global one plus each interface's directed broadcast
 * (e.g. 192.168.1.255). On Windows, 255.255.255.255 may leave through a single
 * interface (VPN, Hyper-V…) and never reach the bulb.
 */
function broadcastTargets(): string[] {
  const targets = new Set([BROADCAST]);
  for (const { ip, mask } of privateInterfaces()) targets.add(intToIp((ip | ~mask) >>> 0));
  return [...targets];
}

/** Every host IP of the local subnets (except our own). Used by the sweep. */
function sweepTargets(): string[] {
  const targets = new Set<string>();
  for (const iface of privateInterfaces()) {
    let mask = iface.mask;
    if (~mask >>> 0 > MAX_SWEEP_HOSTS + 1) mask = 0xffffff00; // huge network -> just its /24
    const network = (iface.ip & mask) >>> 0;
    const broadcast = (iface.ip | ~mask) >>> 0;
    for (let n = network + 1; n < broadcast; n++) {
      if (n === iface.ip) continue;
      const host = intToIp(n);
      if (isPrivateIPv4(host)) targets.add(host);
    }
  }
  return [...targets];
}

/**
 * Sends getSystemConfig to every target from ONE socket and collects replies
 * for `windowMs`. Only WiZ devices answer (they listen on 38899).
 */
function probe(targets: string[], windowMs: number): Promise<DiscoveredBulb[]> {
  return new Promise((resolve) => {
    const socket = dgram.createSocket('udp4');
    // Keyed by IP: with several targets, a bulb may answer more than once.
    const results = new Map<string, DiscoveredBulb>();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try {
        socket.close();
      } catch {
        /* already closed */
      }
      resolve([...results.values()]);
    };

    socket.on('message', (buf, rinfo) => {
      if (!isPrivateIPv4(rinfo.address)) return;
      try {
        const data = JSON.parse(buf.toString()) as {
          result?: { mac?: string; moduleName?: string };
        };
        if (!data.result?.mac) return; // not a WiZ device
        results.set(rinfo.address, {
          ip: rinfo.address,
          mac: data.result.mac,
          moduleName: data.result.moduleName,
        });
      } catch {
        /* ignore non-JSON replies */
      }
    });
    socket.on('error', finish);
    const msg = Buffer.from(JSON.stringify({ method: 'getSystemConfig', params: {} }));
    const sendAll = () => {
      if (done) return;
      try {
        for (const target of targets) {
          socket.send(msg, PORT, target, () => {
            /* one unreachable target must not abort the rest */
          });
        }
      } catch {
        finish();
      }
    };
    socket.bind(() => {
      try {
        socket.setBroadcast(true);
      } catch {
        return finish();
      }
      sendAll();
      // Second round: UDP may drop the first packet (Wi-Fi, bulb in power-save).
      setTimeout(sendAll, PROBE_RESEND_MS);
    });
    setTimeout(finish, windowMs);
  });
}

export type DiscoverMethod = 'broadcast' | 'sweep';

/**
 * Finds the WiZ bulbs on the network and returns every one that answers;
 * picking which one to use (by MAC) is up to the client.
 *
 *  1. Broadcast: ONE packet the network delivers to every host at once.
 *  2. If nobody answers (routers with client isolation, some mesh systems…),
 *     sweep: one packet to every IP of the subnet, all in parallel
 *     (~254 × 40 bytes on a /24).
 *
 * `force` skips the fallback logic (for diagnostics).
 */
export async function discoverBulbs(
  opts: { force?: DiscoverMethod } = {},
): Promise<{ bulbs: DiscoveredBulb[]; via: DiscoverMethod }> {
  if (opts.force !== 'sweep') {
    const bulbs = await probe(broadcastTargets(), DISCOVER_WINDOW_MS);
    if (bulbs.length || opts.force === 'broadcast') return { bulbs, via: 'broadcast' };
  }
  return { bulbs: await probe(sweepTargets(), SWEEP_WINDOW_MS), via: 'sweep' };
}

/**
 * Sends a command to one IP and resolves with the first reply. Always closes the socket.
 *
 * UDP over Wi-Fi drops packets, and bulbs in power-save mode often miss the
 * first one, so the same packet is re-sent every RESEND_MS until a reply
 * arrives or TIMEOUT_MS passes. Safe because getPilot/setPilot are idempotent.
 */
function sendTo<T>(ip: string, payload: object): Promise<WizResponse<T>> {
  if (!isPrivateIPv4(ip)) return Promise.reject(new Error(`IP not allowed: ${ip}`));

  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket('udp4');
    const msg = Buffer.from(JSON.stringify(payload));
    let settled = false;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(resend);
      try {
        socket.close();
      } catch {
        /* already closed */
      }
      fn();
    };

    const send = () =>
      socket.send(msg, PORT, ip, (err) => {
        if (err) finish(() => reject(err));
      });

    const timer = setTimeout(
      () => finish(() => reject(new Error('timeout: the bulb did not respond'))),
      TIMEOUT_MS,
    );
    const resend = setInterval(send, RESEND_MS);

    socket.once('message', (buf) =>
      finish(() => {
        try {
          resolve(JSON.parse(buf.toString()) as WizResponse<T>);
        } catch (e) {
          reject(e as Error);
        }
      }),
    );
    socket.once('error', (e) => finish(() => reject(e)));
    send();
  });
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v)));

/**
 * Whitelists and clamps setPilot parameters before they reach the bulb.
 * Anything that isn't a known field with a valid value is dropped.
 */
export function validateParams(p: SetPilotParams): SetPilotParams {
  const out: SetPilotParams = {};
  if (typeof p.state === 'boolean') out.state = p.state;
  if (isNum(p.dimming)) out.dimming = clamp(p.dimming, 10, 100);
  if (isNum(p.temp)) out.temp = clamp(p.temp, 2200, 6500);
  // Only known scenes (see scenes.ts). The bulb rejects 1000 (Rhythm).
  if (isNum(p.sceneId) && SCENE_IDS.has(Math.round(p.sceneId))) out.sceneId = Math.round(p.sceneId);
  if (isNum(p.speed)) out.speed = clamp(p.speed, 20, 200);
  if (isNum(p.r)) out.r = clamp(p.r, 0, 255);
  if (isNum(p.g)) out.g = clamp(p.g, 0, 255);
  if (isNum(p.b)) out.b = clamp(p.b, 0, 255);
  if (isNum(p.c)) out.c = clamp(p.c, 0, 255);
  if (isNum(p.w)) out.w = clamp(p.w, 0, 255);
  return out;
}

export const getPilot = (ip: string) => sendTo<PilotResult>(ip, { method: 'getPilot', params: {} });

export const setPilot = (ip: string, params: SetPilotParams) =>
  sendTo<PilotResult>(ip, { method: 'setPilot', params: validateParams(params) });
