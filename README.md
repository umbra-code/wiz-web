# wiz-web

**English** · [Español](README.es.md)

Control your Philips WiZ smart bulbs from any browser on your home network: no cloud, no account, no app. A small Next.js server talks to the bulbs directly over UDP on your LAN, and the UI works on desktop and mobile.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.png">
  <img alt="wiz-web on desktop" src="docs/screenshots/desktop-light.png">
</picture>

<p align="center">
  <img alt="wiz-web on mobile, dark theme" src="docs/screenshots/mobile-dark.png" width="260">
  &nbsp;
  <img alt="wiz-web on mobile, light theme" src="docs/screenshots/mobile-light.png" width="260">
</p>

## Features

- **100% local.** Commands go straight from your server to the bulb over UDP. Nothing leaves your network.
- **Automatic discovery.** Finds bulbs by broadcast, and falls back to sweeping the subnet when the router blocks broadcast.
- **Remembers your bulb by MAC address**, so it still finds it when DHCP gives it a new IP, and switches to a replacement bulb on its own.
- **Full control:** power, brightness, RGB color (hue + saturation), white temperature (2200–6500 K), and the built-in scenes grouped like the official app, with speed control for dynamic ones.
- **Responsive:** two columns with every mode visible on desktop, one column with tabs on mobile.
- **English and Spanish**, picked from your browser language. **Light, dark or system theme.**
- **Resilient on Wi-Fi:** lost UDP packets are re-sent, so a sleepy bulb doesn't show up as offline.

## Requirements

- **Node.js 20.9 or newer.**
- **A WiZ bulb already connected to your Wi-Fi.** The first-time pairing has to be done with the official WiZ app; after that, wiz-web doesn't need it.
- **wiz-web must run on a machine on the same network as the bulbs** (a PC, a Raspberry Pi, a home server…). Browsers can't send UDP, so a server is required; other devices (like your phone) just open its web page.

Tested with a Philips WiZ RGB E27 bulb (module `ESP25_SHRGB_01`, firmware 1.38.0). Other WiZ bulbs use the same protocol; white-only (tunable white) bulbs only support the white scenes.

## Getting started

Clone the repository, then:

```bash
npm install
npm run build
npm start
```

Open <http://localhost:3000>. To use it from your phone, open `http://<your-computer's-IP>:3000` on the same Wi-Fi network.

- To use another port: `npm start -- -p 8080`.
- On Windows, the first run may show a firewall prompt: allow Node.js on **private** networks so other devices can reach it.
- For development with hot reload: `npm run dev`.

## How it works

```
Browser ──HTTP──▶ Next.js server (Node.js) ──UDP 38899 / JSON──▶ WiZ bulb
```

WiZ bulbs listen on UDP port 38899 and speak a small JSON protocol (`getPilot`, `setPilot`, `getSystemConfig`). The server is deliberately "dumb": it only sends commands to the IP it's given and scans the network on request. Which bulb to use is decided and remembered by the browser.

1. **Discovery.** The server broadcasts `getSystemConfig` (to `255.255.255.255` and to each network interface's own broadcast address) and every WiZ bulb replies with its IP and MAC. If nobody answers, it sends the same request to every address of the subnet, in parallel.
2. **Selection.** The browser stores the chosen bulb's IP and MAC. On load it tries the saved IP and checks the MAC. If the bulb isn't there, it scans again and picks, in order: the bulb with the saved MAC, the only bulb found, or asks you to choose.
3. **Control.** Changes are applied to the UI immediately and sent in small batches while you drag a slider. The server validates and clamps every parameter before it reaches the bulb.

## HTTP API

The UI uses a small JSON API that you can also call yourself (from scripts, Home Assistant, etc.):

| Method & path | Description |
| --- | --- |
| `GET /api/discover` | Lists bulbs on the network: `{ "bulbs": [{ "ip", "mac", "moduleName" }], "via": "broadcast" \| "sweep" }`. Add `?force=sweep` or `?force=broadcast` to test one method. |
| `GET /api/pilot?ip=<ip>` | Current state of a bulb (`state`, `dimming`, `r`/`g`/`b`, `temp`, `sceneId`, `speed`, `rssi`…). |
| `POST /api/pilot?ip=<ip>` | Changes the state. JSON body with any of: `state`, `dimming` (10–100), `r`/`g`/`b` (0–255), `temp` (2200–6500), `sceneId`, `speed` (20–200). |

```bash
curl -X POST "http://localhost:3000/api/pilot?ip=192.168.1.50" \
  -H "Content-Type: application/json" \
  -d '{"state": true, "dimming": 60, "temp": 2700}'
```

<details>
<summary><strong>Scene IDs</strong></summary>

Verified on a real bulb, and against what the official app sends for each scene.

| Category | Scenes (`sceneId`) |
| --- | --- |
| White | Warm white (11), Daylight (12), Cool white (13), Dim-to-warm (40) |
| Functional | Night light (14), Cozy (6), True colors (17), Relax (16), Focus (15), TV time (18), Plant growth (19) |
| Progressive | Wake-up (9), Bedtime (10) |
| Dynamic | Ocean (1), Romance (2), Sunset (3), Party (4), Fireplace (5), Forest (7), Pastel colors (8), Spring (20), Summer (21), Fall (22), Deep dive (23), Jungle (24), Mojito (25), Club (26), Christmas (27), Halloween (28), Candlelight (29), Golden white (30), Pulse (31), Steampunk (32), Diwali (33), Light alarm (35), Snowy sky (36) |

"Warmest white" in the official app isn't a scene: it sets `temp: 2200`. Rhythm (1000) is driven by the official app and can't be set over UDP.

</details>

## Security

wiz-web has **no authentication**: anyone who can reach the server can control your lights. It's meant for a trusted home network.

- **Don't expose it to the internet** (port forwarding, public tunnels, etc.).
- The API only accepts **private IPv4 addresses** (`10.x`, `172.16–31.x`, `192.168.x`), so it can't be used to send UDP traffic outside your network.

## Project structure

```
src/
├── app/
│   ├── page.tsx              # UI: bulb selection, state, layout
│   ├── layout.tsx            # Root layout + inline theme/language script
│   ├── globals.css           # Theme tokens (light/dark) and slider styles
│   └── api/
│       ├── discover/route.ts # GET /api/discover
│       └── pilot/route.ts    # GET/POST /api/pilot
├── components/               # BulbHero, Slider, ColorPicker, SceneGrid…
└── lib/
    ├── wiz.ts                # UDP client: discovery, getPilot/setPilot (server only)
    ├── scenes.ts             # Scene catalog (IDs, names, preview colors)
    ├── i18n.ts               # English/Spanish dictionaries
    ├── prefs.ts              # Language + theme preferences
    └── ip.ts, pilot.ts, color.ts, types.ts
```

## Roadmap

- Custom scenes: your own color sequences at your own speed.
- Multiple bulbs and groups.
- Schedules.
- Installable app (PWA).

Issues and pull requests are welcome.

## License

[MIT](LICENSE)

---

WiZ and Philips are trademarks of Signify. This project is not affiliated with, endorsed by, or sponsored by Signify or WiZ.
