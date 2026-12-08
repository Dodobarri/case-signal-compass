import type { Signal } from "@/data/caseData";

export function filterMapSignals(list: Signal[], direction: string, confidence: string) {
  return list.filter(
    (signal) =>
      (direction === "all" || signal.direction === direction) &&
      (confidence === "all" || signal.confidence === confidence),
  );
}

export function splitKpiValue(value: string) {
  const index = value.search(/[;.]/);
  return index < 0
    ? { headline: value, remainder: "" }
    : { headline: value.slice(0, index).trim(), remainder: value.slice(index + 1).trim() };
}

export function stageSignals(list: Signal[], stage: string) {
  return list.filter((signal) => signal.node.toLowerCase() === stage.toLowerCase());
}

export function stageSummary(list: Signal[], stage: string) {
  const matches = stageSignals(list, stage);
  return {
    count: matches.length,
    tone: matches.some((signal) => signal.direction.toLowerCase() === "risk-up") ? "red" : "green",
  } as const;
}
