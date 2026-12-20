// Validación de IPs. Puro (sin Node), se puede usar en cliente y servidor.

const OCTET = '(0|[1-9]\\d{0,2})'; // sin ceros a la izquierda ("010" se rechaza)
const IPV4 = new RegExp(`^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}$`);

/**
 * true si `ip` es una IPv4 unicast de red privada (RFC 1918):
 * 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.
 *
 * Se rechazan además las terminadas en .0 o .255 (red / broadcast en una /24),
 * para que /api/pilot no sirva para mandar UDP a toda la red.
 */
export function isPrivateIPv4(ip: string): boolean {
  const m = IPV4.exec(ip);
  if (!m) return false;
  const [a, b, , d] = m.slice(1).map(Number);
  if (m.slice(1).some((o) => Number(o) > 255)) return false;
  if (d === 0 || d === 255) return false;
  return (
    a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
  );
}
