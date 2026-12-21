// Built-in WiZ scenes.
//
// Names and categories follow the official WiZ app, so users recognize them.
// `colors` is only an approximate preview for the UI (based on how the official
// app shows each scene); the bulb receives just the sceneId.
//
// Measured on a real bulb (ESP25_SHRGB_01, firmware 1.38.0) with getPilot:
//  - Dynamic scenes with adjustable speed report `speed`. Candlelight (29) and
//    Light alarm (35) move but don't report it.
//  - Wake-up (9), Night light (14) and Light alarm (35) manage their own brightness.
//  - 1000 (Rhythm) is rejected with "Invalid params": only the official app drives it.
//
// Verified by watching what the official app sends when each one is tapped:
//  - "Warmest white" is NOT a scene: the app sends temp 2200 (sceneId 0).
//  - Dim-to-warm = 40, Diwali = 33, Light alarm = 35, Snowy sky = 36.
//  - 34 (4000 K) and 37–39 exist in the firmware but the app doesn't show them.

import type { Locale } from './prefs';

export type SceneCategory = 'white' | 'functional' | 'progressive' | 'dynamic';

export interface Scene {
  /** Real sceneId, or negative for a shortcut (see `temp`). */
  id: number;
  name: Record<Locale, string>;
  category: SceneCategory;
  /** 2–4 preview colors. */
  colors: string[];
  /** When set, this isn't a scene: this color temperature is sent instead (like the official app). */
  temp?: number;
}

export const CATEGORIES: SceneCategory[] = ['white', 'functional', 'progressive', 'dynamic'];

const n = (en: string, es: string) => ({ en, es });

