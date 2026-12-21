// Tipos del protocolo WiZ (UDP 38899, JSON).

/** Parámetros aceptados por el comando setPilot. */
export interface SetPilotParams {
  state?: boolean; // encender / apagar
  dimming?: number; // brillo 10-100
  r?: number; // rojo 0-255
  g?: number; // verde 0-255
  b?: number; // azul 0-255
  c?: number; // blanco frío 0-255
  w?: number; // blanco cálido 0-255
  temp?: number; // temperatura de color 2200-6500 K
  sceneId?: number; // escena (ver SCENES en scenes.ts)
  speed?: number; // velocidad de escena dinámica 20-200
}

/** Resultado que devuelve getPilot / setPilot. */
export interface PilotResult {
  mac?: string;
  rssi?: number;
  state?: boolean;
  sceneId?: number;
  speed?: number; // solo viene en escenas dinámicas
  r?: number;
  g?: number;
  b?: number;
  c?: number;
  w?: number;
  dimming?: number;
  temp?: number;
}

/** Envoltura estándar de toda respuesta WiZ. */
export interface WizResponse<T = unknown> {
  method: string;
  env?: string;
  result?: T;
  error?: { code?: number; message?: string };
}

/** Una ampolleta encontrada en la red por descubrimiento (broadcast). */
export interface DiscoveredBulb {
  ip: string;
  mac?: string;
  moduleName?: string;
}
