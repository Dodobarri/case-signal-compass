import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { CircleMarker as LCircleMarker } from "leaflet";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, ZoomControl } from "react-leaflet";
import { geoMap, geoMatches, POOL_COLOURS, MULTI_POOL_COLOUR } from "@/data/geoMap";
import type { Signal } from "@/data/caseData";
import { stageSummary } from "@/lib/overviewPresentation";

// Optional CARTO API key via VITE_CARTO_KEY; the public basemaps work without one at low volume.
const cartoTileUrl = (style: string) => {
  const key = import.meta.env["VITE_CARTO_KEY"] as string | undefined;
  return `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png${key ? `?key=${key}` : ""}`;
};

export default function GeoChainMapInner({
  selected,
  focus,
  matchedSignals,
}: {
  selected: string | null;
  focus?: { id: string; n: number } | null;
  matchedSignals: Signal[];
}) {
  const byId = new Map(geoMap.nodes.map((n) => [n.id, n]));
  const refs = useRef(new Map<string, LCircleMarker>());
  useEffect(() => {
    if (focus) refs.current.get(focus.id)?.openPopup();
  }, [focus]);
  return (
    <MapContainer
      zoomControl={false}
      center={[15, 40]}
      zoom={2}
      scrollWheelZoom={false}
      dragging
      className="h-[480px] w-full border border-border"
    >
      <TileLayer
        url={cartoTileUrl("dark_all")}
        attribution="© OpenStreetMap contributors © CARTO"
      />
      <ZoomControl position="bottomright" />
      {geoMap.routes.flatMap((r) =>
        r.legs.map((leg, i) => {
          const a = byId.get(leg.from);
          const b = byId.get(leg.to);
          if (!a || !b) return null;
          const opacity = selected === null ? 0.6 : selected === r.pool ? 1 : 0.15;
          return (
            <Polyline
              key={`${r.pool}-${i}-${opacity}`}
              positions={[
                [a.lat, a.lon],
                [b.lat, b.lon],
              ]}
              pathOptions={{
                color: POOL_COLOURS[r.pool] ?? MULTI_POOL_COLOUR,
                weight: 2,
                opacity,
                dashArray: leg.mode === "sea" ? "6 6" : undefined,
              }}
            />
          );
        }),
      )}
      {geoMap.nodes.map((n) => {
        const matches = geoMatches(n, matchedSignals);
        const risk = stageSummary(matchedSignals, n.stage).tone === "red";
        const fill =
          n.pools.length > 1
            ? MULTI_POOL_COLOUR
            : (POOL_COLOURS[n.pools[0] ?? ""] ?? MULTI_POOL_COLOUR);
        return (
          <CircleMarker
            key={n.id}
            ref={(m) => {
              if (m) refs.current.set(n.id, m);
            }}
            center={[n.lat, n.lon]}
            radius={6}
            pathOptions={{
              fillColor: fill,
              fillOpacity: 1,
              color: risk ? "var(--status-red)" : fill,
              weight: risk ? 2 : 1,
            }}
          >
            <Popup>
              <strong>{n.label}</strong>
              <br />
              Matching signals: {matches.length}
              <p className="mt-1 text-xs text-muted-foreground">
                Stage-level matches · not location-specific
              </p>
              {matches.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No signals match the selected filters.
                </p>
              )}
              <ul className="mt-2 max-h-48 space-y-3 overflow-y-auto pr-2">
                {[...matches]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((signal, i) => (
                    <li key={`${signal.date}-${i}`}>
                      <time className="font-mono text-xs text-muted-foreground">{signal.date}</time>
                      <div className="text-sm text-foreground">{signal.title}</div>
                      <a
                        href={signal.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs underline"
                      >
                        Open
                      </a>
                    </li>
                  ))}
              </ul>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
