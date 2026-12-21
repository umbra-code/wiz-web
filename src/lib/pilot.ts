// Merging state changes. Pure, used by the client.
//
// A bulb is in ONE mode at a time: color (r/g/b), white (temp) or scene
// (sceneId). When the mode changes, the previous mode's fields must be cleared;
// otherwise the UI keeps highlighting a scene that's no longer active (or vice versa).
import type { PilotResult, SetPilotParams } from './types';

const hasRgb = (p: SetPilotParams) => p.r != null || p.g != null || p.b != null;

/** Applies `p` to the displayed state (optimistic). Inactive modes become 0 / undefined. */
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
    // The real speed arrives with the refresh after the change (dynamic scenes only).
    if (p.speed == null) next.speed = undefined;
  }
  return next;
}

/**
 * Accumulates changes waiting to be sent (debounce). Here the previous mode's
 * fields are DELETED rather than zeroed: sceneId 0 would be rejected by the server.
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
