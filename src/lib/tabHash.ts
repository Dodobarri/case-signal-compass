export const TABS = [
  { value: "overview", label: "Case Overview" },
  { value: "signals", label: "Signal Feed" },
  { value: "scenarios", label: "Scenario Tree" },
  { value: "backtest", label: "Backtest" },
] as const;

export type TabValue = (typeof TABS)[number]["value"];

/** Hash that opens the scripted presentation instead of the dashboard. */
export const DEMO_HASH = "#demo";

/** Tab for a URL hash; #dashboard opens the overview tab. */
export function tabFromHash(hash: string): TabValue | null {
  if (hash === "#dashboard") return "overview";
  if (hash === "#scenarios-logic") return "scenarios";
  return TABS.find((t) => `#${t.value}` === hash)?.value ?? null;
}

/** True when the hash should show the dashboard instead of the presentation. */
export function isDashboardHash(hash: string): boolean {
  return tabFromHash(hash) !== null;
}

export function tabTitle(tab: TabValue): string {
  const label = TABS.find((t) => t.value === tab)?.label ?? "Case Overview";
  return `${label} · Cobalt · Corridor`;
}

export const STATUS_LABEL = { green: "Normal", yellow: "Elevated", red: "Critical" } as const;

/** Tab from the hash, else from ?tab= (used by shared Backtest links). */
export function tabFromLocation(hash: string, search: string): TabValue | null {
  return tabFromHash(hash) ?? tabFromHash(`#${new URLSearchParams(search).get("tab") ?? ""}`);
}

export function isDashboardLocation(hash: string, search: string): boolean {
  return tabFromLocation(hash, search) !== null;
}

/** True when the hash should show the scripted presentation instead of the dashboard. */
export function isDemoLocation(hash: string): boolean {
  return hash === DEMO_HASH;
}
