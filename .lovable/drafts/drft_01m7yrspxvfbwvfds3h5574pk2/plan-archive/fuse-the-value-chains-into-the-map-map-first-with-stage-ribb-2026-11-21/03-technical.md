## Technical details
- `GeoChainMap.tsx` becomes the fused section: state `selected` defaults to "DRC hydroxide"; renders the toggles, then a `relative` wrapper with the map and an `absolute top-2 inset-x-2 z-[1000]` ribbon (card bg, slight translucency) reusing `cellState` from `ChainMap.tsx` (moved into an export).
- Chip click sets `focusId` (geoMap node matching pool + stage); `GeoChainMapInner` opens that marker's popup via a marker ref map and `openPopup()`.
- Remove `<ChainMap />` from `src/routes/index.tsx`; keep `NodeChain` and KPI cards untouched. `ChainMap.tsx` kept only for its exported helper.
- Check in the browser: each pool button, chip click popup, no overlap of ribbon with zoom controls (move zoom control to bottom-right).
