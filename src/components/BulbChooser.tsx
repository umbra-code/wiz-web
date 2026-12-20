'use client';

import { useEffect } from 'react';
import type { DiscoveredBulb } from '@/lib/types';
import { BulbIcon, CloseIcon, RefreshIcon } from './icons';

const normalizeMac = (m?: string) => (m ?? '').replace(/[^a-f0-9]/gi, '').toLowerCase();
const prettyMac = (m?: string) =>
  normalizeMac(m).match(/.{2}/g)?.join(':') ?? '';

/** Hoja inferior (móvil) / diálogo (escritorio) para elegir ampolleta. */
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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Elegir ampolleta"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border border-white/10 bg-neutral-900 p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium">Ampolletas en la red</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-2">
          {scanning && bulbs.length === 0 && (
            <p className="py-6 text-center text-sm text-neutral-400">Buscando…</p>
          )}
          {!scanning && bulbs.length === 0 && (
            <p className="py-6 text-center text-sm text-neutral-400">
              No se encontró ninguna. Revisa que esté encendida desde el interruptor
              y en la misma red Wi-Fi.
            </p>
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
                    ? 'border-amber-300/50 bg-amber-300/10'
                    : 'border-white/5 bg-white/[0.03] hover:border-white/20'
                }`}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/5 text-amber-200">
                  <BulbIcon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm">{b.moduleName ?? 'WiZ'}</span>
                  <span className="block truncate font-mono text-xs text-neutral-500">
                    {b.ip} · {prettyMac(b.mac)}
                  </span>
                </span>
                <span className="text-xs text-neutral-400">
                  {current ? 'Actual' : 'Usar'}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onRescan}
          disabled={scanning}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/5 py-3 text-sm text-neutral-200 transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshIcon width={16} height={16} className={scanning ? 'animate-spin' : ''} />
          {scanning ? 'Buscando…' : 'Volver a buscar'}
        </button>
      </div>
    </div>
  );
}
