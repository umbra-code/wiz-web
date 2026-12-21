// API: read and control a bulb.
//   GET  /api/pilot?ip=<ip>  -> current state (getPilot)
//   POST /api/pilot?ip=<ip>  -> apply changes (setPilot); body = SetPilotParams
//
// The client decides the IP (the bulb it picked and stored in localStorage).
// Only private IPv4 addresses are accepted. Without `ip`, the server scans and
// uses the first bulb it finds (safety net).
//
// Node is the default runtime (required for 'dgram'). With Cache Components
// enabled, `export const runtime/dynamic` can't be used; connection() opts the
// handler into request-time execution instead.
import { NextResponse, connection } from 'next/server';
import { getPilot, setPilot, discoverBulbs, validateParams } from '@/lib/wiz';
import { isPrivateIPv4 } from '@/lib/ip';
import type { SetPilotParams } from '@/lib/types';

type Resolved = { ip: string } | { error: NextResponse };

const fail = (error: string, status: number) => ({ error: NextResponse.json({ error }, { status }) });

async function resolveIp(req: Request): Promise<Resolved> {
  const ip = new URL(req.url).searchParams.get('ip');
  if (ip) {
    if (!isPrivateIPv4(ip)) {
      return fail('ip must be a private IPv4 address (10.x, 172.16–31.x, 192.168.x)', 400);
    }
    return { ip };
  }
  const { bulbs } = await discoverBulbs();
  if (bulbs[0]) return { ip: bulbs[0].ip };
  return fail('No bulb found on the network', 404);
}

export async function GET(req: Request) {
  await connection();
  const r = await resolveIp(req);
  if ('error' in r) return r.error;
  try {
    return NextResponse.json(await getPilot(r.ip));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 504 });
  }
}

export async function POST(req: Request) {
  await connection();
  const r = await resolveIp(req);
  if ('error' in r) return r.error;

  let body: SetPilotParams;
  try {
    body = (await req.json()) as SetPilotParams;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || !Object.keys(validateParams(body)).length) {
    return NextResponse.json(
      { error: 'Nothing to apply (no valid parameters or unknown scene)' },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await setPilot(r.ip, body));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 504 });
  }
}
