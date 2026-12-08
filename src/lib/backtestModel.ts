import type { Signal } from "@/data/caseData";
import {
  breakingPoints,
  backtestTriggers,
  priceSeries,
  regimes,
  signalById,
  type BreakingPoint,
} from "@/data/backtest";
import type { Stage } from "@/data/scenarios";

export const DAY = 86_400_000;
export const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const daysBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY);

export type PriceReading =
  { value: number; kind: "quoted" | "est" } | { value: null; kind: "outside" };

export function priceAt(ms: number): PriceReading {
  const pts = priceSeries.map((p) => ({ t: toMs(p.date), v: p.value }));
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    if (Math.abs(ms - p.t) < DAY / 2) return { value: p.v, kind: "quoted" };
    const n = pts[i + 1];
    if (n && ms > p.t && ms < n.t)
      return { value: Math.round(p.v + ((ms - p.t) / (n.t - p.t)) * (n.v - p.v)), kind: "est" };
  }
  return { value: null, kind: "outside" };
}

export function regimeAt(ms: number): string | null {
  return regimes.find((r) => ms >= toMs(r.from) && ms < toMs(r.to))?.label ?? null;
}

export type SignalFilter = "all" | "high" | "riskup";
export function filterBacktestSignals(list: Signal[], f: SignalFilter): Signal[] {
  if (f === "high") return list.filter((s) => s.confidence === "High");
  if (f === "riskup") return list.filter((s) => s.direction === "Risk-up");
  return list;
}

export function signalsNear(list: Signal[], ms: number, days = 3): Signal[] {
  return list
    .filter((s) => Math.abs(toMs(s.date) - ms) <= days * DAY)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Signals in [date - days, date). */
export function windowBefore(list: Signal[], date: string, days: number): Signal[] {
  const end = toMs(date);
  return list.filter((s) => {
    const t = toMs(s.date);
    return t < end && t >= end - days * DAY;
  });
}

export function priceChangePct(date: string, days = 90): number | null {
  const a = priceAt(toMs(date)).value;
  const b = priceAt(toMs(date) + days * DAY).value;
  if (a === null || b === null) return null;
  return Math.round(((b - a) / a) * 1000) / 10;
}

export function breakingPointStats(bp: BreakingPoint, list: Signal[]) {
  const w = windowBefore(list, bp.date, 30).filter((s) => s.direction === "Risk-up");
  const high = w.filter((s) => s.confidence === "High");
  return {
    signal: signalById(bp.signalId),
    riskUp: w.length,
    highRiskUp: high.length,
    price: priceAt(toMs(bp.date)).value,
    change90: priceChangePct(bp.date),
    warnings: [...high].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
  };
}

/** Last breaking point on or before the cursor. */
export function lastBreakingPointBefore(ms: number): BreakingPoint | null {
  return [...breakingPoints].reverse().find((b) => toMs(b.date) <= ms) ?? null;
}

/**
 * First date each stage's triggers would have fired: the earliest Risk-up signal on any of the
 * stage's trigger KPIs (signals carry no numeric values, so thresholds cannot be tested yet).
 */
export function triggerFireDates(list: Signal[]): { stage: Stage; date: string; kpi: string }[] {
  const byStage = new Map<Stage, { date: string; kpi: string }>();
  for (const { stage, trigger } of backtestTriggers) {
    const first = list
      .filter((s) => s.kpi_impacted === trigger.kpi && s.direction === "Risk-up")
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    if (!first) continue;
    const cur = byStage.get(stage);
    if (!cur || first.date < cur.date) byStage.set(stage, { date: first.date, kpi: trigger.kpi });
  }
  return [...byStage]
    .map(([stage, v]) => ({ stage, ...v }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface LeadRow {
  id: string;
  kind: "breaking" | "trigger";
  label: string;
  date: string;
  kpi: string;
  firstWarning: Signal | null;
  leadDays: number | null;
  change90: number | null;
}

export function leadTime(
  list: Signal[],
  date: string,
  kpi: string,
): { firstWarning: Signal | null; leadDays: number | null } {
  const w = windowBefore(list, date, 60)
    .filter((s) => s.direction === "Risk-up")
    .sort((a, b) => a.date.localeCompare(b.date));
  const firstWarning = w[0] ?? null;
  const firstHigh = w.find((s) => s.kpi_impacted === kpi && s.confidence === "High");
  return { firstWarning, leadDays: firstHigh ? daysBetween(firstHigh.date, date) : null };
}

export const stageLabel = (s: Stage) => s[0]!.toUpperCase() + s.slice(1);

export function leadRows(list: Signal[]): LeadRow[] {
  const bps: LeadRow[] = breakingPoints.map((bp, i) => {
    const kpi = signalById(bp.signalId)?.kpi_impacted ?? "";
    return {
      id: bp.id,
      kind: "breaking",
      label: `${i + 1}. ${bp.shortLabel}`,
      date: bp.date,
      kpi,
      ...leadTime(list, bp.date, kpi),
      change90: priceChangePct(bp.date),
    };
  });
  const trs: LeadRow[] = triggerFireDates(list).map((t) => ({
    id: `trigger-${t.stage}`,
    kind: "trigger",
    label: `${stageLabel(t.stage)} trigger`,
    date: t.date,
    kpi: t.kpi,
    ...leadTime(list, t.date, t.kpi),
    change90: priceChangePct(t.date),
  }));
  return [...bps, ...trs].sort((a, b) => a.date.localeCompare(b.date));
}

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : Math.round((s[m - 1]! + s[m]!) / 2);
}

export function leadSummary(rows: LeadRow[]): string {
  const bp = rows.filter((r) => r.kind === "breaking");
  const hits = bp.map((r) => r.leadDays).filter((d): d is number => d !== null);
  if (hits.length === 0)
    return `In none of the ${bp.length} breaking points did the platform have a high-confidence warning.`;
  return `In ${hits.length} of ${bp.length} breaking points the platform had a high-confidence warning, a median of ${median(hits)} days ahead.`;
}

/** Parse ?from=&to=&bp= (bp is 1-based). */
export function parseView(search: string): {
  from: string | null;
  to: string | null;
  bp: number | null;
} {
  const q = new URLSearchParams(search);
  const ok = (v: string | null) =>
    v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(toMs(v)) ? v : null;
  const bpRaw = Number(q.get("bp"));
  const from = ok(q.get("from"));
  const to = ok(q.get("to"));
  return {
    from: from && to && from < to ? from : null,
    to: from && to && from < to ? to : null,
    bp: Number.isInteger(bpRaw) && bpRaw >= 1 && bpRaw <= breakingPoints.length ? bpRaw : null,
  };
}

export function viewSearch(from: string, to: string, bp: number | null): string {
  const q = new URLSearchParams({ tab: "backtest", from, to });
  if (bp !== null) q.set("bp", String(bp));
  return `?${q.toString()}`;
}
