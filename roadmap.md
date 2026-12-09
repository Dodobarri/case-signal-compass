# Roadmap

## V1 prototype (current, static baseline)

- [x] Five small fixes (Backtest sentence, tab hash, titles, mobile tabs, KPI status labels)
- [x] Structured Scenario model shared with KPI triggers
- [x] Scenario Tree escalation ladder redesign
- [x] Scenario detail card (triggers, evidence, chain change, actions, decide-by)
- [x] Backtest tab implemented: zoomable d3 price chart with signal row and overview brush,
      scrubbing cursor, range slider, keyboard controls, breaking-point badges, Prev/Play/Next tour,
      trigger fire lines, lead-time summary table, URL view state (?tab=&from=&to=&bp=),
      signal filters, legend, data-honesty callout on the interpolated price series
- [x] Header actions: Ontology & Method slide-over, Guided Demo (#demo)
- [x] Cloudflare Workers deployment (@cloudflare/vite-plugin + cloudflare.config.ts + wrangler.jsonc)
- [ ] (optional) Scenario Tree 'Show logic' decision-tree view, #scenarios-logic

## V2 live-ingestion enhancements (not in V1)

- [ ] Replace the frozen `caseData.json` with a live ingestion pipeline:
      deterministic entity/keyword rules over allowlisted sources, then classical NLP/NER and
      semantic embeddings, then schema-constrained extraction, always anchored to `source_url`
- [ ] Licensed weekly cobalt price series to replace the 5-point interpolated `priceSeries`
- [ ] Trigger `currentValue` / `decideBy` populated from live KPI feeds instead of "Not set"
- [ ] More case files behind the case selector (lithium, rare earths, nickel)
