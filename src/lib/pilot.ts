// Fusión de cambios de estado. Puro, usado por el cliente.
//
// La ampolleta está en UN modo a la vez: color (r/g/b), blanco (temp) o escena
// (sceneId). Al cambiar de modo hay que limpiar los campos del modo anterior;
// si no, la UI sigue marcando una escena que ya no está activa (o al revés).
import type { PilotResult, SetPilotParams } from './types';

const hasRgb = (p: SetPilotParams) => p.r != null || p.g != null || p.b != null;

/** Aplica `p` al estado mostrado (optimista). Los modos inactivos quedan en 0 / undefined. */
export function mergePilot(prev: PilotResult | null, p: SetPilotParams): PilotResult {
  const next: PilotResult = { ...prev, ...p };
  if (hasRgb(p)) {
    next.sceneId = 0;
    next.temp = undefined;
    next.speed = undefined;
  } else if (p.temp != null) {
    next.sceneId = 0;
    next.r = next.g = next.b = undefined;
    next.speed = undefined;
  } else if (p.sceneId != null) {
    next.temp = undefined;
    next.r = next.g = next.b = undefined;
    // La velocidad real la trae el refresco tras el cambio (solo escenas dinámicas).
    if (p.speed == null) next.speed = undefined;
  }
  return next;
}

/**
 * Acumula cambios pendientes de envío (debounce). Aquí los campos del modo
 * anterior se BORRAN (no se ponen en 0): sceneId 0 se recortaría a 1 en el servidor.
 */
export function mergeParams(prev: SetPilotParams, p: SetPilotParams): SetPilotParams {
  const next: SetPilotParams = { ...prev, ...p };
  if (hasRgb(p)) {
    delete next.sceneId;
    delete next.temp;
    delete next.speed;
  } else if (p.temp != null) {
    delete next.sceneId;
    delete next.r;
    delete next.g;
    delete next.b;
    delete next.speed;
  } else if (p.sceneId != null) {
    delete next.temp;
    delete next.r;
    delete next.g;
    delete next.b;
  }
  return next;
}

export type Mode = 'color' | 'white' | 'scene';

export function modeOf(p: PilotResult | null): Mode {
  if (p?.sceneId && p.sceneId > 0) return 'scene';
  if (p?.temp && p.temp > 0) return 'white';
  return 'color';
}
