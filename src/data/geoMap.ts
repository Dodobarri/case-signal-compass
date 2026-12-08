import raw from "./geoMap.json";
import { signals, type Signal } from "./caseData";
import { stageSignals } from "@/lib/overviewPresentation";

export interface GeoNode {
  id: string;
  label: string;
  stage: string;
  key: string;
  pools: string[];
  lat: number;
  lon: number;
}
export interface GeoLeg {
  from: string;
  to: string;
  mode: "land" | "sea";
}
export interface GeoRoute {
  pool: string;
  legs: GeoLeg[];
}
export const geoMap = raw as { nodes: GeoNode[]; routes: GeoRoute[] };

export const POOL_COLOURS: Record<string, string> = {
  "DRC hydroxide": "#2563eb",
  "Indonesian MHP": "#0d9488",
  "Recycled units": "#9333ea",
};
export const MULTI_POOL_COLOUR = "#475569";

/** Match by stage only: the frozen corpus does not carry geographic keys. */
export function geoMatches(node: GeoNode, list: Signal[] = signals) {
  return stageSignals(list, node.stage);
}
