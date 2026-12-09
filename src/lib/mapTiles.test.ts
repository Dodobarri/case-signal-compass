import { describe, expect, it } from "vitest";
import { mapAttribution, mapTileUrl } from "./mapTiles";

describe("map tiles", () => {
  it("falls back to keyless OpenStreetMap tiles when VITE_CARTO_KEY is unset", () => {
    // vitest runs without VITE_CARTO_KEY, so the keyless fallback applies here.
    expect(mapTileUrl()).toBe("https://tile.openstreetmap.org/{z}/{x}/{y}.png");
    expect(mapTileUrl("dark_nolabels")).toBe("https://tile.openstreetmap.org/{z}/{x}/{y}.png");
    expect(mapAttribution()).toBe("© OpenStreetMap contributors");
  });
});
