# Signal Feed: filters, detail panel, filter test

Table, badges and source links stay exactly as they are.

## 1. Family filter bar (above the table)
- Chips: All, Political (n), Societal (n), In-Country (n), Out-of-Country (n); counts from the full signals list.
- Each family chip uses its family colour token (text/border; filled tint when active).
- Multi-select toggle; none selected = all signals shown. "All" clears selection and looks active only when nothing is selected.
- Empty result: one muted line "No signals for the selected families." below the bar, filter bar stays.
- Plain `useState<Family[]>`, no URL params.

## 2. Row detail panel
- Clicking a row (cursor-pointer) opens the existing shadcn Sheet from the right; the "Open" link already stops propagation.
- Top: date, title, source_publisher, confidence badge (reuses existing ConfidenceBadge).
- Middle: transmission chain as vertical linked steps, one per line with a down arrow between: Family (in family colour), Channel, Node, KPI impacted, Direction. Each step shows a small label and the exact JSON value.
- Bottom: source "Open" link, new tab.
- Close via X, backdrop, Escape (built into Sheet).

## 3. Test
- Extract `filterSignals(signals, selected)` into `src/lib/filterSignals.ts`, used by SignalFeed.
- `src/lib/filterSignals.test.ts` (vitest): empty selection returns all; one family keeps only that family; two families keep only those two.

## Files
- src/components/SignalFeed.tsx (edit)
- src/lib/filterSignals.ts (new)
- src/lib/filterSignals.test.ts (new)
