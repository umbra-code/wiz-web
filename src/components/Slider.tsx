'use client';

import type { CSSProperties, ReactNode } from 'react';

/** Controlled range input with a custom track (see .wiz-range in globals.css). */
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
  /** CSS background for the track (usually a gradient). */
  track: string;
  /** Thumb color. */
  thumb?: string;
  disabled?: boolean;
  onChange: (v: number) => void;
  icon?: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-muted">
          {icon}
          {label}
        </span>
        {valueLabel != null && (
          <span className="font-mono text-xs tabular-nums text-muted">{valueLabel}</span>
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

/** "Filled up to the value" gradient for magnitude sliders. */
export function fillTrack(value: number, min: number, max: number, color: string) {
  const pct = ((value - min) / (max - min)) * 100;
  return `linear-gradient(to right, ${color} 0%, ${color} ${pct}%, var(--track-empty) ${pct}%)`;
}
