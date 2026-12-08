import { kpis } from "./caseData";

export type Stage = "stability" | "baseline" | "tightening" | "escalation";
export type Operator = "<" | "<=" | ">" | ">=" | "=";
export type ScenarioStatus = "dormant" | "approaching" | "fired";

export interface Trigger {
  id: string;
  label: string;
  kpi: string;
  metric: string;
  operator: Operator | null;
  threshold: number | null;
  unit: string | null;
  window: string | null;
  currentValue: number | null;
  lastUpdated: string | null;
}

export interface ChainShare {
  node: string;
  share: number | null;
}

export interface Action {
  label: string;
  kind: "no-regret" | "switch";
  leadTimeWeeks: number | null;
  owner: string | null;
  reversible: "yes" | "partly" | "no" | null;
}

export interface ScenarioModel {
  id: string;
  name: string;
  stage: Stage;
  stageOrder: number;
  posture: string;
  condition: string;
  triggers: Trigger[];
  status: ScenarioStatus;
  statusSince: string | null;
  signalFilter: { kpi: string } | null;
  chainFrom: ChainShare[];
  chainTo: ChainShare[];
  actions: Action[];
  decideBy: string | null;
}

/** Single source for every KPI trigger sentence: the KPI cards and scenario triggers both read it. */
export function kpiTriggerText(kpi: string): string {
  const found = kpis.find((k) => k.name === kpi);
  if (!found) throw new Error(`Unknown KPI: ${kpi}`);
  return found.trigger;
}

type TriggerSpec = Omit<Trigger, "label" | "currentValue" | "lastUpdated">;
const trigger = (t: TriggerSpec): Trigger => ({
  ...t,
  label: kpiTriggerText(t.kpi),
  currentValue: null,
  lastUpdated: null,
});
const action = (label: string, kind: Action["kind"]): Action => ({
  label,
  kind,
  leadTimeWeeks: null,
  owner: null,
  reversible: null,
});
const pools = (...nodes: string[]): ChainShare[] => nodes.map((node) => ({ node, share: null }));

export const SIGNALS_AS_OF = "29 January 2026";

export const scenarioModels: ScenarioModel[] = [
  {
    id: "stability",
    name: "Quota stability, Indonesian recovery",
    stage: "stability",
    stageOrder: 1,
    posture: "Rebuild spot buying",
    condition:
      "The quota system runs predictably while Indonesian MHP supply keeps growing and hydroxide payables ease from about 100% toward historical levels",
    triggers: [
      trigger({
        id: "payable-share",
        kpi: "Price Transmission Lag",
        metric: "Hydroxide payable share of metal price",
        operator: "<",
        threshold: 80,
        unit: "%",
        window: "full quarter",
      }),
    ],
    status: "dormant",
    statusSince: null,
    signalFilter: { kpi: "Price Transmission Lag" },
    chainFrom: pools("DRC hydroxide"),
    chainTo: pools("Indonesian MHP"),
    actions: [
      action("Rebuild spot purchases", "switch"),
      action("Shift part of long-term contracts to Indonesian feedstock", "switch"),
      action("Postpone marginal inventory purchases to capture lower payables", "no-regret"),
    ],
    decideBy: null,
  },
  {
    id: "baseline",
    name: "Baseline",
    stage: "baseline",
    stageOrder: 2,
    posture: "Monitor",
    condition: "The quota regime runs as announced, with no trigger fired",
    triggers: [],
    status: "dormant",
    statusSince: null,
    signalFilter: null,
    chainFrom: [],
    chainTo: [],
    actions: [],
    decideBy: null,
  },
  {
    id: "tightening",
    name: "Quota tightening",
    stage: "tightening",
    stageOrder: 3,
    posture: "Prepare to switch",
    condition:
      "The DRC keeps the ARECOMS quota regime (96,600 t/yr) and tightens enforcement: revocation warnings, shorter payment windows and quota backlogs persist into 2026",
    triggers: [
      trigger({
        id: "quarterly-allocation",
        kpi: "Quota Compliance Risk",
        metric: "Quarterly quota allocation",
        operator: "<",
        threshold: 24150,
        unit: "t",
        window: "quarter",
      }),
      trigger({
        id: "mhp-stall",
        kpi: "Alternative Supply Readiness",
        metric: "Consecutive quarters of stalled Indonesian MHP output",
        operator: ">=",
        threshold: 2,
        unit: "quarters",
        window: "2 consecutive quarters",
      }),
    ],
    status: "dormant",
    statusSince: null,
    signalFilter: { kpi: "Quota Compliance Risk" },
    chainFrom: pools("DRC hydroxide"),
    chainTo: pools("DRC hydroxide", "Indonesian MHP", "Recycled units"),
    actions: [
      action("Lock quota-backed volumes contractually", "no-regret"),
      action("Pre-qualify Indonesian MHP and recycled cobalt suppliers", "no-regret"),
      action("Hold a 3-month inventory buffer", "no-regret"),
      action("Renegotiate payables quarterly", "no-regret"),
    ],
    decideBy: null,
  },
  {
    id: "escalation",
    name: "Escalation",
    stage: "escalation",
    stageOrder: 4,
    posture: "Switch now",
    condition:
      "A new export suspension, a protracted blockade on the Kasumbalesa-Kolwezi axis or renewed large-scale Lualaba unrest stops export logistics for weeks",
    triggers: [
      trigger({
        id: "corridor-blockade",
        kpi: "Corridor Exposure Index",
        metric: "Corridor blockade duration",
        operator: ">",
        threshold: 7,
        unit: "days",
        window: "7 days",
      }),
      trigger({
        id: "export-suspension",
        kpi: "Quota Compliance Risk",
        metric: "New DRC export suspension",
        operator: null,
        threshold: null,
        unit: null,
        window: null,
      }),
    ],
    status: "dormant",
    statusSince: null,
    signalFilter: { kpi: "Corridor Exposure Index" },
    chainFrom: pools("DRC hydroxide via Kasumbalesa"),
    chainTo: pools("Pre-qualified alternative suppliers", "DRC hydroxide via Lobito rail"),
    actions: [
      action("Activate pre-qualified alternative suppliers", "switch"),
      action("Reroute volumes via the Lobito rail corridor", "switch"),
      action("Draw strategic inventory", "switch"),
      action("Escalate to government-level quota renegotiation", "switch"),
    ],
    decideBy: null,
  },
];

export const ladder = [...scenarioModels].sort((a, b) => a.stageOrder - b.stageOrder);

/** Highest fired stage, otherwise Baseline. */
export function currentStage(list: ScenarioModel[] = ladder): ScenarioModel {
  const fired = list
    .filter((s) => s.status === "fired")
    .sort((a, b) => b.stageOrder - a.stageOrder)[0];
  return fired ?? list.find((s) => s.stage === "baseline")!;
}

/** Next stage up from the current one (or the current one at the top). */
export function defaultSelectedStage(list: ScenarioModel[] = ladder): ScenarioModel {
  const cur = currentStage(list);
  return list.find((s) => s.stageOrder === cur.stageOrder + 1) ?? cur;
}
