// IP validation. Pure (no Node APIs): usable on both client and server.

const OCTET = '(0|[1-9]\\d{0,2})'; // no leading zeros ("010" is rejected)
const IPV4 = new RegExp(`^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}$`);

/**
 * True if `ip` is a unicast IPv4 address on a private network (RFC 1918):
 * 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.
 *
 * Addresses ending in .0 or .255 (network / broadcast on a /24) are rejected
 * too, so /api/pilot can't be used to send UDP to a whole network.
 */
export function isPrivateIPv4(ip: string): boolean {
  const m = IPV4.exec(ip);
  if (!m) return false;
  const octets = m.slice(1).map(Number);
  if (octets.some((o) => o > 255)) return false;
  const [a, b, , d] = octets;
  if (d === 0 || d === 255) return false;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
