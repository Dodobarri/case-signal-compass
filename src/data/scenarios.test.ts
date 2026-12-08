import { describe, expect, it } from "vitest";
import { kpis } from "./caseData";
import {
  currentStage,
  defaultSelectedStage,
  kpiTriggerText,
  ladder,
  scenarioModels,
  type ScenarioModel,
} from "./scenarios";

const byId = (id: string) => scenarioModels.find((s) => s.id === id)!;
const trig = (s: string, t: string) => byId(s).triggers.find((x) => x.id === t)!;

describe("scenario model", () => {
  it("orders the ladder Stability, Baseline, Tightening, Escalation", () => {
    expect(ladder.map((s) => s.stage)).toEqual([
      "stability",
      "baseline",
      "tightening",
      "escalation",
    ]);
  });
  it("uses the stated thresholds", () => {
    expect(trig("tightening", "quarterly-allocation")).toMatchObject({
      operator: "<",
      threshold: 24150,
      unit: "t",
    });
    expect(trig("stability", "payable-share")).toMatchObject({
      operator: "<",
      threshold: 80,
      window: "full quarter",
    });
    expect(trig("escalation", "corridor-blockade")).toMatchObject({
      operator: ">",
      threshold: 7,
      unit: "days",
    });
    expect(trig("tightening", "mhp-stall")).toMatchObject({
      threshold: 2,
      window: "2 consecutive quarters",
    });
  });
  it("takes trigger text from the KPI cards and links to real KPIs", () => {
    const names = kpis.map((k) => k.name);
    for (const s of scenarioModels)
      for (const t of s.triggers) {
        expect(names).toContain(t.kpi);
        expect(t.label).toBe(kpiTriggerText(t.kpi));
      }
  });
  it("leaves unknown values null", () => {
    for (const s of scenarioModels) {
      expect(s.decideBy).toBeNull();
      for (const t of s.triggers) expect(t.currentValue).toBeNull();
      for (const a of s.actions)
        expect([a.leadTimeWeeks, a.owner, a.reversible]).toEqual([null, null, null]);
      for (const c of [...s.chainFrom, ...s.chainTo]) expect(c.share).toBeNull();
    }
  });
  it("is at Baseline with nothing fired and selects Tightening by default", () => {
    expect(currentStage().stage).toBe("baseline");
    expect(defaultSelectedStage().stage).toBe("tightening");
  });
  it("is at the highest fired stage", () => {
    const list: ScenarioModel[] = ladder.map((s) =>
      s.stage === "tightening" || s.stage === "stability" ? { ...s, status: "fired" } : s,
    );
    expect(currentStage(list).stage).toBe("tightening");
    expect(defaultSelectedStage(list).stage).toBe("escalation");
  });
});
