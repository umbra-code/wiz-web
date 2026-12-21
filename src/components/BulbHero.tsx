'use client';

import { useT } from '@/lib/i18n';
import { PowerIcon } from './icons';

/**
 * Main control: a "bulb" that glows with the current color and brightness.
 * Tapping it toggles the light.
 */
export function BulbHero({
  on,
  color,
  dimming,
  caption,
  disabled,
  onToggle,
}: {
  on: boolean;
  color: string;
  dimming: number;
  caption: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  const { t } = useT();
  // 10–100 % -> glow intensity 0.35–1
  const glow = on ? 0.35 + ((dimming - 10) / 90) * 0.65 : 0;

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-pressed={on}
        aria-label={on ? t.hero.turnOff : t.hero.turnOn}
        className="group relative grid h-44 w-44 place-items-center rounded-full outline-none transition-transform duration-200 active:scale-95 focus-visible:ring-4 focus-visible:ring-fg/20 disabled:cursor-not-allowed disabled:opacity-40 lg:h-52 lg:w-52"
      >
        {/* outer glow */}
        <span
          className="absolute inset-0 rounded-full blur-2xl transition-all duration-500"
          style={{ background: color, opacity: glow * 0.7, transform: `scale(${1 + glow * 0.25})` }}
        />
        {/* body */}
        <span
          className="absolute inset-0 rounded-full border transition-all duration-500"
          style={
            on
              ? {
                  background: `radial-gradient(circle at 50% 35%, #fff 0%, ${color} 45%, ${color} 100%)`,
                  borderColor: 'rgb(255 255 255 / 0.35)',
                  opacity: 0.55 + glow * 0.45,
                }
              : {
                  background: 'radial-gradient(circle at 50% 35%, var(--hero-off-a), var(--hero-off-b))',
                  borderColor: 'var(--line)',
                }
          }
        />
        <PowerIcon
          width={40}
          height={40}
          strokeWidth={2.2}
          className={`relative transition-colors ${
            on ? 'text-black/60' : 'text-subtle group-hover:text-muted'
          }`}
        />
      </button>
      <p className="mt-5 text-sm text-muted">{caption}</p>
    </div>
  );
}
