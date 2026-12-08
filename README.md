# Case Signal Compass

Early-warning intelligence dashboard for critical mineral supply chains. A static,
source-linked case file for the cobalt value chain under the DRC ARECOMS quota regime:
92 signals (data as of 29 January 2026), six KPIs, a four-stage scenario ladder, and a
backtest of price action against breaking points.

The dashboard is the default at `/` (tabs via hash: `#overview`, `#signals`,
`#scenarios`, `#backtest`). A scripted product demo is available at `/#demo`.

## Stack

- TanStack Start (file-based routing, SSR) + React 19 + TypeScript
- Tailwind CSS v4, shadcn-style UI components (Radix primitives)
- Leaflet/react-leaflet maps, d3 for the backtest chart
- Vitest + Testing Library for tests

## Development

Requires Node.js 24+ and npm (bun also works, `bun.lock` is committed).

```sh
npm install
npm run dev        # vite dev server
npm test           # vitest run
npm run lint       # eslint
npx tsc --noEmit   # typecheck
npm run build      # production build (nitro, node-server preset) into .output
npm run preview    # serve the production build
```

## Configuration

- `VITE_CARTO_KEY` (optional): CARTO basemap API key appended to the map tile URL.
  The public CARTO basemaps work without a key at low volume.

## Data

All content is static and frozen in `src/data/caseData.json` (signals, KPIs, scenarios,
prices, chain map) and `src/data/geoMap.json`. There is no backend, database, or login.
The backtest price series is a handful of quoted points with linear interpolation in
between; replace it with a licensed weekly series before relying on the estimates.
