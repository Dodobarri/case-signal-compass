import { describe, expect, it } from "vitest";
import {
  dashboardAt,
  demoGeography,
  demoSignals,
  mapTiming,
  nodesEnd,
  playbackAt,
  poolsEnd,
  pulsesEnd,
  routeEnd,
} from "./mapPlayback";

describe("presentation map playback", () => {
  it("uses exactly twelve latest eligible snapshot events in chronological order", () => {
    expect(demoSignals).toHaveLength(12);
    expect(demoSignals[0]?.date).toBe("2025-05-05");
    expect(demoSignals[11]?.date).toBe("2026-01-29");
    expect(demoSignals.map((signal) => signal.date)).toEqual(
      demoSignals.map((signal) => signal.date).sort(),
    );
  });

  it("draws the DRC route in the specified leg order before fading other pools", () => {
    const route = demoGeography.routes.find((item) => item.pool === "DRC hydroxide");
    expect(route?.legs.map((leg) => [leg.from, leg.to])).toEqual([
      ["kolwezi", "kasumbalesa"],
      ["kasumbalesa", "durban"],
      ["durban", "huayou"],
      ["huayou", "eu_cam"],
    ]);
    expect(playbackAt(mapTiming.leg).drcLegs).toBe(1);
    expect(playbackAt(routeEnd).indonesianOpacity).toBe(0);
    expect(playbackAt(routeEnd + mapTiming.pool).indonesianOpacity).toBe(1);
    expect(playbackAt(poolsEnd).recycledOpacity).toBe(1);
  });

  it("reveals all four stage groups before pulsing one representative marker every 500 milliseconds", () => {
    expect(playbackAt(poolsEnd).stages).toBe(1);
    expect(playbackAt(poolsEnd + mapTiming.stage).stages).toBe(2);
    expect(playbackAt(poolsEnd + 2 * mapTiming.stage).stages).toBe(3);
    expect(playbackAt(nodesEnd).stages).toBe(4);
    for (let index = 0; index < 12; index += 1) {
      expect(playbackAt(nodesEnd + index * 500).signalIndex).toBe(index);
      expect(playbackAt(nodesEnd + index * 500 + 499).signalIndex).toBe(index);
      const state = playbackAt(nodesEnd + index * 500);
      const marker = demoGeography.nodes.find((node) => node.id === state.pulseNode);
      expect(marker?.stage.toLowerCase()).toBe(demoSignals[index]?.node.toLowerCase());
    }
  });

  it("waits one second after the last pulse before opening the dashboard", () => {
    expect(playbackAt(pulsesEnd).signalIndex).toBe(-1);
    expect(playbackAt(pulsesEnd + 999).dashboard).toBe(false);
    expect(playbackAt(pulsesEnd + 1000).dashboard).toBe(true);
    expect(dashboardAt - pulsesEnd).toBe(1000);
    expect(playbackAt(0).dashboard).toBe(false);
  });
});
