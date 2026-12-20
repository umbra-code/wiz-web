'use client';

import { SCENES, type Scene } from '@/lib/scenes';

const GROUPS: { title: string; hint: string; scenes: Scene[] }[] = [
  {
    title: 'Animadas',
    hint: 'Cambian solas; se les puede ajustar la velocidad',
    scenes: SCENES.filter((s) => s.animated),
  },
  {
    title: 'Fijas',
    hint: 'Una luz constante',
    scenes: SCENES.filter((s) => !s.animated),
  },
];

export function SceneGrid({
  current,
  onPick,
  disabled,
}: {
  current: number;
  onPick: (sceneId: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="max-h-96 space-y-5 overflow-y-auto pr-1 lg:max-h-none lg:overflow-visible lg:pr-0">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <h3 className="mb-2 flex items-baseline gap-2 text-xs">
            <span className="font-medium text-neutral-300">{g.title}</span>
            <span className="text-neutral-600">{g.hint}</span>
          </h3>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-8">
            {g.scenes.map((s) => (
              <SceneButton
                key={s.id}
                scene={s}
                active={current === s.id}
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
  onPick: (id: number) => void;
}) {
  const gradient = `linear-gradient(120deg, ${s.colors[0]}, ${s.colors[1]}, ${s.colors[0]})`;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(s.id)}
      aria-pressed={active}
      title={s.animated ? `${s.name} (animada)` : s.name}
      className={`group flex flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition disabled:opacity-40 ${
        active ? 'border-white/50 bg-white/10' : 'border-white/5 bg-white/[0.03] hover:border-white/20'
      }`}
    >
      <span
        className={`relative h-6 w-full overflow-hidden rounded-md ${s.animated ? 'scene-animated' : ''}`}
        style={{ backgroundImage: gradient, backgroundSize: s.animated ? '200% 100%' : undefined }}
      >
        {s.animated && (
          <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[9px] leading-none text-white/80 drop-shadow">
            ▶
          </span>
        )}
      </span>
      <span className={`text-[11px] leading-tight ${active ? 'text-white' : 'text-neutral-400'}`}>
        {s.name}
      </span>
    </button>
  );
}
