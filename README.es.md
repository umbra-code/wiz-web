# wiz-web

[English](README.md) · **Español**

Controla tus ampolletas inteligentes Philips WiZ desde cualquier navegador de tu red local: sin nube, sin cuenta y sin app. Un pequeño servidor Next.js habla directo con las ampolletas por UDP en tu LAN, y la interfaz funciona en escritorio y en el teléfono.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.es.png">
  <img alt="wiz-web en escritorio" src="docs/screenshots/desktop-light.es.png">
</picture>

<p align="center">
  <img alt="wiz-web en el teléfono, tema oscuro" src="docs/screenshots/mobile-dark.es.png" width="260">
  &nbsp;
  <img alt="wiz-web en el teléfono, tema claro" src="docs/screenshots/mobile-light.es.png" width="260">
</p>

## Características

- **100% local.** Los comandos van directo de tu servidor a la ampolleta por UDP. Nada sale de tu red.
- **Descubrimiento automático.** Encuentra las ampolletas por broadcast y, si el router lo bloquea, barre la subred.
- **Recuerda tu ampolleta por su MAC**, así que la sigue encontrando aunque el DHCP le cambie la IP, y se cambia sola a una ampolleta de reemplazo.
- **Control completo:** encendido, brillo, color RGB (tono + saturación), temperatura de blanco (2200–6500 K) y las escenas de fábrica agrupadas como en la app oficial, con control de velocidad en las dinámicas.
- **Responsiva:** dos columnas con todos los modos a la vista en escritorio, una columna con pestañas en el teléfono.
- **Inglés y español**, según el idioma del navegador. **Tema claro, oscuro o del sistema.**
- **Resistente en Wi-Fi:** los paquetes UDP perdidos se reenvían, así una ampolleta "dormida" no aparece como desconectada.

## Requisitos

- **Node.js 20.9 o superior.**
- **Una ampolleta WiZ ya conectada a tu Wi-Fi.** El primer emparejamiento hay que hacerlo con la app oficial de WiZ; después wiz-web no la necesita.
- **wiz-web debe correr en un equipo de la misma red que las ampolletas** (un PC, una Raspberry Pi, un servidor casero…). Los navegadores no pueden enviar UDP, por eso se necesita un servidor; los demás dispositivos (como tu teléfono) solo abren su página web.

Probado con una Philips WiZ RGB E27 (módulo `ESP25_SHRGB_01`, firmware 1.38.0). Las demás ampolletas WiZ usan el mismo protocolo; las que son solo de blancos (tunable white) solo soportan las escenas de blanco.

## Cómo empezar

Clona el repositorio y luego:

```bash
npm install
npm run build
npm start
```

Abre <http://localhost:3000>. Para usarla desde el teléfono, abre `http://<IP-de-tu-computador>:3000` en la misma red Wi-Fi.

- Para usar otro puerto: `npm start -- -p 8080`.
- En Windows, la primera vez puede aparecer un aviso del firewall: permite Node.js en redes **privadas** para que otros dispositivos puedan conectarse.
- Para desarrollo con recarga en caliente: `npm run dev`.

## Cómo funciona

```
Navegador ──HTTP──▶ Servidor Next.js (Node.js) ──UDP 38899 / JSON──▶ Ampolleta WiZ
```

Las ampolletas WiZ escuchan en el puerto UDP 38899 y hablan un pequeño protocolo JSON (`getPilot`, `setPilot`, `getSystemConfig`). El servidor es "tonto" a propósito: solo envía comandos a la IP que le indican y escanea la red cuando se lo piden. Qué ampolleta usar lo decide y lo recuerda el navegador.

1. **Descubrimiento.** El servidor envía `getSystemConfig` por broadcast (a `255.255.255.255` y a la dirección de broadcast de cada interfaz de red) y cada ampolleta WiZ responde con su IP y MAC. Si nadie responde, envía la misma consulta a cada dirección de la subred, en paralelo.
2. **Selección.** El navegador guarda la IP y la MAC de la ampolleta elegida. Al abrir, prueba la IP guardada y verifica la MAC. Si la ampolleta no está ahí, vuelve a escanear y elige, en orden: la de la MAC guardada, la única encontrada, o te pide elegir.
3. **Control.** Los cambios se reflejan al instante en la interfaz y se envían agrupados mientras arrastras un slider. El servidor valida y ajusta cada parámetro antes de que llegue a la ampolleta.

