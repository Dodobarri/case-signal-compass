import { describe, expect, it } from "vitest";
import { signals } from "@/data/caseData";
import { breakingPoints, signalById } from "@/data/backtest";
import { scenarioModels } from "@/data/scenarios";
import { backtestTriggers } from "@/data/backtest";
import {
  leadRows,
  leadSummary,
  leadTime,
  median,
  parseView,
  priceAt,
  regimeAt,
  toMs,
  viewSearch,
} from "./backtestModel";

describe("backtest data", () => {
  it("links every breaking point to a signal on the same date", () => {
    for (const bp of breakingPoints) expect(signalById(bp.signalId)?.date).toBe(bp.date);
  });
  it("reuses the scenario triggers", () => {
    expect(backtestTriggers.map((t) => t.trigger)).toEqual(
      scenarioModels.flatMap((s) => s.triggers),
    );
  });
});

describe("price and regime", () => {
  it("returns quoted points, interpolates between them and nothing outside", () => {
    expect(priceAt(toMs("2025-01-15"))).toEqual({ value: 24343, kind: "quoted" });
    expect(priceAt(toMs("2025-12-30")).kind).toBe("est");
    expect(priceAt(toMs("2025-01-02"))).toEqual({ value: null, kind: "outside" });
  });
  it("names the regime", () => {
    expect(regimeAt(toMs("2025-03-01"))).toBe("Export suspension");
    expect(regimeAt(toMs("2025-12-24"))).toBe("Quota exports");
  });
});

describe("lead time", () => {
  it("measures from the earliest high-confidence risk-up signal with the same KPI in the 60 days before", () => {
    const r = leadTime(signals, "2025-02-22", "Quota Compliance Risk");
    const early = signals
      .filter(
        (s) =>
          s.kpi_impacted === "Quota Compliance Risk" &&
          s.direction === "Risk-up" &&
          s.confidence === "High" &&
          s.date < "2025-02-22" &&
          s.date >= "2024-12-24",
      )
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    expect(r.leadDays).toBe(
      early ? Math.round((toMs("2025-02-22") - toMs(early.date)) / 86_400_000) : null,
    );
  });
  it("builds the summary from the rows", () => {
    const rows = leadRows(signals);
    const bp = rows.filter((r) => r.kind === "breaking");
    const hits = bp.filter((r) => r.leadDays !== null);
    expect(bp).toHaveLength(6);
    expect(leadSummary(rows)).toContain(`${hits.length} of 6`);
  });
  it("takes the median", () => {
    expect(median([5, 23, 40])).toBe(23);
    expect(median([])).toBeNull();
  });
});

describe("view in the URL", () => {
  it("round-trips the range and breaking point", () => {
    const s = viewSearch("2025-09-01", "2025-11-15", 3);
    expect(s).toBe("?tab=backtest&from=2025-09-01&to=2025-11-15&bp=3");
    expect(parseView(s)).toEqual({ from: "2025-09-01", to: "2025-11-15", bp: 3 });
  });
  it("ignores bad values", () => {
    expect(parseView("?from=2025-11-15&to=2025-09-01&bp=9")).toEqual({
      from: null,
      to: null,
      bp: null,
    });
  });
});
