import type { Family, Signal } from "@/data/caseData";

export function filterSignals(list: Signal[], selected: Family[]): Signal[] {
  if (selected.length === 0) return list;
  return list.filter((s) => selected.includes(s.family));
}

export function sortSignalsByDateDesc(list: Signal[]): Signal[] {
  return [...list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function filterByKpi(list: Signal[], kpi: string | null): Signal[] {
  if (!kpi) return list;
  return list.filter((s) => s.kpi_impacted === kpi);
}

export function filterFeedSignals(
  list: Signal[],
  families: Family[],
  kpi: string | null,
  direction: string,
  confidence: string,
): Signal[] {
  return filterByKpi(filterSignals(list, families), kpi).filter(
    (signal) =>
      (direction === "all" || signal.direction === direction) &&
      (confidence === "all" || signal.confidence === confidence),
  );
}
