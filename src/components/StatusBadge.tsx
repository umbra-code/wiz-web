'use client';

import { useT } from '@/lib/i18n';

export type Status = 'loading' | 'online' | 'offline';

const DOT: Record<Status, string> = {
  loading: 'bg-amber-400 animate-pulse',
  online: 'bg-emerald-500',
  offline: 'bg-red-500',
};

/** rssi (dBm) -> 1..4 bars */
const bars = (rssi: number) => (rssi >= -55 ? 4 : rssi >= -65 ? 3 : rssi >= -75 ? 2 : 1);

export function StatusBadge({ status, rssi }: { status: Status; rssi?: number }) {
  const { t } = useT();
  const n = status === 'online' && rssi != null ? bars(rssi) : 0;
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full bg-chip px-3 py-1.5 text-xs text-muted"
      title={rssi != null ? t.status.signal(rssi) : undefined}
    >
      <span className={`h-2 w-2 rounded-full ${DOT[status]}`} />
      {t.status[status]}
      {n > 0 && (
        <span className="flex items-end gap-px" aria-label={t.status.bars(n)}>
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`w-[3px] rounded-sm ${i <= n ? 'bg-muted' : 'bg-line'}`}
              style={{ height: 3 + i * 2 }}
            />
          ))}
        </span>
      )}
    </span>
  );
}
