'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PilotResult, SetPilotParams, DiscoveredBulb } from '@/lib/types';
import { mergePilot, mergeParams, modeOf, type Mode } from '@/lib/pilot';
import { displayColor } from '@/lib/color';
import { sceneById } from '@/lib/scenes';
import { StatusBadge, type Status } from '@/components/StatusBadge';
import { BulbHero } from '@/components/BulbHero';
import { Slider, fillTrack } from '@/components/Slider';
import { ColorPicker } from '@/components/ColorPicker';
import { TempSlider } from '@/components/TempSlider';
import { SceneGrid } from '@/components/SceneGrid';
import { BulbChooser } from '@/components/BulbChooser';
import { GaugeIcon, RefreshIcon, SunIcon } from '@/components/icons';

interface Selected {
  ip: string;
  mac?: string;
}

const STORAGE_KEY = 'wiz.selectedBulb';
const SEND_DEBOUNCE_MS = 120;

const normalizeMac = (m?: string) => (m ?? '').replace(/[^a-f0-9]/gi, '').toLowerCase();
const sameMac = (a?: string, b?: string) => !!a && !!b && normalizeMac(a) === normalizeMac(b);

function loadSelected(): Selected | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Selected) : null;
  } catch {
    return null;
  }
}
function saveSelected(s: Selected) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* noop */
  }
}

const MODES: { key: Mode; label: string }[] = [
  { key: 'color', label: 'Color' },
  { key: 'white', label: 'Blanco' },
  { key: 'scene', label: 'Escenas' },
];

/**
 * Tarjeta de un modo. En móvil solo se ve la de la pestaña elegida (`show`);
 * en lg+ se ven todas, con título y la marca "Activo" del modo actual.
 */
