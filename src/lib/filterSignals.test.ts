import { describe, it, expect } from "vitest";
import {
  filterSignals,
  filterByKpi,
  filterFeedSignals,
  sortSignalsByDateDesc,
} from "./filterSignals";
import type { Signal } from "@/data/caseData";

const mk = (family: Signal["family"]): Signal =>
  ({
    date: "d",
    title: "t",
    family,
    channel: "c",
    node: "n",
    kpi_impacted: "k",
    direction: "x",
    source_publisher: "p",
    source_url: "u",
    confidence: "High",
  }) as Signal;

const list = [
  mk("Political"),
  mk("Societal"),
  mk("In-Country"),
  mk("Out-of-Country"),
  mk("Political"),
];

describe("Signal Feed dropdown filters", () => {
  const feed: Signal[] = [
    {
      ...mk("Political"),
      title: "A",
      kpi_impacted: "Quota Compliance Risk",
      direction: "Risk-up",
      confidence: "High",
    },
    {
      ...mk("Societal"),
      title: "B",
      kpi_impacted: "Quota Compliance Risk",
      direction: "Risk-down",
      confidence: "Medium",
    },
    {
      ...mk("Political"),
      title: "C",
      kpi_impacted: "Corridor Exposure Index",
      direction: "Risk-up",
      confidence: "Estimate",
    },
    {
      ...mk("Societal"),
      title: "D",
      kpi_impacted: "Quota Compliance Risk",
      direction: "Risk-up",
      confidence: "High",
    },
  ];
  it("shows all signals with no filters", () => {
    expect(filterFeedSignals(feed, [], null, "all", "all")).toEqual(feed);
  });
  it("filters KPI Impacted exactly", () => {
    expect(
      filterFeedSignals(feed, [], "Quota Compliance Risk", "all", "all").map((s) => s.title),
    ).toEqual(["A", "B", "D"]);
  });
  it("filters Direction independently", () => {
    expect(filterFeedSignals(feed, [], null, "Risk-down", "all").map((s) => s.title)).toEqual([
      "B",
    ]);
  });
  it("filters Confidence independently", () => {
    expect(filterFeedSignals(feed, [], null, "all", "High").map((s) => s.title)).toEqual([
      "A",
      "D",
    ]);
  });
  it("combines all dropdowns with multi-select families", () => {
    expect(
      filterFeedSignals(
        feed,
        ["Political", "Societal"],
        "Quota Compliance Risk",
        "Risk-up",
        "High",
      ).map((s) => s.title),
    ).toEqual(["A", "D"]);
    expect(
      filterFeedSignals(feed, ["Political"], "Quota Compliance Risk", "Risk-up", "High").map(
        (s) => s.title,
      ),
    ).toEqual(["A"]);
  });
  it("returns no rows for a combination with no matches", () => {
    expect(filterFeedSignals(feed, [], "Corridor Exposure Index", "Risk-down", "High")).toEqual([]);
  });
});

describe("filterSignals", () => {
  it("returns all signals when no family is selected", () => {
    expect(filterSignals(list, [])).toHaveLength(5);
  });
  it("keeps only the selected family", () => {
    const r = filterSignals(list, ["Political"]);
    expect(r).toHaveLength(2);
    expect(r.every((s) => s.family === "Political")).toBe(true);
  });
  it("keeps only signals of several selected families", () => {
    const r = filterSignals(list, ["Societal", "Out-of-Country"]);
    expect(r.map((s) => s.family)).toEqual(["Societal", "Out-of-Country"]);
  });
});

describe("sortSignalsByDateDesc", () => {
  it("orders newest first", () => {
    const l = [
      { ...mk("Political"), date: "2025-03-01" },
      { ...mk("Political"), date: "2026-01-15" },
      { ...mk("Political"), date: "2025-11-02" },
    ];
    expect(sortSignalsByDateDesc(l).map((s) => s.date)).toEqual([
      "2026-01-15",
      "2025-11-02",
      "2025-03-01",
    ]);
  });
});

describe("counter", () => {
  it("counts all with no filter and the sum with combined filters", () => {
    expect(filterSignals(list, []).length).toBe(5);
    expect(filterSignals(list, ["Political", "Societal"]).length).toBe(3);
  });
});

describe("filterByKpi", () => {
  const l = [
    { ...mk("Political"), kpi_impacted: "Quota Compliance Risk" },
    { ...mk("Societal"), kpi_impacted: "Corridor Exposure Index" },
  ];
  it("keeps only signals whose kpi_impacted matches", () => {
    expect(filterByKpi(l, "Corridor Exposure Index").map((s) => s.kpi_impacted)).toEqual([
      "Corridor Exposure Index",
    ]);
  });
  it("returns all when cleared", () => {
    expect(filterByKpi(l, null)).toHaveLength(2);
  });
});