export const SCENES: Scene[] = [
  // White
  { id: -1, name: n('Warmest white', 'Más cálido'), category: 'white', colors: ['#ffa64d', '#ffc98f'], temp: 2200 },
  { id: 11, name: n('Warm white', 'Blanco cálido'), category: 'white', colors: ['#ffc98f', '#ffe2c2'] },
  { id: 12, name: n('Daylight', 'Luz de día'), category: 'white', colors: ['#fff1e0', '#ffffff'] },
  { id: 13, name: n('Cool white', 'Blanco frío'), category: 'white', colors: ['#dfeaff', '#ffffff'] },
  { id: 40, name: n('Dim-to-warm', 'Dim-to-warm'), category: 'white', colors: ['#ffb46b', '#fff1e0'] },

  // Functional
  { id: 14, name: n('Night light', 'Luz nocturna'), category: 'functional', colors: ['#a8a8a8', '#6b6b6b'] },
  { id: 6, name: n('Cozy', 'Acogedor'), category: 'functional', colors: ['#ffcf5c', '#ffb347'] },
  { id: 17, name: n('True colors', 'Colores reales'), category: 'functional', colors: ['#fffaf2', '#f2f2f2'] },
  { id: 16, name: n('Relax', 'Relax'), category: 'functional', colors: ['#f0a8dc', '#c58cff'] },
  { id: 15, name: n('Focus', 'Concentración'), category: 'functional', colors: ['#e8f0ff', '#c9dcff'] },
  { id: 18, name: n('TV time', 'Hora de la tele'), category: 'functional', colors: ['#4f7dff', '#9db8ff'] },
  { id: 19, name: n('Plant growth', 'Crecimiento de planta'), category: 'functional', colors: ['#ff5cc8', '#b43dff'] },

  // Progressive
  { id: 9, name: n('Wake-up', 'Despertar'), category: 'progressive', colors: ['#e3ecff', '#ff6ec7', '#ffb36b'] },
  { id: 10, name: n('Bedtime', 'Hora de acostarse'), category: 'progressive', colors: ['#ffb08a', '#ff7a4d'] },

  // Dynamic
  { id: 5, name: n('Fireplace', 'Chimenea'), category: 'dynamic', colors: ['#ff6a00', '#ffb300', '#ff3d00'] },
  { id: 22, name: n('Fall', 'Otoño'), category: 'dynamic', colors: ['#ff8c1a', '#ffc44d', '#e0451a'] },
  { id: 26, name: n('Club', 'Club'), category: 'dynamic', colors: ['#ff7a00', '#ffb000', '#ff4d00'] },
  { id: 3, name: n('Sunset', 'Atardecer'), category: 'dynamic', colors: ['#ff3d2e', '#ff9a1a', '#9b3dff'] },
  { id: 2, name: n('Romance', 'Romance'), category: 'dynamic', colors: ['#ff4f9a', '#a05cff', '#ff8cc6'] },
  { id: 4, name: n('Party', 'Fiesta'), category: 'dynamic', colors: ['#ff2d8a', '#ffd21a', '#2dd96b', '#2d8aff'] },
  { id: 8, name: n('Pastel colors', 'Colores pastel'), category: 'dynamic', colors: ['#ffb3d9', '#fff0a0', '#a0c8ff'] },
  { id: 20, name: n('Spring', 'Primavera'), category: 'dynamic', colors: ['#ffc0e0', '#b8f0a0', '#fff6e0'] },
  { id: 21, name: n('Summer', 'Verano'), category: 'dynamic', colors: ['#ffd21a', '#ff9a1a', '#c8e04d'] },
  { id: 7, name: n('Forest', 'Bosque'), category: 'dynamic', colors: ['#9be04d', '#2dbf5a', '#ffe066'] },
  { id: 24, name: n('Jungle', 'Jungla'), category: 'dynamic', colors: ['#1fbf3a', '#ffd000', '#ff3d2e'] },
  { id: 25, name: n('Mojito', 'Mojito'), category: 'dynamic', colors: ['#4dff7a', '#b0ffb0', '#e0ff8c'] },
  { id: 1, name: n('Ocean', 'Océano'), category: 'dynamic', colors: ['#2d6bff', '#7a5cff', '#2dc6d9'] },
  { id: 23, name: n('Deep dive', 'Inmersión profunda'), category: 'dynamic', colors: ['#0a3dff', '#1e90ff', '#00b3ff'] },
  { id: 27, name: n('Christmas', 'Navidad'), category: 'dynamic', colors: ['#ff1a1a', '#1fbf3a', '#ffd000'] },
  { id: 33, name: n('Diwali', 'Diwali'), category: 'dynamic', colors: ['#ff9a1a', '#ffe066', '#ff5cb3', '#3dc6ff'] },
  { id: 28, name: n('Halloween', 'Halloween'), category: 'dynamic', colors: ['#ff7a00', '#ff4d00', '#ffb000'] },
  { id: 36, name: n('Snowy sky', 'Cielo nevado'), category: 'dynamic', colors: ['#ffffff', '#cfe3ff', '#e8f1ff'] },
  { id: 29, name: n('Candlelight', 'Luz de vela'), category: 'dynamic', colors: ['#ffb347', '#ffd27a', '#ff8c1a'] },
  { id: 31, name: n('Pulse', 'Pulso'), category: 'dynamic', colors: ['#fff6e0', '#ffe066', '#ffffff'] },
  { id: 30, name: n('Golden white', 'Blanco dorado'), category: 'dynamic', colors: ['#ffd27a', '#fff4d6', '#ffc04d'] },
  { id: 32, name: n('Steampunk', 'Steampunk'), category: 'dynamic', colors: ['#ffcf66', '#ffe7a8', '#ffb347'] },
  { id: 35, name: n('Light alarm', 'Alarma de luz'), category: 'dynamic', colors: ['#ffffff', '#d9d9d9'] },
];

export const sceneById = (id: number) => SCENES.find((s) => s.id === id);

/** sceneIds the bulb accepts (used by the server to validate requests). */
export const SCENE_IDS = new Set(SCENES.filter((s) => s.temp == null).map((s) => s.id));

/** Is this entry active? Shortcuts (`temp`) match a plain temperature with no scene. */
export function isSceneActive(s: Scene, p: { sceneId?: number; temp?: number } | null) {
  if (!p) return false;
  if (s.temp != null) return !p.sceneId && p.temp === s.temp;
  return p.sceneId === s.id;
}
