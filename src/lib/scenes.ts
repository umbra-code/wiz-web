// Escenas predefinidas de WiZ (sceneId 1–32).
// `colors` es solo una muestra aproximada para la UI, no lo que se envía.
//
// `animated`: medido en la ampolleta (ESP25_SHRGB_01, fw 1.38.0). Una escena es
// animada si getPilot devuelve `speed` mientras está activa. 9 (Despertar) y
// 14 (Luz nocturna) no devuelven ni speed ni dimming: se tratan como fijas.

export interface Scene {
  id: number;
  name: string;
  colors: [string, string];
  animated: boolean;
}

export const SCENES: Scene[] = [
  { id: 1, name: 'Océano', colors: ['#1e6bff', '#16c6d9'], animated: true },
  { id: 2, name: 'Romance', colors: ['#ff2d6f', '#9b2dff'], animated: true },
  { id: 3, name: 'Atardecer', colors: ['#ff6a00', '#ff2d55'], animated: true },
  { id: 4, name: 'Fiesta', colors: ['#ff00c8', '#00e5ff'], animated: true },
  { id: 5, name: 'Chimenea', colors: ['#ff5a00', '#ffb000'], animated: true },
  { id: 6, name: 'Acogedor', colors: ['#ff8a3d', '#ffc078'], animated: false },
  { id: 7, name: 'Bosque', colors: ['#1fa84f', '#a8e05f'], animated: true },
  { id: 8, name: 'Pastel', colors: ['#ffb3d9', '#b3d9ff'], animated: true },
  { id: 9, name: 'Despertar', colors: ['#ffb36b', '#fff1d6'], animated: false },
  { id: 10, name: 'Hora de dormir', colors: ['#ff8a3d', '#7a3dff'], animated: false },
  { id: 11, name: 'Blanco cálido', colors: ['#ffc58f', '#ffe2c2'], animated: false },
  { id: 12, name: 'Luz de día', colors: ['#fff4e5', '#ffffff'], animated: false },
  { id: 13, name: 'Blanco frío', colors: ['#dbe8ff', '#ffffff'], animated: false },
  { id: 14, name: 'Luz nocturna', colors: ['#ff7a1a', '#7a2d00'], animated: false },
  { id: 15, name: 'Concentración', colors: ['#e6f0ff', '#bcd4ff'], animated: false },
  { id: 16, name: 'Relajo', colors: ['#ffb36b', '#ffd9a0'], animated: false },
  { id: 17, name: 'Colores reales', colors: ['#fff6ea', '#ffe0b8'], animated: false },
  { id: 18, name: 'Ver TV', colors: ['#5a6bff', '#ff9a5a'], animated: false },
  { id: 19, name: 'Plantas', colors: ['#ff2d9b', '#6b2dff'], animated: false },
  { id: 20, name: 'Primavera', colors: ['#7fe07f', '#ffd1f0'], animated: true },
  { id: 21, name: 'Verano', colors: ['#ffd000', '#00c2ff'], animated: true },
  { id: 22, name: 'Otoño', colors: ['#ff6a00', '#b33c00'], animated: true },
  { id: 23, name: 'Inmersión', colors: ['#003cff', '#00ffd5'], animated: true },
  { id: 24, name: 'Jungla', colors: ['#00b34a', '#ffd000'], animated: true },
  { id: 25, name: 'Mojito', colors: ['#7dff3d', '#00d9a0'], animated: true },
  { id: 26, name: 'Club', colors: ['#ff00ff', '#3d00ff'], animated: true },
  { id: 27, name: 'Navidad', colors: ['#ff1a1a', '#1fbf3a'], animated: true },
  { id: 28, name: 'Halloween', colors: ['#ff7a00', '#8a00ff'], animated: true },
  { id: 29, name: 'Luz de vela', colors: ['#ff8c1a', '#ffbf66'], animated: false },
  { id: 30, name: 'Blanco dorado', colors: ['#ffcf7a', '#fff0cc'], animated: true },
  { id: 31, name: 'Pulso', colors: ['#ff3d6b', '#ffffff'], animated: true },
  { id: 32, name: 'Steampunk', colors: ['#c27a2d', '#ffb347'], animated: true },
];

export const sceneById = (id: number) => SCENES.find((s) => s.id === id);
