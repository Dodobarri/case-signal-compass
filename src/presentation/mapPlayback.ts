import geography from "./demoGeography.json";
import signals from "./demoSignals.json";

export const demoGeography = geography;
export const demoSignals = signals;
export const chainStages = ["Mine", "Corridor", "Refiner", "Plant"];
export const mapTiming = {
  leg: 650,
  pool: 800,
  stage: 450,
  signal: 500,
  pause: 1000,
};

export const routeEnd = 4 * mapTiming.leg;
export const poolsEnd = routeEnd + 2 * mapTiming.pool;
export const nodesEnd = poolsEnd + chainStages.length * mapTiming.stage;
export const pulsesEnd = nodesEnd + demoSignals.length * mapTiming.signal;
export const dashboardAt = pulsesEnd + mapTiming.pause;

export function playbackAt(elapsed: number) {
  const signalIndex =
    elapsed >= nodesEnd && elapsed < pulsesEnd
      ? Math.floor((elapsed - nodesEnd) / mapTiming.signal)
      : -1;
  const signal = demoSignals[signalIndex];
  // The corpus has stages, not geographic keys: pulse a representative stage node.
  const pulseNode = signal
    ? demoGeography.nodes.find((node) => node.stage.toLowerCase() === signal.node.toLowerCase())?.id
    : undefined;
  return {
    drcLegs: Math.min(4, Math.max(0, elapsed / mapTiming.leg)),
    indonesianOpacity: Math.min(1, Math.max(0, (elapsed - routeEnd) / mapTiming.pool)),
    recycledOpacity: Math.min(
      1,
      Math.max(0, (elapsed - routeEnd - mapTiming.pool) / mapTiming.pool),
    ),
    stages:
      elapsed < poolsEnd ? 0 : Math.min(4, 1 + Math.floor((elapsed - poolsEnd) / mapTiming.stage)),
    signalIndex,
    pulseNode,
    dashboard: elapsed >= dashboardAt,
  };
}
