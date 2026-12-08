import { describe, expect, it } from "vitest";
import {
  DEMO_HASH,
  isDashboardHash,
  isDemoLocation,
  STATUS_LABEL,
  tabFromHash,
  tabTitle,
} from "./tabHash";

describe("tab hash", () => {
  it("maps each tab hash to its tab", () => {
    expect(tabFromHash("#overview")).toBe("overview");
    expect(tabFromHash("#signals")).toBe("signals");
    expect(tabFromHash("#scenarios")).toBe("scenarios");
    expect(tabFromHash("#backtest")).toBe("backtest");
    expect(tabFromHash("#scenarios-logic")).toBe("scenarios");
  });
  it("opens the overview for #dashboard and ignores unknown hashes", () => {
    expect(tabFromHash("#dashboard")).toBe("overview");
    expect(tabFromHash("#Signals")).toBeNull();
    expect(isDashboardHash("")).toBe(false);
    expect(isDashboardHash("#analyst-window")).toBe(false);
    expect(isDashboardHash("#backtest")).toBe(true);
  });
  it("builds the per-tab page title", () => {
    expect(tabTitle("scenarios")).toBe("Scenario Tree · Cobalt · Corridor");
  });
  it("labels status colours", () => {
    expect(STATUS_LABEL).toEqual({ green: "Normal", yellow: "Elevated", red: "Critical" });
  });
  it("shows the presentation only for #demo", () => {
    expect(DEMO_HASH).toBe("#demo");
    expect(isDemoLocation("#demo")).toBe(true);
    expect(isDemoLocation("")).toBe(false);
    expect(isDemoLocation("#dashboard")).toBe(false);
    expect(isDemoLocation("#Demo")).toBe(false);
  });
});
