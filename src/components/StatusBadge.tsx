export type Status = 'loading' | 'online' | 'offline';

const STYLES: Record<Status, { text: string; dot: string }> = {
  loading: { text: 'Conectando', dot: 'bg-amber-400 animate-pulse' },
  online: { text: 'En línea', dot: 'bg-emerald-400' },
  offline: { text: 'Sin respuesta', dot: 'bg-red-400' },
};

/** rssi (dBm) -> 1..4 barras */
const bars = (rssi: number) => (rssi >= -55 ? 4 : rssi >= -65 ? 3 : rssi >= -75 ? 2 : 1);

export function StatusBadge({ status, rssi }: { status: Status; rssi?: number }) {
  const s = STYLES[status];
  const n = status === 'online' && rssi != null ? bars(rssi) : 0;
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs text-neutral-300"
      title={rssi != null ? `Señal Wi-Fi: ${rssi} dBm` : undefined}
    >
      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      {s.text}
      {n > 0 && (
        <span className="flex items-end gap-px" aria-label={`Señal ${n} de 4`}>
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`w-[3px] rounded-sm ${i <= n ? 'bg-neutral-300' : 'bg-white/15'}`}
              style={{ height: 3 + i * 2 }}
            />
          ))}
        </span>
      )}
    </span>
  );
}
