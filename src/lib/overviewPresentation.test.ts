import { describe, expect, it } from "vitest";
import { signals } from "@/data/caseData";
import { splitKpiValue, stageSummary } from "./overviewPresentation";

describe("overview summaries", () => {
  it("splits at the first semicolon or period", () => {
    expect(splitKpiValue("18,125 t Q4-2025 export quota; 96,600 t/yr cap for 2026-2027")).toEqual({
      headline: "18,125 t Q4-2025 export quota",
      remainder: "96,600 t/yr cap for 2026-2027",
    });
    expect(splitKpiValue("First. Second; Third")).toEqual({
      headline: "First",
      remainder: "Second; Third",
    });
    expect(splitKpiValue("Unbroken value")).toEqual({ headline: "Unbroken value", remainder: "" });
  });
  it("counts frozen corpus signals by node case-insensitively and flags risk-up", () => {
    expect(stageSummary(signals, "mine")).toEqual({ count: 27, tone: "red" });
    expect(stageSummary(signals, "Corridor")).toEqual({ count: 22, tone: "red" });
    expect(stageSummary(signals, "Refiner")).toEqual({ count: 24, tone: "red" });
    expect(stageSummary(signals, "Plant")).toEqual({ count: 19, tone: "red" });
  });
  it("uses green when there is no risk-up, including zero signals", () => {
    expect(stageSummary([], "Mine")).toEqual({ count: 0, tone: "green" });
    expect(
      stageSummary(
        signals.map((signal) => ({ ...signal, direction: "Risk-down" })),
        "Mine",
      ),
    ).toEqual({ count: 27, tone: "green" });
  });
});
