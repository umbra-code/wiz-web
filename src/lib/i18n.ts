// UI translations. Plain typed dictionaries: no runtime dependency needed for
// two languages. `en` defines the shape; other locales must match it.
import { useLocale, type Locale } from './prefs';

const en = {
  status: {
    loading: 'Connecting',
    online: 'Online',
    offline: 'No response',
    signal: (dbm: number) => `Wi-Fi signal: ${dbm} dBm`,
    bars: (n: number) => `Signal ${n} of 4`,
  },
  header: {
    noBulb: 'No bulb',
    changeBulb: 'Switch bulb',
    scan: 'Find bulbs',
    scanTitle: 'Find bulbs on the network',
  },
  hero: {
    connecting: 'Connecting…',
    on: 'On',
    off: 'Off',
    turnOn: 'Turn on',
    turnOff: 'Turn off',
  },
  offline: {
    message: 'Couldn’t reach the bulb.',
    retry: 'Retry',
  },
  brightness: 'Brightness',
  speed: 'Speed',
  active: 'Active',
  modes: { color: 'Color', white: 'White', scene: 'Scenes' },
  color: {
    hue: 'Hue',
    saturation: 'Saturation',
    preset: (hex: string) => `Color ${hex}`,
  },
  white: {
    temperature: 'Temperature',
    candle: 'Candle',
    warm: 'Warm',
    neutral: 'Neutral',
    daylight: 'Daylight',
    cool: 'Cool',
  },
  categories: {
    white: 'White',
    functional: 'Functional',
    progressive: 'Progressive',
    dynamic: 'Dynamic',
  },
  chooser: {
    title: 'Bulbs on the network',
    close: 'Close',
    searching: 'Searching…',
    none: 'None found. Make sure it’s switched on at the wall and on the same Wi-Fi network.',
    current: 'Current',
    use: 'Use',
    rescan: 'Search again',
  },
  prefs: {
    language: 'Language',
    theme: 'Theme',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
};

export type Dict = typeof en;

const es: Dict = {
  status: {
    loading: 'Conectando',
    online: 'En línea',
    offline: 'Sin respuesta',
    signal: (dbm) => `Señal Wi-Fi: ${dbm} dBm`,
    bars: (n) => `Señal ${n} de 4`,
  },
  header: {
    noBulb: 'Sin ampolleta',
    changeBulb: 'Cambiar de ampolleta',
    scan: 'Buscar ampolletas',
    scanTitle: 'Buscar ampolletas en la red',
  },
  hero: {
    connecting: 'Conectando…',
    on: 'Encendida',
    off: 'Apagada',
    turnOn: 'Encender',
    turnOff: 'Apagar',
  },
  offline: {
    message: 'No se pudo contactar la ampolleta.',
    retry: 'Reintentar',
  },
  brightness: 'Brillo',
  speed: 'Velocidad',
  active: 'Activo',
  modes: { color: 'Color', white: 'Blanco', scene: 'Escenas' },
  color: {
    hue: 'Tono',
    saturation: 'Saturación',
    preset: (hex) => `Color ${hex}`,
  },
  white: {
    temperature: 'Temperatura',
    candle: 'Vela',
    warm: 'Cálido',
    neutral: 'Neutro',
    daylight: 'Día',
    cool: 'Frío',
  },
  categories: {
    white: 'Blanco',
    functional: 'Funcional',
    progressive: 'Progresivo',
    dynamic: 'Dinámica',
  },
  chooser: {
    title: 'Ampolletas en la red',
    close: 'Cerrar',
    searching: 'Buscando…',
    none: 'No se encontró ninguna. Revisa que esté encendida desde el interruptor y en la misma red Wi-Fi.',
    current: 'Actual',
    use: 'Usar',
    rescan: 'Volver a buscar',
  },
  prefs: {
    language: 'Idioma',
    theme: 'Tema',
    system: 'Sistema',
    light: 'Claro',
    dark: 'Oscuro',
  },
};

const DICTS: Record<Locale, Dict> = { en, es };

/** Native names, shown in the language picker. */
export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', es: 'Español' };

/** Current dictionary plus the locale (for data that carries its own translations). */
export function useT(): { t: Dict; locale: Locale } {
  const [locale] = useLocale();
  return { t: DICTS[locale], locale };
}
