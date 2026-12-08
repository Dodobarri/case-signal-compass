# Backtest tab

Replace the Backtest placeholder with a simple event timeline. Other tabs stay as they are.

## What it shows
- Horizontal timeline from Jan 2025 to Jan 2026, with month labels along the bottom axis only (no grid lines, no y-axis numbers, no animation, no tooltips).
- A plain line for the price index through the 12 points in the file. The file has no December 2025 point, so the line goes straight from Nov 2025 to Jan 2026. No value is filled in for December.
- Event markers: a vertical tick and dot for each signal dated between 1 Jan 2025 and 31 Jan 2026, with the signal title beside it. Only "MOCK signal A" (15 Jan 2026) falls in that window. Signals B (Mar 2026) and C (Jun 2026) fall outside it and are not shown.
- Caption under the chart: "Stylized price line, based on Cobalt Institute figures".
- One callout line: "The platform would have flagged this at T-x". The "T-x" stays as written.

## Technical
- caseData.ts: add a typed `PricePoint` interface (month, index) and type `prices` with it.
- New src/components/Backtest.tsx drawn as a hand-built responsive SVG (viewBox, stroke uses theme tokens). Dates become x positions on a real time scale, and the index becomes y. No chart library, which keeps it plain.
- Swap it in for the placeholder in src/routes/index.tsx and remove the now-unused Placeholder helper.
- Long titles near the right edge are anchored to the left of the marker so they stay visible on narrow screens.