## API HTTP

La interfaz usa una pequeña API JSON que también puedes llamar tú mismo (desde scripts, Home Assistant, etc.):

| Método y ruta | Descripción |
| --- | --- |
| `GET /api/discover` | Lista las ampolletas de la red: `{ "bulbs": [{ "ip", "mac", "moduleName" }], "via": "broadcast" \| "sweep" }`. Agrega `?force=sweep` o `?force=broadcast` para probar un solo método. |
| `GET /api/pilot?ip=<ip>` | Estado actual de una ampolleta (`state`, `dimming`, `r`/`g`/`b`, `temp`, `sceneId`, `speed`, `rssi`…). |
| `POST /api/pilot?ip=<ip>` | Cambia el estado. Cuerpo JSON con cualquiera de: `state`, `dimming` (10–100), `r`/`g`/`b` (0–255), `temp` (2200–6500), `sceneId`, `speed` (20–200). |

```bash
curl -X POST "http://localhost:3000/api/pilot?ip=192.168.1.50" \
  -H "Content-Type: application/json" \
  -d '{"state": true, "dimming": 60, "temp": 2700}'
```

<details>
<summary><strong>IDs de escenas</strong></summary>

Verificados en una ampolleta real y contra lo que envía la app oficial en cada escena.

| Categoría | Escenas (`sceneId`) |
| --- | --- |
| Blanco | Blanco cálido (11), Luz de día (12), Blanco frío (13), Dim-to-warm (40) |
| Funcional | Luz nocturna (14), Acogedor (6), Colores reales (17), Relax (16), Concentración (15), Hora de la tele (18), Crecimiento de planta (19) |
| Progresivo | Despertar (9), Hora de acostarse (10) |
| Dinámica | Océano (1), Romance (2), Atardecer (3), Fiesta (4), Chimenea (5), Bosque (7), Colores pastel (8), Primavera (20), Verano (21), Otoño (22), Inmersión profunda (23), Jungla (24), Mojito (25), Club (26), Navidad (27), Halloween (28), Luz de vela (29), Blanco dorado (30), Pulso (31), Steampunk (32), Diwali (33), Alarma de luz (35), Cielo nevado (36) |

"Más cálido" en la app oficial no es una escena: envía `temp: 2200`. Ritmo (1000) lo maneja la app oficial y no se puede activar por UDP.

</details>

## Seguridad

wiz-web **no tiene autenticación**: cualquiera que pueda llegar al servidor puede controlar tus luces. Está pensada para una red doméstica de confianza.

- **No la expongas a internet** (redirección de puertos, túneles públicos, etc.).
- La API solo acepta **direcciones IPv4 privadas** (`10.x`, `172.16–31.x`, `192.168.x`), así que no se puede usar para enviar tráfico UDP fuera de tu red.

## Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx              # Interfaz: selección de ampolleta, estado, layout
│   ├── layout.tsx            # Layout raíz + script de tema/idioma en línea
│   ├── globals.css           # Tokens de tema (claro/oscuro) y estilos de sliders
│   └── api/
│       ├── discover/route.ts # GET /api/discover
│       └── pilot/route.ts    # GET/POST /api/pilot
├── components/               # BulbHero, Slider, ColorPicker, SceneGrid…
└── lib/
    ├── wiz.ts                # Cliente UDP: descubrimiento, getPilot/setPilot (solo servidor)
    ├── scenes.ts             # Catálogo de escenas (IDs, nombres, colores de muestra)
    ├── i18n.ts               # Diccionarios inglés/español
    ├── prefs.ts              # Preferencias de idioma y tema
    └── ip.ts, pilot.ts, color.ts, types.ts
```

## Próximamente

- Escenas propias: tus propias secuencias de colores a la velocidad que quieras.
- Varias ampolletas y grupos.
- Programación horaria.
- App instalable (PWA).

Los issues y pull requests son bienvenidos.

## Licencia

[MIT](LICENSE)

---

WiZ y Philips son marcas registradas de Signify. Este proyecto no está afiliado, respaldado ni patrocinado por Signify ni WiZ.
