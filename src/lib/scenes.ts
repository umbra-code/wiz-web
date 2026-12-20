// Escenas predefinidas de WiZ (sceneId 1–32).
// `colors` es solo una muestra aproximada para la UI, no lo que se envía.

export interface Scene {
  id: number;
  name: string;
  colors: [string, string];
}

export const SCENES: Scene[] = [
  { id: 1, name: 'Océano', colors: ['#1e6bff', '#16c6d9'] },
  { id: 2, name: 'Romance', colors: ['#ff2d6f', '#9b2dff'] },
  { id: 3, name: 'Atardecer', colors: ['#ff6a00', '#ff2d55'] },
  { id: 4, name: 'Fiesta', colors: ['#ff00c8', '#00e5ff'] },
  { id: 5, name: 'Chimenea', colors: ['#ff5a00', '#ffb000'] },
  { id: 6, name: 'Acogedor', colors: ['#ff8a3d', '#ffc078'] },
  { id: 7, name: 'Bosque', colors: ['#1fa84f', '#a8e05f'] },
  { id: 8, name: 'Pastel', colors: ['#ffb3d9', '#b3d9ff'] },
  { id: 9, name: 'Despertar', colors: ['#ffb36b', '#fff1d6'] },
  { id: 10, name: 'Hora de dormir', colors: ['#ff8a3d', '#7a3dff'] },
  { id: 11, name: 'Blanco cálido', colors: ['#ffc58f', '#ffe2c2'] },
  { id: 12, name: 'Luz de día', colors: ['#fff4e5', '#ffffff'] },
  { id: 13, name: 'Blanco frío', colors: ['#dbe8ff', '#ffffff'] },
  { id: 14, name: 'Luz nocturna', colors: ['#ff7a1a', '#7a2d00'] },
  { id: 15, name: 'Concentración', colors: ['#e6f0ff', '#bcd4ff'] },
  { id: 16, name: 'Relajo', colors: ['#ffb36b', '#ffd9a0'] },
  { id: 17, name: 'Colores reales', colors: ['#fff6ea', '#ffe0b8'] },
  { id: 18, name: 'Ver TV', colors: ['#5a6bff', '#ff9a5a'] },
  { id: 19, name: 'Plantas', colors: ['#ff2d9b', '#6b2dff'] },
  { id: 20, name: 'Primavera', colors: ['#7fe07f', '#ffd1f0'] },
  { id: 21, name: 'Verano', colors: ['#ffd000', '#00c2ff'] },
  { id: 22, name: 'Otoño', colors: ['#ff6a00', '#b33c00'] },
  { id: 23, name: 'Inmersión', colors: ['#003cff', '#00ffd5'] },
  { id: 24, name: 'Jungla', colors: ['#00b34a', '#ffd000'] },
  { id: 25, name: 'Mojito', colors: ['#7dff3d', '#00d9a0'] },
  { id: 26, name: 'Club', colors: ['#ff00ff', '#3d00ff'] },
  { id: 27, name: 'Navidad', colors: ['#ff1a1a', '#1fbf3a'] },
  { id: 28, name: 'Halloween', colors: ['#ff7a00', '#8a00ff'] },
  { id: 29, name: 'Luz de vela', colors: ['#ff8c1a', '#ffbf66'] },
  { id: 30, name: 'Blanco dorado', colors: ['#ffcf7a', '#fff0cc'] },
  { id: 31, name: 'Pulso', colors: ['#ff3d6b', '#ffffff'] },
  { id: 32, name: 'Steampunk', colors: ['#c27a2d', '#ffb347'] },
];

export const sceneById = (id: number) => SCENES.find((s) => s.id === id);
