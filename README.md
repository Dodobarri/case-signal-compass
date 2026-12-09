# Case Signal Compass

Early-warning intelligence for critical mineral supply chains. A neutral,
portfolio-ready case study: one frozen, source-linked case file for the cobalt value chain
under the DRC ARECOMS quota regime (96,600 t/year cap for 2026-2027). 92 signals frozen as of
29 January 2026, six KPIs, a four-stage scenario ladder, and a backtest of price action against
breaking points.

The dashboard is the default at `/` (tabs via hash: `#overview`, `#signals`, `#scenarios`,
`#backtest`). A scripted product demo is available at `/#demo`. The header's
**Ontology & Method** action opens a slide-over explaining the case scope, team, data model and
production ingestion ladder.

## Team

- **Edoardo Barca** — Team Lead; domain ontology, signal taxonomy, KPI trigger logic and escalation architecture.
- **Yury Koloskov** (Sciences Po) — Economic research and technical brainstorming.
- **Aruna Rajeev** (Sciences Po) — Visuals and communications.

## Stack

- TanStack Start (file-based routing, SSR) + React 19 + TypeScript, hosted on Cloudflare Workers
- Tailwind CSS v4, shadcn-style UI components (Radix primitives)
- Leaflet/react-leaflet maps, d3 for the backtest chart
- Vitest + Testing Library for tests

## Development

Requires Node.js 24+ and npm (bun also works, `bun.lock` is committed).

```sh
npm install
npm run dev        # vite dev server (SSR runs in workerd via @cloudflare/vite-plugin)
npm test           # vitest run
npm run lint       # eslint
npx tsc --noEmit   # typecheck
npm run build      # production build into .cloudflare/output (Workers build output spec)
npm run preview    # serve the production build locally in workerd
```

## Cloudflare deployment

Config lives in `cloudflare.config.ts` (read by `@cloudflare/vite-plugin` v2; `entrypoint` is
`src/server.ts`, the SSR error wrapper) and `wrangler.jsonc` (read by the wrangler CLI and
pointed at the build output).

```sh
npm run build      # emits the Worker bundle + assets to .cloudflare/output
npx wrangler deploy        # deploy to your Cloudflare account (requires wrangler login)
# or in one step:
npm run deploy
```

`vite preview` runs the built Worker locally in workerd, matching production behavior.

## Configuration

- `VITE_CARTO_KEY` (optional): CARTO basemap API key appended to the map tile URL.
  The public CARTO basemaps work without a key at low volume.

## Data honesty

All content is static and frozen in `src/data/caseData.json` (signals, KPIs, scenarios, prices,
chain map) and `src/data/geoMap.json`. There is no backend, database, or login. The backtest
price series is 5 quoted reference points with linear interpolation between quotes (marked
`est.`); replace `priceSeries` in `src/data/backtest.ts` with a licensed weekly series before any
quantitative reliance.
