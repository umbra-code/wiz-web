'use client';

import { PowerIcon } from './icons';

/**
 * Botón principal: un "foco" que brilla con el color y brillo actuales.
 * Tocarlo enciende / apaga.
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
  // 10–100 % -> intensidad del halo 0.35–1
  const glow = on ? 0.35 + ((dimming - 10) / 90) * 0.65 : 0;

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-pressed={on}
        aria-label={on ? 'Apagar' : 'Encender'}
        className="group relative grid h-44 w-44 place-items-center lg:h-52 lg:w-52 rounded-full outline-none transition-transform duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-4 focus-visible:ring-white/30"
      >
        {/* halo exterior */}
        <span
          className="absolute inset-0 rounded-full blur-2xl transition-all duration-500"
          style={{ background: color, opacity: glow * 0.7, transform: `scale(${1 + glow * 0.25})` }}
        />
        {/* cuerpo */}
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
                  background: 'radial-gradient(circle at 50% 35%, #2a2a2e, #161618)',
                  borderColor: 'rgb(255 255 255 / 0.08)',
                }
          }
        />
        <PowerIcon
          width={40}
          height={40}
          strokeWidth={2.2}
          className={`relative transition-colors ${
            on ? 'text-black/60' : 'text-neutral-500 group-hover:text-neutral-300'
          }`}
        />
      </button>
      <p className="mt-5 text-sm text-neutral-300">{caption}</p>
    </div>
  );
}
