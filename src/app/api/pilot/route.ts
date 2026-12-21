// API: estado y control de la ampolleta.
//   GET  /api/pilot?ip=<ip>  -> lee el estado (getPilot) de esa ampolleta
//   POST /api/pilot?ip=<ip>  -> aplica cambios (setPilot); body = SetPilotParams
//
// La IP la decide el cliente (lo que eligió y guardó en localStorage). Si no
// manda IP, el servidor escanea y usa la primera que encuentre (red de seguridad).
//
// Node es el runtime por defecto (necesario para 'dgram'). Con Cache Components
// no se usan `export const runtime/dynamic`; connection() fuerza request-time.
import { NextResponse, connection } from 'next/server';
import { getPilot, setPilot, discoverBulbs, validateParams } from '@/lib/wiz';
import { isPrivateIPv4 } from '@/lib/ip';
import type { SetPilotParams } from '@/lib/types';

type Resolved = { ip: string } | { error: NextResponse };

/** IP pedida por el cliente (solo IPv4 privadas) o, si no viene, la primera del escaneo. */
async function resolveIp(req: Request): Promise<Resolved> {
  const ip = new URL(req.url).searchParams.get('ip');
  if (ip) {
    if (!isPrivateIPv4(ip)) {
      return {
        error: NextResponse.json(
          { error: 'La IP debe ser una IPv4 privada (10.x, 172.16–31.x, 192.168.x)' },
          { status: 400 },
        ),
      };
    }
    return { ip };
  }
  const { bulbs } = await discoverBulbs();
  if (bulbs[0]) return { ip: bulbs[0].ip };
  return {
    error: NextResponse.json(
      { error: 'No se encontró ninguna ampolleta en la red' },
      { status: 404 },
    ),
  };
}

export async function GET(req: Request) {
  await connection();
  const r = await resolveIp(req);
  if ('error' in r) return r.error;
  const { ip } = r;
  try {
    return NextResponse.json(await getPilot(ip));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 504 });
  }
}

export async function POST(req: Request) {
  await connection();
  const r = await resolveIp(req);
  if ('error' in r) return r.error;
  const { ip } = r;
  let body: SetPilotParams;
  try {
    body = (await req.json()) as SetPilotParams;
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }
  if (!Object.keys(validateParams(body)).length) {
    return NextResponse.json(
      { error: 'Nada que aplicar (parámetros vacíos o escena desconocida)' },
      { status: 400 },
    );
  }
  try {
    return NextResponse.json(await setPilot(ip, body));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 504 });
  }
}
