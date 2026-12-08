# Signal Feed: date sort, counter, new-tab links

Only src/components/SignalFeed.tsx (plus its test file) changes. Columns, filter chips, badges and detail panel stay as they are.

## 1. Default sort, newest first
- Rows are sorted by `date` descending after filtering (ISO dates compared as strings, original array not mutated).
- Added as `sortSignalsByDateDesc` in `src/lib/filterSignals.ts`.

## 2. Counter above the table
- Muted line "X signals shown" between the filter bar and the table, X = number of filtered rows.
- Shows "0 signals shown" alongside the existing empty message.

## 3. Source links in a new tab
- Table and detail panel "Open" links already use `target="_blank" rel="noopener noreferrer"` with stopPropagation; the duplicated table link is switched to the shared `SourceLink` so both behave identically.

## Tests (src/lib/filterSignals.test.ts)
- Sort returns dates newest first.
- Count with no filters equals total; with two families combined equals the sum of those families.

## Acceptance
Rows in date order, counter correct with zero and combined filters, links open in a new tab, other tabs unchanged.
