'use client';

import type { CSSProperties } from 'react';
import { CATEGORIES, SCENES, isSceneActive, type Scene } from '@/lib/scenes';
import type { PilotResult } from '@/lib/types';

const GROUPS = CATEGORIES.map((c) => ({
  ...c,
  scenes: SCENES.filter((s) => s.category === c.key),
}));

// Posiciones de las "manchas" de color dentro de la muestra.
const SPOTS = ['22% 40%', '72% 35%', '45% 75%', '85% 80%'];

/** Fondo de la muestra: manchas difusas de cada color sobre oscuro. */
function swatch(colors: string[]): CSSProperties {
  const layers = colors.map(
    (c, i) => `radial-gradient(circle at ${SPOTS[i % SPOTS.length]}, ${c} 0%, transparent 55%)`,
  );
  return { backgroundImage: layers.join(', '), backgroundColor: '#141416' };
}

export function SceneGrid({
  pilot,
  onPick,
  disabled,
}: {
  pilot: PilotResult | null;
  onPick: (scene: Scene) => void;
  disabled?: boolean;
}) {
  return (
    <div className="max-h-96 space-y-5 overflow-y-auto pr-1 lg:max-h-none lg:overflow-visible lg:pr-0">
      {GROUPS.map((g) => (
        <div key={g.key}>
          <h3 className="mb-2 text-xs font-medium text-neutral-300">{g.title}</h3>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-8">
            {g.scenes.map((s) => (
              <SceneButton
                key={s.id}
                scene={s}
                active={isSceneActive(s, pilot)}
                disabled={disabled}
                onPick={onPick}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SceneButton({
  scene: s,
  active,
  disabled,
  onPick,
}: {
  scene: Scene;
  active: boolean;
  disabled?: boolean;
  onPick: (scene: Scene) => void;
}) {
  const dynamic = s.category === 'dynamic';
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(s)}
      aria-pressed={active}
      title={s.name}
      className={`group flex flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition disabled:opacity-40 ${
        active ? 'border-white/50 bg-white/10' : 'border-white/5 bg-white/[0.03] hover:border-white/20'
      }`}
    >
      <span
        className={`block h-10 w-full rounded-lg ${dynamic ? 'scene-animated' : ''}`}
        style={swatch(s.colors)}
      />
      <span className={`text-[11px] leading-tight ${active ? 'text-white' : 'text-neutral-400'}`}>
        {s.name}
      </span>
    </button>
  );
}
