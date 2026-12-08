import raw from "./caseData.json";

export type KpiStatus = "green" | "yellow" | "red";
export type Kpi = { name: string; value: string; status: KpiStatus; trigger: string };

export type Family = "Political" | "Societal" | "In-Country" | "Out-of-Country";
export type Confidence = "High" | "Medium" | "Estimate";

export interface Signal {
  date: string;
  title: string;
  family: Family;
  channel: string;
  node: string;
  kpi_impacted: string;
  direction: string;
  source_publisher: string;
  source_url: string;
  confidence: Confidence;
}

export const kpis = raw.kpis as Kpi[];
export const signals: Signal[] = raw.signals as Signal[];
export interface Scenario {
  name: string;
  condition: string;
  trigger: string;
  action: string;
}

export const scenarios: Scenario[] = raw.scenarios as Scenario[];
export interface PricePoint {
  month: string;
  index: number;
}

export const prices: PricePoint[] = raw.prices as PricePoint[];

export interface ChainNode {
  stage: string;
  key: string;
  label: string;
}

export interface ChainMapRow {
  pool: string;
  country: string;
  resource: string;
  nodes: ChainNode[];
}

export const chainMap: ChainMapRow[] = raw.chain_map as ChainMapRow[];
