'use client';

import type { CSSProperties } from 'react';
import { CATEGORIES, SCENES, isSceneActive, type Scene } from '@/lib/scenes';
import { useT } from '@/lib/i18n';
import type { Locale } from '@/lib/prefs';
import type { PilotResult } from '@/lib/types';

const GROUPS = CATEGORIES.map((key) => ({
  key,
  scenes: SCENES.filter((s) => s.category === key),
}));

// Where each color "spot" sits inside the preview.
const SPOTS = ['22% 40%', '72% 35%', '45% 75%', '85% 80%'];

/** Preview background: soft spots of each color on a dark base. */
function swatch(colors: string[]): CSSProperties {
  const layers = colors.map(
    (c, i) => `radial-gradient(circle at ${SPOTS[i % SPOTS.length]}, ${c} 0%, transparent 55%)`,
  );
  return { backgroundImage: layers.join(', '), backgroundColor: 'var(--swatch-bg)' };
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
  const { t, locale } = useT();
  return (
    <div className="max-h-96 space-y-5 overflow-y-auto pr-1 lg:max-h-none lg:overflow-visible lg:pr-0">
      {GROUPS.map((g) => (
        <div key={g.key}>
          <h3 className="mb-2 text-xs font-medium text-muted">{t.categories[g.key]}</h3>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-8">
            {g.scenes.map((s) => (
              <SceneButton
                key={s.id}
                scene={s}
                locale={locale}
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
  locale,
  active,
  disabled,
  onPick,
}: {
  scene: Scene;
  locale: Locale;
  active: boolean;
  disabled?: boolean;
  onPick: (scene: Scene) => void;
}) {
  const name = s.name[locale];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(s)}
      aria-pressed={active}
      title={name}
      className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition disabled:opacity-40 ${
        active ? 'border-fg/40 bg-chip-hover' : 'border-line bg-chip hover:border-fg/20'
      }`}
    >
      <span
        className={`block h-10 w-full rounded-lg ${s.category === 'dynamic' ? 'scene-animated' : ''}`}
        style={swatch(s.colors)}
      />
      <span className={`text-[11px] leading-tight ${active ? 'text-fg' : 'text-muted'}`}>{name}</span>
    </button>
  );
}
