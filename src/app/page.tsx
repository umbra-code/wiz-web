'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PilotResult, SetPilotParams, DiscoveredBulb } from '@/lib/types';
import { mergePilot, mergeParams, modeOf, type Mode } from '@/lib/pilot';
import { displayColor } from '@/lib/color';
import { sceneById } from '@/lib/scenes';
import { useT } from '@/lib/i18n';
import { usePrefsEffect } from '@/lib/prefs';
import { StatusBadge, type Status } from '@/components/StatusBadge';
import { BulbHero } from '@/components/BulbHero';
import { Slider, fillTrack } from '@/components/Slider';
import { ColorPicker } from '@/components/ColorPicker';
import { TempSlider } from '@/components/TempSlider';
import { SceneGrid } from '@/components/SceneGrid';
import { BulbChooser } from '@/components/BulbChooser';
import { PrefsBar } from '@/components/PrefsBar';
import { GaugeIcon, RefreshIcon, SunIcon } from '@/components/icons';

interface Selected {
  ip: string;
  mac?: string;
}

const STORAGE_KEY = 'wiz.selectedBulb';
const SEND_DEBOUNCE_MS = 120;
const MODES: Mode[] = ['color', 'white', 'scene'];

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
    /* storage unavailable */
  }
}

async function fetchPilot(ip: string): Promise<PilotResult | null> {
  const r = await fetch(`/api/pilot?ip=${encodeURIComponent(ip)}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('bad response');
  const data = (await r.json()) as { result?: PilotResult; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result ?? null;
}

/** Reads `sel`'s state and checks that the IP still belongs to the same bulb (MAC). */
async function verifyBulb(sel: Selected): Promise<PilotResult | null> {
  const res = await fetchPilot(sel.ip);
  // If the IP now belongs to ANOTHER device (DHCP), the MAC won't match.
  if (sel.mac && res?.mac && !sameMac(res.mac, sel.mac)) throw new Error('mac-mismatch');
  return res;
}

/**
 * A mode's card. On mobile only the selected tab's card is shown (`show`);
 * from lg up all of them are, with a title and an "Active" badge on the current mode.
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
  const { t } = useT();
  return (
    <section
      className={`${show ? '' : 'hidden lg:block'} rounded-3xl border border-line bg-surface p-5 backdrop-blur lg:p-6 ${className}`}
    >
      <h2 className="mb-5 hidden items-center gap-2 text-sm font-medium lg:flex">
        {title}
        {active && (
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-normal text-emerald-700 dark:text-emerald-300">
            {t.active}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}

export default function Home() {
  usePrefsEffect();
  const { t, locale } = useT();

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

  /** Marks `sel` as connected (and remembers it) with the state just read. */
  const applyConnected = useCallback(
    (sel: Selected, res: PilotResult | null) => {
      select({ ip: sel.ip, mac: sel.mac ?? res?.mac });
      setPilot(res);
      setMode(modeOf(res));
      setStatus('online');
    },
    [select],
  );

  /** Connects to a bulb: talks to its IP directly, verifies the MAC and remembers it. */
  const connectTo = useCallback(
    async (sel: Selected): Promise<boolean> => {
      // ('loading' is set by the caller: startup already begins in 'loading')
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

  /** Scans the network (broadcast, with a per-IP sweep as fallback). */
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
   * Automatic scan. Priority:
   *  1. the bulb with the remembered MAC (even if its IP changed),
   *  2. if there's only one, that one,
   *  3. if there are several, open the picker.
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

  // Startup: try the remembered bulb first; scan only if there's none or it doesn't answer.
  // `cancelled` prevents a double start under StrictMode in development.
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
      if (saved) setSelected(saved); // show it in the header even if it doesn't answer
      return scanAndPick(saved?.mac);
    });
    return () => {
      cancelled = true;
    };
  }, [applyConnected, scanAndPick]);

  // Refresh when the tab regains focus (it may have changed from the WiZ app or the wall switch).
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

  /** Sends everything accumulated in `pending`. */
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
      if (!r.ok) throw new Error('bad response');
      setStatus('online');
      // After a scene change, read the real state (e.g. whether it reports a speed).
      if (params.sceneId != null) {
        const res = await fetchPilot(sel.ip);
        if (!Object.keys(pending.current).length) setPilot(res);
      }
    } catch {
      setStatus('offline');
    }
  }, []);

  /**
   * Applies a change: the UI updates immediately (optimistic); sending it to
   * the bulb is batched (debounce) so dragging a slider doesn't flood it.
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

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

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
      ? t.hero.connecting
      : !on
        ? t.hero.off
        : `${t.hero.on} · ${dimming}%${scene ? ` · ${scene.name[locale]}` : ''}`;

  return (
    <main className="relative flex min-h-screen justify-center overflow-x-hidden px-4 py-6 lg:px-8 lg:py-10">
      {/* ambient light: the background is tinted with the bulb's color */}
      <div
        aria-hidden
        className="pointer-events-none fixed -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full blur-3xl transition-all duration-700 lg:left-[18%] lg:h-[48rem] lg:w-[48rem]"
        style={{ background: color, opacity: on ? 0.12 + (dimming / 100) * 0.12 : 0.03 }}
      />

      <div className="relative flex w-full max-w-md flex-col lg:max-w-6xl">
        <header className="mb-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={openChooser}
            className="min-w-0 rounded-xl px-2 py-1 text-left transition hover:bg-chip"
            title={t.header.changeBulb}
          >
            <h1 className="text-lg font-semibold tracking-tight">wiz-web</h1>
            <p className="truncate font-mono text-xs text-subtle">
              {selected ? selected.ip : t.header.noBulb}
            </p>
          </button>
          <div className="flex items-center gap-2">
            <StatusBadge status={status} rssi={pilot?.rssi} />
            <button
              type="button"
              onClick={openChooser}
              disabled={scanning}
              aria-label={t.header.scan}
              title={t.header.scanTitle}
              className="rounded-full bg-chip p-2 text-muted transition hover:bg-chip-hover hover:text-fg disabled:opacity-50"
            >
              <RefreshIcon width={16} height={16} className={scanning ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        {/* Mobile: one column with tabs. lg+: two columns, no tabs. */}
        <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-8">
          {/* Left column: the bulb, power and brightness (sticky on desktop) */}
          <aside className="space-y-6 lg:sticky lg:top-8 lg:rounded-3xl lg:border lg:border-line lg:bg-surface lg:p-8 lg:backdrop-blur">
            <BulbHero
              on={on}
              color={color}
              dimming={dimming}
              caption={caption}
              disabled={controlsDisabled}
              onToggle={() => update({ state: !on })}
            />

            {status === 'offline' && (
              <div className="rounded-2xl border border-red-500/25 bg-red-500/5 p-4 text-center text-sm text-red-700 dark:text-red-200">
                {t.offline.message}
                <button
                  type="button"
                  onClick={() => {
                    setStatus('loading');
                    void scanAndPick(selectedRef.current?.mac);
                  }}
                  className="ml-2 underline underline-offset-2"
                >
                  {t.offline.retry}
                </button>
              </div>
            )}

            <div className="rounded-3xl border border-line bg-surface p-5 backdrop-blur lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <Slider
                label={t.brightness}
                icon={<SunIcon width={16} height={16} />}
                valueLabel={`${dimming}%`}
                value={dimming}
                min={10}
                max={100}
                track={fillTrack(dimming, 10, 100, on ? color : 'var(--subtle)')}
                disabled={controlsDisabled || !on}
                onChange={(v) => update({ dimming: v }, true)}
              />
            </div>
          </aside>

          {/* Right column: modes */}
          <div className="space-y-4 lg:space-y-6">
            <div className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-surface p-1 text-sm lg:hidden">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-xl py-2 transition ${
                    mode === m ? 'bg-chip-hover text-fg shadow-sm' : 'text-subtle hover:text-fg'
                  }`}
                >
                  {t.modes[m]}
                </button>
              ))}
            </div>

            <div className="grid gap-4 lg:gap-6 xl:grid-cols-2">
              <Panel title={t.modes.color} show={mode === 'color'} active={on && activeMode === 'color'}>
                <ColorPicker
                  rgb={rgb}
                  disabled={controlsDisabled}
                  onChange={(c) => update({ ...c, state: true }, true)}
                />
              </Panel>
              <Panel title={t.modes.white} show={mode === 'white'} active={on && activeMode === 'white'}>
                <TempSlider
                  value={temp}
                  highlight={activeMode === 'white'}
                  disabled={controlsDisabled}
                  onChange={(k) => update({ temp: k, state: true }, true)}
                />
              </Panel>
              <Panel
                title={t.modes.scene}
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
                        label={t.speed}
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

        <footer className="mt-10 flex justify-center lg:justify-end">
          <PrefsBar />
        </footer>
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