function Panel({
  title,
  show,
  active,
  className = '',
  children,
}: {
  title: string;
  show: boolean;
  active: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`${show ? '' : 'hidden lg:block'} rounded-3xl border border-white/[0.06] bg-neutral-900/60 p-5 backdrop-blur lg:p-6 ${className}`}
    >
      <h2 className="mb-5 hidden items-center gap-2 text-sm font-medium text-neutral-200 lg:flex">
        {title}
        {active && (
          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-normal text-emerald-300">
            Activo
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}

async function fetchPilot(ip: string): Promise<PilotResult | null> {
  const r = await fetch(`/api/pilot?ip=${encodeURIComponent(ip)}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('bad');
  const data = (await r.json()) as { result?: PilotResult; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result ?? null;
}

/** Lee el estado de `sel` y comprueba que esa IP siga siendo la misma ampolleta (MAC). */
async function verifyBulb(sel: Selected): Promise<PilotResult | null> {
  const res = await fetchPilot(sel.ip);
  // Si esa IP ahora es OTRO equipo (DHCP), la MAC no coincide.
  if (sel.mac && res?.mac && !sameMac(res.mac, sel.mac)) throw new Error('mac-mismatch');
  return res;
}

export default function Home() {
  const [pilot, setPilot] = useState<PilotResult | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [mode, setMode] = useState<Mode>('color');
  const [selected, setSelected] = useState<Selected | null>(null);
  const [bulbs, setBulbs] = useState<DiscoveredBulb[]>([]);
  const [scanning, setScanning] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);

  const selectedRef = useRef<Selected | null>(null);
  const pending = useRef<SetPilotParams>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const select = useCallback((s: Selected) => {
    selectedRef.current = s;
    setSelected(s);
    saveSelected(s);
  }, []);

  /** Marca `sel` como conectada (y la recuerda) con el estado leído. */
  const applyConnected = useCallback(
    (sel: Selected, res: PilotResult | null) => {
      select({ ip: sel.ip, mac: sel.mac ?? res?.mac });
      setPilot(res);
      setMode(modeOf(res));
      setStatus('online');
    },
    [select],
  );

  /** Conecta a una ampolleta: habla directo a su IP, verifica la MAC y la recuerda. */
  const connectTo = useCallback(
    async (sel: Selected): Promise<boolean> => {
      // (el estado 'loading' lo pone quien llama: el arranque ya parte en 'loading')
      try {
        applyConnected(sel, await verifyBulb(sel));
        return true;
      } catch {
        setStatus('offline');
        return false;
      }
    },
    [applyConnected],
  );

  /** Escanea la red (broadcast). */
  const scan = useCallback(async (): Promise<DiscoveredBulb[]> => {
    setScanning(true);
    try {
      const r = await fetch('/api/discover', { cache: 'no-store' });
      const data = (await r.json()) as { bulbs?: DiscoveredBulb[] };
      const found = data.bulbs ?? [];
      setBulbs(found);
      return found;
    } catch {
      setBulbs([]);
      return [];
    } finally {
      setScanning(false);
    }
  }, []);

  /**
   * Escaneo automático. Prioridad:
   *  1. la ampolleta con la MAC recordada (aunque haya cambiado de IP),
   *  2. si hay una sola, esa,
   *  3. si hay varias, se abre el selector.
   */
  const scanAndPick = useCallback(
    async (preferMac?: string) => {
      const found = await scan();
      const match = found.find((b) => sameMac(b.mac, preferMac));
      const pick = match ?? (found.length === 1 ? found[0] : undefined);
      if (pick) {
        await connectTo({ ip: pick.ip, mac: pick.mac });
      } else {
        setStatus('offline');
        if (found.length > 1) setChooserOpen(true);
      }
    },
    [scan, connectTo],
  );

  const openChooser = useCallback(() => {
    setChooserOpen(true);
    void scan();
  }, [scan]);

  // Arranque: localStorage primero; escaneo solo si no hay o no responde.
  // `cancelled` evita el doble arranque del StrictMode en desarrollo.
  useEffect(() => {
    let cancelled = false;
    const saved = loadSelected();
    if (saved) selectedRef.current = saved;
    const first = saved
      ? verifyBulb(saved).then((res) => ({ res }), () => null)
      : Promise.resolve(null);
    void first.then((ok) => {
      if (cancelled) return;
      if (saved && ok) return applyConnected(saved, ok.res);
      if (saved) setSelected(saved); // para mostrarla en el encabezado aunque no responda
      return scanAndPick(saved?.mac);
    });
    return () => {
      cancelled = true;
    };
  }, [applyConnected, scanAndPick]);

  // Al volver a la pestaña, refresca el estado (pudo cambiar desde la app WiZ o el interruptor).
  useEffect(() => {
    const refresh = () => {
      const sel = selectedRef.current;
      if (document.visibilityState !== 'visible' || !sel) return;
      if (Object.keys(pending.current).length) return;
      fetchPilot(sel.ip)
        .then((res) => {
          setPilot(res);
          setStatus('online');
        })
        .catch(() => setStatus('offline'));
    };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  /** Envía lo acumulado en `pending`. */
  const flush = useCallback(async () => {
    timer.current = null;
    const sel = selectedRef.current;
    const params = pending.current;
    pending.current = {};
    if (!sel || !Object.keys(params).length) return;
    try {
      const r = await fetch(`/api/pilot?ip=${encodeURIComponent(sel.ip)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!r.ok) throw new Error('bad');
      setStatus('online');
      // Tras cambiar de escena, lee el estado real (p. ej. si trae velocidad).
      if (params.sceneId != null) {
        const res = await fetchPilot(sel.ip);
        if (!Object.keys(pending.current).length) setPilot(res);
      }
    } catch {
      setStatus('offline');
    }
  }, []);

  /**
   * Aplica un cambio: la UI se actualiza al instante; el envío a la ampolleta
   * se agrupa (debounce) para no saturarla al arrastrar un slider.
   */
  const update = useCallback(
    (params: SetPilotParams, debounce = false) => {
      setPilot((prev) => mergePilot(prev, params));
      pending.current = mergeParams(pending.current, params);
      if (timer.current) clearTimeout(timer.current);
      if (debounce) timer.current = setTimeout(() => void flush(), SEND_DEBOUNCE_MS);
      else void flush();
    },
    [flush],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const on = pilot?.state ?? false;
  const dimming = pilot?.dimming ?? 100;
  const color = displayColor(pilot);
  const temp = pilot?.temp && pilot.temp > 0 ? pilot.temp : 4000;
  const rgb = { r: pilot?.r ?? 255, g: pilot?.g ?? 180, b: pilot?.b ?? 90 };
  const scene = pilot?.sceneId ? sceneById(pilot.sceneId) : undefined;
  const controlsDisabled = status !== 'online' || !selected;
  const activeMode = modeOf(pilot);

  const caption =
    status === 'loading' && !pilot
      ? 'Conectando…'
      : !on
        ? 'Apagada'
        : `Encendida · ${dimming}%${scene ? ` · ${scene.name}` : ''}`;

  return (
    <main className="relative flex min-h-screen justify-center overflow-x-hidden px-4 py-6 lg:px-8 lg:py-10">
      {/* luz ambiental: el fondo se tiñe con el color de la ampolleta */}
      <div
        aria-hidden
        className="pointer-events-none fixed -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full blur-3xl transition-all duration-700 lg:left-[18%] lg:h-[48rem] lg:w-[48rem]"
        style={{ background: color, opacity: on ? 0.12 + (dimming / 100) * 0.12 : 0.03 }}
      />

      <div className="relative w-full max-w-md lg:max-w-6xl">
        <header className="mb-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={openChooser}
            className="min-w-0 rounded-xl px-2 py-1 text-left transition hover:bg-white/5"
            title="Cambiar de ampolleta"
          >
            <h1 className="text-lg font-semibold tracking-tight">WiZ</h1>
            <p className="truncate font-mono text-xs text-neutral-500">
              {selected ? selected.ip : 'Sin ampolleta'}
            </p>
          </button>
          <div className="flex items-center gap-2">
            <StatusBadge status={status} rssi={pilot?.rssi} />
            <button
              type="button"
              onClick={openChooser}
              disabled={scanning}
              aria-label="Buscar ampolletas"
              title="Buscar ampolletas en la red"
              className="rounded-full bg-white/5 p-2 text-neutral-300 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshIcon width={16} height={16} className={scanning ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        {/* Móvil: una columna con pestañas. lg+: dos columnas, sin pestañas. */}
        <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-8">
          {/* Columna izquierda: el foco, encendido y brillo (fija al hacer scroll en escritorio) */}
          <aside className="space-y-6 lg:sticky lg:top-8 lg:rounded-3xl lg:border lg:border-white/[0.06] lg:bg-neutral-900/60 lg:p-8 lg:backdrop-blur">
            <BulbHero
              on={on}
              color={color}
              dimming={dimming}
              caption={caption}
              disabled={controlsDisabled}
              onToggle={() => update({ state: !on })}
            />

            {status === 'offline' && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-4 text-center text-sm text-red-200">
                No se pudo contactar la ampolleta.
                <button
                  type="button"
                  onClick={() => {
                    setStatus('loading');
                    void scanAndPick(selectedRef.current?.mac);
                  }}
                  className="ml-2 underline underline-offset-2"
                >
                  Reintentar
                </button>
              </div>
            )}

            <div className="rounded-3xl border border-white/[0.06] bg-neutral-900/60 p-5 backdrop-blur lg:border-0 lg:bg-transparent lg:p-0">
              <Slider
                label="Brillo"
                icon={<SunIcon width={16} height={16} />}
                valueLabel={`${dimming}%`}
                value={dimming}
                min={10}
                max={100}
                track={fillTrack(dimming, 10, 100, on ? color : '#555')}
                disabled={controlsDisabled || !on}
                onChange={(v) => update({ dimming: v }, true)}
              />
            </div>
          </aside>

          {/* Columna derecha: modos */}
          <div className="space-y-4 lg:space-y-6">
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-neutral-900/60 p-1 text-sm lg:hidden">
              {MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMode(m.key)}
                  className={`rounded-xl py-2 transition ${
                    mode === m.key
                      ? 'bg-white/10 text-white shadow'
                      : 'text-neutral-500 hover:text-neutral-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 lg:gap-6 xl:grid-cols-2">
              <Panel title="Color" show={mode === 'color'} active={on && activeMode === 'color'}>
                <ColorPicker
                  rgb={rgb}
                  disabled={controlsDisabled}
                  onChange={(c) => update({ ...c, state: true }, true)}
                />
              </Panel>
              <Panel title="Blanco" show={mode === 'white'} active={on && activeMode === 'white'}>
                <TempSlider
                  value={temp}
                  disabled={controlsDisabled}
                  onChange={(k) => update({ temp: k, state: true }, true)}
                />
              </Panel>
              <Panel
                title="Escenas"
                show={mode === 'scene'}
                active={on && activeMode === 'scene'}
                className="xl:col-span-2"
              >
                <div className="space-y-5">
                  <SceneGrid
                    pilot={pilot}
                    disabled={controlsDisabled}
                    onPick={(s) =>
                      update(s.temp != null ? { temp: s.temp, state: true } : { sceneId: s.id, state: true })
                    }
                  />
                  {pilot?.speed != null && (
                    <div className="lg:max-w-md">
                      <Slider
                        label="Velocidad"
                        icon={<GaugeIcon width={16} height={16} />}
                        valueLabel={`${pilot.speed}%`}
                        value={pilot.speed}
                        min={20}
                        max={200}
                        step={10}
                        track={fillTrack(pilot.speed, 20, 200, color)}
                        disabled={controlsDisabled}
                        onChange={(v) => update({ sceneId: pilot.sceneId, speed: v }, true)}
                      />
                    </div>
                  )}
                </div>
              </Panel>
            </div>
          </div>
        </div>
      </div>

      {chooserOpen && (
        <BulbChooser
          bulbs={bulbs}
          scanning={scanning}
          currentMac={selected?.mac}
          onPick={(b) => {
            setChooserOpen(false);
            setStatus('loading');
            void connectTo({ ip: b.ip, mac: b.mac });
          }}
          onRescan={() => void scan()}
          onClose={() => setChooserOpen(false)}
        />
      )}
    </main>
  );
}
