'use client';

import type { CSSProperties, ReactNode } from 'react';

/** Slider controlado con pista personalizable (ver .wiz-range en globals.css). */
export function Slider({
  label,
  valueLabel,
  value,
  min,
  max,
  step = 1,
  track,
  thumb,
  disabled,
  onChange,
  icon,
}: {
  label: string;
  valueLabel?: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Fondo CSS de la pista (gradiente). */
  track: string;
  /** Color del pulgar. */
  thumb?: string;
  disabled?: boolean;
  onChange: (v: number) => void;
  icon?: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-neutral-400">
          {icon}
          {label}
        </span>
        {valueLabel != null && (
          <span className="font-mono text-xs tabular-nums text-neutral-300">
            {valueLabel}
          </span>
        )}
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="wiz-range"
        style={{ '--track': track, '--thumb': thumb } as CSSProperties}
      />
    </div>
  );
}

/** Gradiente "relleno hasta el valor" para sliders de magnitud. */
export function fillTrack(value: number, min: number, max: number, color: string) {
  const pct = ((value - min) / (max - min)) * 100;
  return `linear-gradient(to right, ${color} 0%, ${color} ${pct}%, rgb(255 255 255 / 0.06) ${pct}%)`;
}
