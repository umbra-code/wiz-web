// WiZ protocol types (UDP 38899, JSON).

/** Parameters accepted by the setPilot command. */
export interface SetPilotParams {
  state?: boolean; // on / off
  dimming?: number; // brightness 10–100
  r?: number; // red 0–255
  g?: number; // green 0–255
  b?: number; // blue 0–255
  c?: number; // cold white 0–255
  w?: number; // warm white 0–255
  temp?: number; // color temperature 2200–6500 K
  sceneId?: number; // scene (see SCENES in scenes.ts)
  speed?: number; // dynamic scene speed 20–200
}

/** State returned by getPilot. */
export interface PilotResult {
  mac?: string;
  rssi?: number;
  state?: boolean;
  sceneId?: number;
  speed?: number; // only reported by dynamic scenes
  r?: number;
  g?: number;
  b?: number;
  c?: number;
  w?: number;
  dimming?: number;
  temp?: number;
}

/** Envelope of every WiZ response. */
export interface WizResponse<T = unknown> {
  method: string;
  env?: string;
  result?: T;
  error?: { code?: number; message?: string };
}

/** A bulb found on the network by discovery. */
export interface DiscoveredBulb {
  ip: string;
  mac?: string;
  moduleName?: string;
}
