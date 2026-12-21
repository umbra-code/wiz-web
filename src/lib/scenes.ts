// Escenas predefinidas de WiZ.
//
// Nombres y categorías como en la app oficial (en español), para reconocerlas.
// `colors`: muestra aproximada para la UI (tomada de cómo las muestra la app);
// NO es lo que se envía: la ampolleta recibe solo el sceneId.
//
// Medido en la ampolleta (ESP25_SHRGB_01, fw 1.38.0) con getPilot:
//  - Las de categoría 'dynamic' con velocidad ajustable devuelven `speed`.
//    Excepciones: Luz de vela (29) y Alarma de luz (35) se mueven pero sin `speed`.
//  - Despertar (9), Luz nocturna (14) y Alarma de luz (35) manejan su propio brillo.
//  - 1000 (Ritmo) responde "Invalid params": lo maneja solo la app oficial.
//
// Verificado escuchando qué envía la app oficial al tocar cada una:
//  - "Más cálido" NO es una escena: la app manda temp 2200 (sceneId 0).
//  - Dim-to-warm = 40. Diwali = 33, Alarma de luz = 35, Cielo nevado = 36.
//  - 34 (4000 K), 37–39 existen en el firmware pero la app no las muestra.

export type SceneCategory = 'white' | 'functional' | 'progressive' | 'dynamic';

export interface Scene {
  /** sceneId real, o negativo si es un atajo (ver `temp`). */
  id: number;
  name: string;
  category: SceneCategory;
  /** 2–4 colores para la muestra. */
  colors: string[];
  /** Si está, no es una escena: se envía esta temperatura (como hace la app oficial). */
  temp?: number;
}

export const CATEGORIES: { key: SceneCategory; title: string }[] = [
  { key: 'white', title: 'Blanco' },
  { key: 'functional', title: 'Funcional' },
  { key: 'progressive', title: 'Progresivo' },
  { key: 'dynamic', title: 'Dinámica' },
];

export const SCENES: Scene[] = [
  // Blanco
  { id: -1, name: 'Más cálido', category: 'white', colors: ['#ffa64d', '#ffc98f'], temp: 2200 },
  { id: 11, name: 'Blanco cálido', category: 'white', colors: ['#ffc98f', '#ffe2c2'] },
  { id: 12, name: 'Luz de día', category: 'white', colors: ['#fff1e0', '#ffffff'] },
  { id: 13, name: 'Blanco frío', category: 'white', colors: ['#dfeaff', '#ffffff'] },
  { id: 40, name: 'Dim-to-warm', category: 'white', colors: ['#ffb46b', '#fff1e0'] },

  // Funcional
  { id: 14, name: 'Luz nocturna', category: 'functional', colors: ['#a8a8a8', '#6b6b6b'] },
  { id: 6, name: 'Acogedor', category: 'functional', colors: ['#ffcf5c', '#ffb347'] },
  { id: 17, name: 'Colores reales', category: 'functional', colors: ['#fffaf2', '#f2f2f2'] },
  { id: 16, name: 'Relax', category: 'functional', colors: ['#f0a8dc', '#c58cff'] },
  { id: 15, name: 'Concentración', category: 'functional', colors: ['#e8f0ff', '#c9dcff'] },
  { id: 18, name: 'Hora de la tele', category: 'functional', colors: ['#4f7dff', '#9db8ff'] },
  { id: 19, name: 'Crecimiento de planta', category: 'functional', colors: ['#ff5cc8', '#b43dff'] },

  // Progresivo
  { id: 9, name: 'Despertar', category: 'progressive', colors: ['#e3ecff', '#ff6ec7', '#ffb36b'] },
  { id: 10, name: 'Hora de acostarse', category: 'progressive', colors: ['#ffb08a', '#ff7a4d'] },

  // Dinámica
  { id: 5, name: 'Chimenea', category: 'dynamic', colors: ['#ff6a00', '#ffb300', '#ff3d00'] },
  { id: 22, name: 'Otoño', category: 'dynamic', colors: ['#ff8c1a', '#ffc44d', '#e0451a'] },
  { id: 26, name: 'Club', category: 'dynamic', colors: ['#ff7a00', '#ffb000', '#ff4d00'] },
  { id: 3, name: 'Atardecer', category: 'dynamic', colors: ['#ff3d2e', '#ff9a1a', '#9b3dff'] },
  { id: 2, name: 'Romance', category: 'dynamic', colors: ['#ff4f9a', '#a05cff', '#ff8cc6'] },
  { id: 4, name: 'Fiesta', category: 'dynamic', colors: ['#ff2d8a', '#ffd21a', '#2dd96b', '#2d8aff'] },
  { id: 8, name: 'Colores pastel', category: 'dynamic', colors: ['#ffb3d9', '#fff0a0', '#a0c8ff'] },
  { id: 20, name: 'Primavera', category: 'dynamic', colors: ['#ffc0e0', '#b8f0a0', '#fff6e0'] },
  { id: 21, name: 'Verano', category: 'dynamic', colors: ['#ffd21a', '#ff9a1a', '#c8e04d'] },
  { id: 7, name: 'Bosque', category: 'dynamic', colors: ['#9be04d', '#2dbf5a', '#ffe066'] },
  { id: 24, name: 'Jungla', category: 'dynamic', colors: ['#1fbf3a', '#ffd000', '#ff3d2e'] },
  { id: 25, name: 'Mojito', category: 'dynamic', colors: ['#4dff7a', '#b0ffb0', '#e0ff8c'] },
  { id: 1, name: 'Océano', category: 'dynamic', colors: ['#2d6bff', '#7a5cff', '#2dc6d9'] },
  { id: 23, name: 'Inmersión profunda', category: 'dynamic', colors: ['#0a3dff', '#1e90ff', '#00b3ff'] },
  { id: 27, name: 'Navidad', category: 'dynamic', colors: ['#ff1a1a', '#1fbf3a', '#ffd000'] },
  { id: 33, name: 'Diwali', category: 'dynamic', colors: ['#ff9a1a', '#ffe066', '#ff5cb3', '#3dc6ff'] },
  { id: 28, name: 'Halloween', category: 'dynamic', colors: ['#ff7a00', '#ff4d00', '#ffb000'] },
  { id: 36, name: 'Cielo nevado', category: 'dynamic', colors: ['#ffffff', '#cfe3ff', '#e8f1ff'] },
  { id: 29, name: 'Luz de vela', category: 'dynamic', colors: ['#ffb347', '#ffd27a', '#ff8c1a'] },
  { id: 31, name: 'Pulso', category: 'dynamic', colors: ['#fff6e0', '#ffe066', '#ffffff'] },
  { id: 30, name: 'Blanco dorado', category: 'dynamic', colors: ['#ffd27a', '#fff4d6', '#ffc04d'] },
  { id: 32, name: 'Steampunk', category: 'dynamic', colors: ['#ffcf66', '#ffe7a8', '#ffb347'] },
  { id: 35, name: 'Alarma de luz', category: 'dynamic', colors: ['#ffffff', '#d9d9d9'] },
];

export const sceneById = (id: number) => SCENES.find((s) => s.id === id);

/** IDs que la ampolleta acepta como escena (para validar en el servidor). */
export const SCENE_IDS = new Set(SCENES.filter((s) => s.temp == null).map((s) => s.id));

/** ¿Está activa esta entrada? Las de `temp` se reconocen por la temperatura sin escena. */
export function isSceneActive(s: Scene, p: { sceneId?: number; temp?: number } | null) {
  if (!p) return false;
  if (s.temp != null) return !p.sceneId && p.temp === s.temp;
  return p.sceneId === s.id;
}
