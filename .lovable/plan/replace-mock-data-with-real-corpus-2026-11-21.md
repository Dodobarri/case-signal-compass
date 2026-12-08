# Replace mock data with real corpus

- Replace `signals` (3 → 92), `kpis` (6), `scenarios` (3) and `prices` (12) in `src/data/caseData.json` with the contents of the uploaded corpus.json, copied as-is: same key names, values unchanged.
- Your file has no `chain_map` section, so the existing value-chain data stays as it is.
- No component, style, page or layout changes.

## Check after
- Verify every record keeps the expected keys and that family/confidence values match the allowed lists.
- Run the existing tests (some assert on the old 3 mock signals and may need their expected numbers updated to the real data).
- Open each tab in a browser to confirm it still renders.
