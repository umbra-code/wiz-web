'use client';

import { useState } from 'react';
import { hexToRgb, hsvToRgb, rgbToHex, rgbToHsv, type RGB } from '@/lib/color';
import { useT } from '@/lib/i18n';
import { Slider } from './Slider';

const PRESETS = [
  '#ff2d2d',
  '#ff7a1a',
  '#ffc21a',
  '#7dff3d',
  '#1fd17a',
  '#16c6d9',
  '#1e6bff',
  '#7a3dff',
  '#d63dff',
  '#ff3d9b',
];

const HUE_TRACK =
  'linear-gradient(to right, #f00, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00)';

/**
 * Hue + saturation picker. Brightness is a separate control (dimming), so the
 * color is always sent at full value.
 */
export function ColorPicker({
  rgb,
  disabled,
  onChange,
}: {
  rgb: RGB;
  disabled?: boolean;
  onChange: (rgb: RGB) => void;
}) {
  const { t } = useT();
  const derived = rgbToHsv(rgb);
  // Hue is kept separately: at saturation 0 (white) there's no hue to derive.
  const [hue, setHue] = useState(derived.h);
  const [sat, setSat] = useState(derived.s);

  // Sync when the color changes from outside (another app, a refresh).
  // "Adjust state during render" pattern: no effect, no extra render pass.
  const [seen, setSeen] = useState(derived);
  if (seen.h !== derived.h || seen.s !== derived.s) {
    setSeen(derived);
    if (derived.s > 0.02 && Math.abs(derived.h - hue) > 2) setHue(derived.h);
    if (Math.abs(derived.s - sat) > 0.02) setSat(derived.s);
  }

  const emit = (h: number, s: number, exact?: RGB) => {
    setHue(h);
    setSat(s);
    onChange(exact ?? hsvToRgb(h, s));
  };

  const pure = rgbToHex(hsvToRgb(hue, 1));
  const current = rgbToHex(hsvToRgb(hue, sat));

  return (
    <div className="space-y-5">
      <Slider
        label={t.color.hue}
        value={Math.round(hue)}
        min={0}
        max={360}
        track={HUE_TRACK}
        thumb={pure}
        disabled={disabled}
        onChange={(h) => emit(h, sat)}
      />
      <Slider
        label={t.color.saturation}
        valueLabel={`${Math.round(sat * 100)}%`}
        value={Math.round(sat * 100)}
        min={0}
        max={100}
        track={`linear-gradient(to right, #fff, ${pure})`}
        thumb={current}
        disabled={disabled}
        onChange={(s) => emit(hue, s / 100)}
      />
      <div className="grid grid-cols-10 gap-2">
        {PRESETS.map((p) => {
          const active = p === rgbToHex(rgb);
          return (
            <button
              key={p}
              type="button"
              disabled={disabled}
              onClick={() => {
                const exact = hexToRgb(p);
                const { h, s } = rgbToHsv(exact);
                emit(h, s, exact);
              }}
              style={{ backgroundColor: p }}
              aria-label={t.color.preset(p)}
              className={`aspect-square rounded-full transition hover:scale-110 disabled:opacity-40 ${
                active ? 'ring-2 ring-fg ring-offset-2 ring-offset-panel' : ''
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
