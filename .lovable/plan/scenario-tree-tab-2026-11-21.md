# Scenario Tree tab

Replace the Scenario Tree placeholder with three cards, one per scenario from the JSON, in file order:
Quota tightening; Quota stability, Indonesian recovery; Escalation.

Each card:
- Same shadcn Card, padding and heading rhythm as the KPI cards; no status light, no status colour.
- Scenario name as the card title.
- Three labelled rows with JSON values exactly as they are (currently "MOCK"):
  - Condition: <condition>
  - Observable trigger: <trigger>
  - Recommended action: <action>

Layout: three cards side by side on wide screens, one column on narrow ones.

Constraints: no node graph, branches or connector lines; no probability or likelihood numbers; the other three tabs stay as they are; no data beyond the JSON.

## Technical
- caseData.ts: add a typed `Scenario` interface (name, condition, trigger, action) and type `scenarios` with it.
- New src/components/ScenarioTree.tsx; swap it in for the placeholder in src/routes/index.tsx.

## Acceptance
Three cards in file order, each with three labelled rows reading MOCK, no drawn branches, no probability numbers, other tabs unchanged.
