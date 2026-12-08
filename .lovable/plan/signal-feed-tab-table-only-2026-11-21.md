# Signal Feed tab (table only)

No other tab changes, no filters, no sorting, no row interactions, no new pages.

## Data typing (src/data/caseData.ts)
- Export these types:
  - `Family = "Political" | "Societal" | "In-Country" | "Out-of-Country"`
  - `Confidence = "High" | "Medium" | "Estimate"`
  - `interface Signal { date, title, family: Family, channel, node, kpi_impacted, direction, source_publisher, source_url, confidence: Confidence }`. All fields except `family` and `confidence` are typed as string.
- Type `signals` as `Signal[]`. The JSON stays untouched: same key names and values, "MOCK" included.

## Colour tokens (src/styles.css)
- Add `--family-political`, `--family-societal`, `--family-incountry` and `--family-outcountry`, plus `--confidence-high`, `--confidence-medium` and `--confidence-estimate`.
- Register each one in `@theme inline` as `--color-<name>`.
- Your message said "[hex values from the decision log]" but didn't include the actual hex codes. Until you send them, I'll use four clearly distinct interim colours, each defined in one place, so swapping in the real values is a one-line change per token.

## SignalFeed component (src/components/SignalFeed.tsx)
- Uses the existing shadcn Table, with one row per signal. Columns in order: Date, Title, Family, Channel, KPI impacted, Direction, Confidence, Source.
- Cells:
  - **Date:** shown exactly as stored (YYYY-MM-DD).
  - **Family:** a text label in that family's colour token, using a static family-to-class map.
  - **Confidence:** the existing shadcn Badge.
    - High: solid fill with `bg-confidence-high`.
    - Medium: outline variant with a `border-confidence-medium` border.
    - Estimate: outline with a dashed border and muted text.
  - **Source:** an "Open" link to `source_url` with `target="_blank"` and `rel="noopener noreferrer"`. It calls `onClick={e => e.stopPropagation()}`.
- Every other value is shown verbatim from the JSON.
- Rendered inside the existing Signal Feed `TabsContent` in `src/routes/index.tsx`, replacing its placeholder. Nothing else in that file changes.
