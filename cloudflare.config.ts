import { defineConfig } from "@cloudflare/config";

// Cloudflare Vite plugin v2 reads this file instead of wrangler.jsonc.
// `entrypoint` becomes the Worker's main module (bundled from the ssr environment).
export default defineConfig({
  worker: {
    name: "case-signal-compass",
    compatibilityDate: "2026-12-08",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
  },
});
