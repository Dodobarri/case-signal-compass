import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { chainStages, demoGeography, demoSignals, playbackAt } from "./mapPlayback";

const labelledNodes = ["kolwezi", "durban", "huayou", "eu_cam"];
// Optional CARTO API key via VITE_CARTO_KEY; the public basemaps work without one at low volume.
const cartoKey = import.meta.env["VITE_CARTO_KEY"] as string | undefined;
const cartoTileUrl = `https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png${cartoKey ? `?key=${cartoKey}` : ""}`;
const poolColors: Record<string, string> = {
  "DRC hydroxide": "var(--demo-pool-drc)",
  "Indonesian MHP": "var(--demo-pool-indonesian)",
  "Recycled units": "var(--demo-pool-recycled)",
};

function MapFraming() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(
      demoGeography.nodes.map((node) => [node.lat, node.lon] as [number, number]),
      { padding: [40, 50], maxZoom: 2, animate: false },
    );
  }, [map]);
  return null;
}

export default function DemoWorldMap({
  elapsed,
  onReady,
}: {
  elapsed: number;
  onReady: () => void;
}) {
  const state = playbackAt(elapsed);
  useEffect(() => {
    onReady();
  }, [onReady]);
  const byId = new Map(demoGeography.nodes.map((node) => [node.id, node]));
  return (
    <MapContainer
      center={[15, 40]}
      zoom={2}
      zoomSnap={0.25}
      zoomControl={false}
      dragging={false}
      doubleClickZoom={false}
      scrollWheelZoom={false}
      className="demo-world-map"
    >
      <MapFraming />
      <TileLayer url={cartoTileUrl} attribution="© OpenStreetMap contributors © CARTO" />
      {demoGeography.routes.flatMap((route) =>
        route.legs.map((leg, index) => {
          const from = byId.get(leg.from);
          const to = byId.get(leg.to);
          if (!from || !to) return null;
          const progress =
            route.pool === "DRC hydroxide" ? Math.min(1, Math.max(0, state.drcLegs - index)) : 1;
          const opacity =
            route.pool === "DRC hydroxide"
              ? progress > 0
                ? 0.8
                : 0
              : route.pool === "Indonesian MHP"
                ? state.indonesianOpacity * 0.6
                : state.recycledOpacity * 0.6;
          if (opacity === 0) return null;
          return (
            <Polyline
              key={`${route.pool}-${index}`}
              positions={[
                [from.lat, from.lon],
                [
                  from.lat + (to.lat - from.lat) * progress,
                  from.lon + (to.lon - from.lon) * progress,
                ],
              ]}
              pathOptions={{
                color: poolColors[route.pool] ?? "var(--demo-pool-shared)",
                weight: 2,
                opacity,
                ...(leg.mode === "sea" ? { dashArray: "6 6" } : {}),
              }}
            />
          );
        }),
      )}
      {demoGeography.nodes
        .filter((node) => chainStages.indexOf(node.stage) < state.stages)
        .map((node) => {
          const color =
            node.pools.length > 1
              ? "var(--demo-pool-shared)"
              : (poolColors[node.pools[0] ?? ""] ?? "var(--demo-pool-shared)");
          return (
            <CircleMarker
              key={node.id}
              center={[node.lat, node.lon]}
              radius={6}
              pathOptions={{
                fillColor: color,
                fillOpacity: 1,
                color,
                weight: 1,
                className: "demo-node",
              }}
            >
              <Tooltip
                className="demo-map-label"
                permanent={labelledNodes.includes(node.id)}
                direction={node.id === "huayou" ? "left" : "right"}
                offset={node.id === "durban" ? [0, 20] : [0, 0]}
              >
                {node.label}
              </Tooltip>
            </CircleMarker>
          );
        })}
      {state.pulseNode &&
        (() => {
          const node = byId.get(state.pulseNode);
          return node ? (
            <CircleMarker
              key={`pulse-${state.signalIndex}`}
              center={[node.lat, node.lon]}
              radius={16}
              pathOptions={{ color: "#f87171", fillOpacity: 0, className: "demo-pulse" }}
            >
              <Tooltip
                className="demo-map-label demo-signal-label"
                permanent
                direction="top"
                offset={[0, -14]}
              >
                {demoSignals[state.signalIndex]?.title}
              </Tooltip>
            </CircleMarker>
          ) : null;
        })()}
    </MapContainer>
  );
}
