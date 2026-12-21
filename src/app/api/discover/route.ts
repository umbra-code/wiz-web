// API: WiZ bulb discovery.
//   GET /api/discover              -> { bulbs: [{ ip, mac, moduleName }], via }
//   GET /api/discover?force=sweep  -> skip the broadcast and sweep the subnet (diagnostics)
//
// `via` tells how they were found: 'broadcast' (normal) or 'sweep' (fallback
// when the network blocks broadcast).
//
// connection() opts into request-time execution (no prerender at build time).
// Node is the default runtime (required for 'dgram').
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
