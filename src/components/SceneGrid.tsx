'use client';

import { SCENES } from '@/lib/scenes';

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
    <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 lg:max-h-none lg:grid-cols-5 lg:overflow-visible lg:pr-0 xl:grid-cols-8">

      {SCENES.map((s) => {
        const active = current === s.id;
        return (
          <button
            key={s.id}
            type="button"
            disabled={disabled}
            onClick={() => onPick(s.id)}
            aria-pressed={active}
            className={`flex flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition disabled:opacity-40 ${
              active
                ? 'border-white/50 bg-white/10'
                : 'border-white/5 bg-white/[0.03] hover:border-white/20'
            }`}
          >
            <span
              className="h-6 w-full rounded-md"
              style={{
                background: `linear-gradient(120deg, ${s.colors[0]}, ${s.colors[1]})`,
              }}
            />
            <span
              className={`text-[11px] leading-tight ${active ? 'text-white' : 'text-neutral-400'}`}
            >
              {s.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
