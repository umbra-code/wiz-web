'use client';

import { kelvinToRgb, rgbToHex } from '@/lib/color';
import { Slider } from './Slider';

const MIN = 2200;
const MAX = 6500;

const PRESETS = [
  { k: 2200, name: 'Vela' },
  { k: 2700, name: 'Cálido' },
  { k: 4000, name: 'Neutro' },
  { k: 5000, name: 'Día' },
  { k: 6500, name: 'Frío' },
];

const TRACK = `linear-gradient(to right, ${[2200, 3000, 4000, 5000, 6500]
  .map((k) => rgbToHex(kelvinToRgb(k)))
  .join(', ')})`;

export function TempSlider({
  value,
  disabled,
  onChange,
}: {
  value: number;
  disabled?: boolean;
  onChange: (k: number) => void;
}) {
  return (
    <div className="space-y-5">
      <Slider
        label="Temperatura"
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
          const active = Math.abs(value - p.k) < 50;
          return (
            <button
              key={p.k}
              type="button"
              disabled={disabled}
              onClick={() => onChange(p.k)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border py-2.5 text-xs transition disabled:opacity-40 ${
                active
                  ? 'border-white/40 bg-white/10 text-white'
                  : 'border-white/5 bg-white/[0.03] text-neutral-400 hover:border-white/20'
              }`}
            >
              <span
                className="h-4 w-4 rounded-full"
                style={{ background: rgbToHex(kelvinToRgb(p.k)) }}
              />
              {p.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
