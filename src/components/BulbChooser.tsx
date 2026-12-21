'use client';

import { useEffect } from 'react';
import type { DiscoveredBulb } from '@/lib/types';
import { useT } from '@/lib/i18n';
import { BulbIcon, CloseIcon, RefreshIcon } from './icons';

const normalizeMac = (m?: string) => (m ?? '').replace(/[^a-f0-9]/gi, '').toLowerCase();
const prettyMac = (m?: string) => normalizeMac(m).match(/.{2}/g)?.join(':') ?? '';

/** Bottom sheet (mobile) / dialog (desktop) to pick a bulb. */
export function BulbChooser({
  bulbs,
  scanning,
  currentMac,
  onPick,
  onRescan,
  onClose,
}: {
  bulbs: DiscoveredBulb[];
  scanning: boolean;
  currentMac?: string;
  onPick: (b: DiscoveredBulb) => void;
  onRescan: () => void;
  onClose: () => void;
}) {
  const { t } = useT();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.chooser.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border border-line bg-panel p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium">{t.chooser.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.chooser.close}
            className="rounded-full p-1.5 text-muted transition hover:bg-chip-hover hover:text-fg"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-2">
          {scanning && bulbs.length === 0 && (
            <p className="py-6 text-center text-sm text-muted">{t.chooser.searching}</p>
          )}
          {!scanning && bulbs.length === 0 && (
            <p className="py-6 text-center text-sm text-muted">{t.chooser.none}</p>
          )}
          {bulbs.map((b) => {
            const current = !!currentMac && normalizeMac(b.mac) === normalizeMac(currentMac);
            return (
              <button
                key={b.ip}
                type="button"
                onClick={() => onPick(b)}
                className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  current
                    ? 'border-amber-400/50 bg-amber-400/10'
                    : 'border-line bg-chip hover:border-fg/20'
                }`}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-chip text-amber-500 dark:text-amber-200">
                  <BulbIcon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm">{b.moduleName ?? 'WiZ'}</span>
                  <span className="block truncate font-mono text-xs text-subtle">
                    {b.ip} · {prettyMac(b.mac)}
                  </span>
                </span>
                <span className="text-xs text-muted">{current ? t.chooser.current : t.chooser.use}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onRescan}
          disabled={scanning}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-chip py-3 text-sm transition hover:bg-chip-hover disabled:opacity-50"
        >
          <RefreshIcon width={16} height={16} className={scanning ? 'animate-spin' : ''} />
          {scanning ? t.chooser.searching : t.chooser.rescan}
        </button>
      </div>
    </div>
  );
}
