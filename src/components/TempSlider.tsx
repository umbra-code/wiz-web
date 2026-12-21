'use client';

import { kelvinToRgb, rgbToHex } from '@/lib/color';
import { useT, type Dict } from '@/lib/i18n';
import { Slider } from './Slider';

const MIN = 2200;
const MAX = 6500;

const PRESETS: { k: number; label: Exclude<keyof Dict['white'], 'temperature'> }[] = [
  { k: 2200, label: 'candle' },
  { k: 2700, label: 'warm' },
  { k: 4000, label: 'neutral' },
  { k: 5000, label: 'daylight' },
  { k: 6500, label: 'cool' },
];

const TRACK = `linear-gradient(to right, ${[2200, 3000, 4000, 5000, 6500]
  .map((k) => rgbToHex(kelvinToRgb(k)))
  .join(', ')})`;

export function TempSlider({
  value,
  highlight = true,
  disabled,
  onChange,
}: {
  value: number;
  /** Whether to mark the matching preset (only when the bulb is actually in white mode). */
  highlight?: boolean;
  disabled?: boolean;
  onChange: (k: number) => void;
}) {
  const { t } = useT();
  return (
    <div className="space-y-5">
      <Slider
        label={t.white.temperature}
        valueLabel={`${value} K`}
        value={value}
        min={MIN}
        max={MAX}
        step={100}
        track={TRACK}
        thumb={rgbToHex(kelvinToRgb(value))}
        disabled={disabled}
        onChange={onChange}
      />
      <div className="grid grid-cols-5 gap-2">
        {PRESETS.map((p) => {
          const active = highlight && Math.abs(value - p.k) < 50;
          return (
            <button
              key={p.k}
              type="button"
              disabled={disabled}
              onClick={() => onChange(p.k)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border py-2.5 text-xs transition disabled:opacity-40 ${
                active
                  ? 'border-fg/40 bg-chip-hover text-fg'
                  : 'border-line bg-chip text-muted hover:border-fg/20'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full ring-1 ring-line"
                style={{ background: rgbToHex(kelvinToRgb(p.k)) }}
              />
              {t.white[p.label]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
