# Static 4-tab case dashboard

## What gets built
- One page at `/` with exactly 4 tabs: **Case Overview**, **Signal Feed**, **Scenario Tree**, **Backtest**. English UI, no backend, database or login.
- **Case Overview**:
  - Case title. The uploaded file has no title, so it shows the placeholder `[Case title]` rather than an invented one.
  - 6 KPI cards from the file. Each card shows the name, the value (currently "MOCK") and a status light coloured green, yellow or red.
  - Status line: `Data as of [placeholder]`.
- **Signal Feed, Scenario Tree, Backtest**: simple placeholder panels saying "Coming soon". They show no data yet.

## Data
- The uploaded JSON is copied as-is into the project (signals, kpis, scenarios, prices). Nothing is added or invented. Only `kpis` is used for now; the rest waits for the later tabs.

## Design
- A calm, analytical look: off-white paper background, dark ink text and a monospace font for values. The status lights use three colour settings (green, amber, red) defined once in the styles.

## Technical details
- `src/data/caseData.ts` exports typed arrays taken straight from Synth_Data.json.
- `src/routes/index.tsx` uses the shadcn Tabs component, adding `src/components/ui/tabs.tsx` if it's missing. The page gets its own head() metadata, and the root placeholder metadata is replaced.
- Status colours are tokens (`--status-green/yellow/red`) in src/styles.css.
