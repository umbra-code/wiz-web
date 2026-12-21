// Client-side store for user preferences: language and theme.
// Backed by localStorage; components read it through useSyncExternalStore so
// hydration starts from the server snapshot and then switches to the real value.
import { useCallback, useLayoutEffect, useSyncExternalStore } from 'react';
import { LOCALE_KEY, THEME_KEY } from './prefs-script';

export type Locale = 'en' | 'es';
export type Theme = 'system' | 'light' | 'dark';

export const LOCALES: Locale[] = ['en', 'es'];
export const THEMES: Theme[] = ['system', 'light', 'dark'];

const SERVER_LOCALE: Locale = 'en';
const SERVER_THEME: Theme = 'system';

/** First browser language we support (en/es), defaulting to English. */
export function detectLocale(): Locale {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
  for (const lang of langs) {
    const p = lang.toLowerCase().slice(0, 2);
    if (p === 'es' || p === 'en') return p;
  }
  return 'en';
}

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable (private mode, etc.) */
  }
};

const readLocale = (): Locale => {
  const v = read(LOCALE_KEY);
  return v === 'en' || v === 'es' ? v : detectLocale();
};
const readTheme = (): Theme => {
  const v = read(THEME_KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
};
const DARK_QUERY = '(prefers-color-scheme: dark)';
const readSystemDark = () => window.matchMedia(DARK_QUERY).matches;

// Minimal pub/sub: our own setters, other tabs (storage event) and OS theme changes.
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  const mq = window.matchMedia(DARK_QUERY);
  mq.addEventListener('change', cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener('change', cb);
    window.removeEventListener('storage', cb);
  };
}

export function useLocale(): [Locale, (l: Locale) => void] {
  const locale = useSyncExternalStore(subscribe, readLocale, () => SERVER_LOCALE);
  const setLocale = useCallback((l: Locale) => {
    write(LOCALE_KEY, l);
    emit();
  }, []);
  return [locale, setLocale];
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(subscribe, readTheme, () => SERVER_THEME);
  const setTheme = useCallback((t: Theme) => {
    write(THEME_KEY, t);
    emit();
  }, []);
  return [theme, setTheme];
}

/**
 * Applies theme + language to <html>. The inline script already did it before
 * the first paint; this keeps it updated on changes and re-applies it after
 * React's StrictMode remount in development (which resets <html> attributes).
 * Mount it once, near the root.
 */
export function usePrefsEffect() {
  const [locale] = useLocale();
  const [theme] = useTheme();
  const systemDark = useSyncExternalStore(subscribe, readSystemDark, () => false);
  const dark = theme === 'dark' || (theme === 'system' && systemDark);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    root.lang = locale;
  }, [dark, locale]);
}
