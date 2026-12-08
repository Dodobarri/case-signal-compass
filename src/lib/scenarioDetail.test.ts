import { describe, expect, it } from "vitest";
import { signals } from "@/data/caseData";
import { scenarioModels, type ScenarioModel } from "@/data/scenarios";
import { decideBy, scenarioEvidence, sortActions, triggerReadout } from "./scenarioDetail";

const esc = scenarioModels.find((s) => s.stage === "escalation")!;
describe("scenario detail", () => {
  it("counts risk-up as supporting an escalation stage", () => {
    const kpi = esc.signalFilter!.kpi;
    const up = signals.filter((s) => s.kpi_impacted === kpi && s.direction === "Risk-up").length;
    expect(scenarioEvidence(esc, signals).supporting).toBe(up);
  });
  it("reads out progress or Not set", () => {
    const t = esc.triggers[0]!;
    expect(triggerReadout(t)).toBe("Not set");
    expect(triggerReadout({ ...t, currentValue: 5 })).toBe("5 of 7 days");
  });
  it("puts Do now first", () => {
    const tight = scenarioModels.find((s) => s.stage === "stability")!;
    expect(sortActions(tight.actions)[0]!.kind).toBe("no-regret");
  });
  it("estimates decide-by only when every switch action has a lead time", () => {
    expect(decideBy(esc, "2026-06-01")).toBeNull();
    const withLead: ScenarioModel = {
      ...esc,
      actions: esc.actions.map((a, i) => ({ ...a, leadTimeWeeks: i + 1 })),
    };
    expect(decideBy(withLead, "2026-06-01")).toEqual({ date: "2026-05-04", estimated: true });
  });
});
