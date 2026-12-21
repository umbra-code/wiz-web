'use client';

import type { ReactNode } from 'react';
import { LOCALES, THEMES, useLocale, useTheme, type Theme } from '@/lib/prefs';
import { LOCALE_NAMES, useT } from '@/lib/i18n';
import { MonitorIcon, MoonIcon, SunIcon } from './icons';

const THEME_ICON: Record<Theme, ReactNode> = {
  system: <MonitorIcon width={15} height={15} />,
  light: <SunIcon width={15} height={15} />,
  dark: <MoonIcon width={15} height={15} />,
};

/** Segmented control: a group of mutually exclusive buttons. */
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  render,
  title,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  render: (v: T) => ReactNode;
  title: (v: T) => string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-full bg-chip p-0.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          title={title(o)}
          onClick={() => onChange(o)}
          className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs transition ${
            value === o ? 'bg-panel text-fg shadow-sm' : 'text-subtle hover:text-fg'
          }`}
        >
          {render(o)}
        </button>
      ))}
    </div>
  );
}

/** Language and theme pickers. */
export function PrefsBar() {
  const { t } = useT();
  const [locale, setLocale] = useLocale();
  const [theme, setTheme] = useTheme();

  return (
    <div className="flex items-center gap-2">
      <Segmented
        label={t.prefs.language}
        options={LOCALES}
        value={locale}
        onChange={setLocale}
        render={(l) => <span className="font-medium uppercase">{l}</span>}
        title={(l) => LOCALE_NAMES[l]}
      />
      <Segmented
        label={t.prefs.theme}
        options={THEMES}
        value={theme}
        onChange={setTheme}
        render={(th) => THEME_ICON[th]}
        title={(th) => t.prefs[th]}
      />
    </div>
  );
}
