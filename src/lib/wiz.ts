// Helper UDP para hablar con la ampolleta WiZ.
// SOLO se ejecuta en el servidor (Node). No importar desde un componente de cliente:
// el navegador no tiene 'dgram' ni UDP.
//
// El servidor es "tonto" a propósito: recibe la IP a la que debe hablar.
// QUIÉN es la ampolleta (elección + memoria) lo decide el cliente (localStorage).
// El servidor solo sabe: (a) mandar un comando a una IP, y (b) escanear la red
// (broadcast y, si no hay respuesta, barrido IP por IP).
import dgram from 'node:dgram';
import os from 'node:os';
import { isPrivateIPv4 } from './ip';
import { SCENE_IDS } from './scenes';
import type {
  SetPilotParams,
  WizResponse,
  PilotResult,
  DiscoveredBulb,
} from './types';

const PORT = 38899;
const BROADCAST = '255.255.255.255';
const TIMEOUT_MS = 1500;
const DISCOVER_WINDOW_MS = 900;
const SWEEP_WINDOW_MS = 1500;

const ipToInt = (ip: string) =>
  ip.split('.').reduce((acc, o) => ((acc << 8) | Number(o)) >>> 0, 0);
const intToIp = (n: number) =>
  [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');

/** Máximo de IPs a barrer por interfaz. Redes más grandes que /22 se barren solo en su /24. */
const MAX_SWEEP_HOSTS = 1022;

interface PrivateIface {
  ip: number;
  mask: number;
}

/** Interfaces IPv4 privadas, no internas, de esta máquina. */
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
 * Destinos del broadcast: el global + el broadcast dirigido de cada interfaz
 * (p. ej. 192.168.100.255). En Windows, 255.255.255.255 puede salir solo por
 * UNA interfaz (VPN, Hyper-V…) y no llegar a la ampolleta.
 */
function broadcastTargets(): string[] {
  const targets = new Set([BROADCAST]);
  for (const { ip, mask } of privateInterfaces()) {
    targets.add(intToIp((ip | ~mask) >>> 0));
  }
  return [...targets];
}

/** Todas las IPs de host de las subredes locales (sin la propia). Para el barrido. */
function sweepTargets(): string[] {
  const targets = new Set<string>();
  for (const iface of privateInterfaces()) {
    let mask = iface.mask;
    if (~mask >>> 0 > MAX_SWEEP_HOSTS + 1) mask = 0xffffff00; // red enorme -> solo su /24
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
 * Manda getSystemConfig a cada destino desde UN socket y junta las respuestas
 * durante `windowMs`. Solo contestan los equipos WiZ (escuchan en 38899).
 */
function probe(targets: string[], windowMs: number): Promise<DiscoveredBulb[]> {
  return new Promise((resolve) => {
    const socket = dgram.createSocket('udp4');
    // Por IP: como se manda a varios destinos, una ampolleta puede responder más de una vez.
    const results = new Map<string, DiscoveredBulb>();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try {
        socket.close();
      } catch {
        /* noop */
      }
      resolve([...results.values()]);
    };

    socket.on('message', (buf, rinfo) => {
      if (!isPrivateIPv4(rinfo.address)) return;
      try {
        const data = JSON.parse(buf.toString()) as {
          result?: { mac?: string; moduleName?: string };
        };
        if (!data.result?.mac) return; // no es una WiZ
        results.set(rinfo.address, {
          ip: rinfo.address,
          mac: data.result.mac,
          moduleName: data.result.moduleName,
        });
      } catch {
        /* ignora respuestas no-JSON */
      }
    });
    socket.on('error', finish);
    socket.bind(() => {
      try {
        socket.setBroadcast(true);
        const msg = Buffer.from(
          JSON.stringify({ method: 'getSystemConfig', params: {} }),
        );
        for (const target of targets) {
          socket.send(msg, PORT, target, () => {
            /* un destino inalcanzable no debe abortar el resto */
          });
        }
      } catch {
        finish();
      }
    });
    setTimeout(finish, windowMs);
  });
}

export type DiscoverMethod = 'broadcast' | 'sweep';

/**
 * Descubre las ampolletas WiZ de la red. Devuelve todas las que respondan;
 * elegir cuál usar (por MAC) es tarea del cliente.
 *
 *  1. Broadcast: UN paquete que la red entrega a todos los equipos a la vez.
 *  2. Si nadie responde (routers con aislamiento de clientes, algunas mesh…),
 *     barrido: un paquete a cada IP de la subred, todos en paralelo
 *     (~254 × 40 bytes en una /24).
 *
 * `force: 'sweep'` salta el broadcast (para diagnóstico).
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

/** Envía un comando a una IP concreta y espera UNA respuesta. Siempre cierra el socket. */
function sendTo<T>(ip: string, payload: object): Promise<WizResponse<T>> {
  if (!isPrivateIPv4(ip)) {
    return Promise.reject(new Error(`IP no permitida: ${ip}`));
  }
  return new Promise((resolve, reject) => {
    const socket = dgram.createSocket('udp4');
    const msg = Buffer.from(JSON.stringify(payload));
    let settled = false;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        socket.close();
      } catch {
        /* noop */
      }
      fn();
    };

    const timer = setTimeout(
      () => finish(() => reject(new Error('timeout: la ampolleta no respondió'))),
      TIMEOUT_MS,
    );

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
    socket.send(msg, PORT, ip, (err) => {
      if (err) finish(() => reject(err));
    });
  });
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(v)));

/** Recorta cada parámetro a su rango válido antes de enviarlo a la ampolleta. */
export function validateParams(p: SetPilotParams): SetPilotParams {
  const out: SetPilotParams = {};
  if (typeof p.state === 'boolean') out.state = p.state;
  if (p.dimming != null) out.dimming = clamp(p.dimming, 10, 100);
  if (p.temp != null) out.temp = clamp(p.temp, 2200, 6500);
  // Solo escenas conocidas (lista en scenes.ts). 1000 (Ritmo) la rechaza la ampolleta.
  if (p.sceneId != null && SCENE_IDS.has(Math.round(p.sceneId))) out.sceneId = Math.round(p.sceneId);
  if (p.speed != null) out.speed = clamp(p.speed, 20, 200);
  if (p.r != null) out.r = clamp(p.r, 0, 255);
  if (p.g != null) out.g = clamp(p.g, 0, 255);
  if (p.b != null) out.b = clamp(p.b, 0, 255);
  if (p.c != null) out.c = clamp(p.c, 0, 255);
  if (p.w != null) out.w = clamp(p.w, 0, 255);
  return out;
}

export const getPilot = (ip: string) =>
  sendTo<PilotResult>(ip, { method: 'getPilot', params: {} });

export const setPilot = (ip: string, params: SetPilotParams) =>
  sendTo<PilotResult>(ip, { method: 'setPilot', params: validateParams(params) });
