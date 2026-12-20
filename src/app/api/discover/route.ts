// API: descubrimiento de ampolletas WiZ.
//   GET /api/discover              -> { bulbs: [{ ip, mac, moduleName }], via }
//   GET /api/discover?force=sweep  -> salta el broadcast y barre la subred (diagnóstico)
//
// `via` dice cómo se encontraron: 'broadcast' (normal) o 'sweep' (respaldo,
// cuando la red bloquea el broadcast).
//
// connection() fuerza ejecución en request (no prerender en build).
// Node es el runtime por defecto (necesario para 'dgram').
import { NextResponse, connection } from 'next/server';
import { discoverBulbs } from '@/lib/wiz';

export async function GET(req: Request) {
  await connection();
  const force = new URL(req.url).searchParams.get('force');
  const result = await discoverBulbs({
    force: force === 'sweep' || force === 'broadcast' ? force : undefined,
  });
  return NextResponse.json(result);
}
