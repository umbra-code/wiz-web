// Utilidades de color para la UI. Puro.
import type { PilotResult } from './types';
import { sceneById } from './scenes';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

const clamp255 = (v: number) => Math.min(255, Math.max(0, Math.round(v)));

export const rgbToHex = ({ r, g, b }: RGB) =>
  '#' + [r, g, b].map((x) => clamp255(x).toString(16).padStart(2, '0')).join('');

export const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};

/** h: 0–360, s/v: 0–1 */
export function rgbToHsv({ r, g, b }: RGB) {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const d = max - Math.min(R, G, B);
  let h = 0;
  if (d) {
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

export function hsvToRgb(h: number, s: number, v = 1): RGB {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: clamp255(f(5) * 255), g: clamp255(f(3) * 255), b: clamp255(f(1) * 255) };
}

/** Aproximación de temperatura de color (K) a RGB (Tanner Helland). */
export function kelvinToRgb(k: number): RGB {
  const t = k / 100;
  let r: number;
  let g: number;
  let b: number;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  return { r: clamp255(r), g: clamp255(g), b: clamp255(b) };
}

/** Color aproximado que está emitiendo la ampolleta, para pintar la UI. */
export function displayColor(p: PilotResult | null): string {
  if (!p) return '#ffd9a0';
  if (p.sceneId && p.sceneId > 0) return sceneById(p.sceneId)?.colors[0] ?? '#ffd9a0';
  if (p.temp && p.temp > 0) return rgbToHex(kelvinToRgb(p.temp));
  if (p.r != null || p.g != null || p.b != null) {
    return rgbToHex({ r: p.r ?? 0, g: p.g ?? 0, b: p.b ?? 0 });
  }
  return '#ffd9a0';
}
