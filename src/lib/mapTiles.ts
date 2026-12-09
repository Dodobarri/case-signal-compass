// Basemap tiles: CARTO dark tiles when a VITE_CARTO_KEY is configured, otherwise the
// keyless OpenStreetMap standard tiles (CARTO now answers keyless requests with an
// "API KEY REQUIRED" placeholder image).
const cartoKey = import.meta.env["VITE_CARTO_KEY"] as string | undefined;

export type CartoStyle = "dark_all" | "dark_nolabels";

export function mapTileUrl(style: CartoStyle = "dark_all"): string {
  if (cartoKey)
    return `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png?key=${cartoKey}`;
  return "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
}

export function mapAttribution(): string {
  return cartoKey ? "© OpenStreetMap contributors © CARTO" : "© OpenStreetMap contributors";
}
