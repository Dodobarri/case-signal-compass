import type { Signal } from "@/data/caseData";
import type { Action, ScenarioModel, Trigger } from "@/data/scenarios";

/** Evidence for a stage: risk-up supports an escalating stage, risk-down contradicts it (reversed for Stability). */
export function scenarioEvidence(
  s: ScenarioModel,
  signals: Signal[],
): { supporting: number; contradicting: number } {
  if (!s.signalFilter) return { supporting: 0, contradicting: 0 };
  const kpi = s.signalFilter.kpi;
  const matching = signals.filter((x) => x.kpi_impacted === kpi);
  const up = matching.filter((x) => x.direction === "Risk-up").length;
  const down = matching.filter((x) => x.direction === "Risk-down").length;
  return s.stage === "stability"
    ? { supporting: down, contradicting: up }
    : { supporting: up, contradicting: down };
}

export function triggerReadout(t: Trigger): string {
  if (t.currentValue === null) return "Not set";
  if (t.threshold === null) return String(t.currentValue);
  return `${t.currentValue} of ${t.threshold}${t.unit ? ` ${t.unit}` : ""}`;
}

export function triggerProgress(t: Trigger): number | null {
  if (t.currentValue === null || t.threshold === null || t.threshold === 0) return null;
  return Math.max(0, Math.min(1, t.currentValue / t.threshold));
}

export function sortActions(actions: Action[]): Action[] {
  return [...actions].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "no-regret" ? -1 : 1));
}

const DAY = 86_400_000;
/** decideBy, or an estimate (projected fire date − longest switch lead time) when every switch action has a lead time. */
export function decideBy(
  s: ScenarioModel,
  projectedFire: string | null,
): { date: string; estimated: boolean } | null {
  if (s.decideBy) return { date: s.decideBy, estimated: false };
  const sw = s.actions.filter((a) => a.kind === "switch");
  if (!projectedFire || sw.length === 0 || sw.some((a) => a.leadTimeWeeks === null)) return null;
  const longest = Math.max(...sw.map((a) => a.leadTimeWeeks ?? 0));
  return {
    date: new Date(Date.parse(projectedFire) - longest * 7 * DAY).toISOString().slice(0, 10),
    estimated: true,
  };
}
