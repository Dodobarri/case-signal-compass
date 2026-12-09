import { defineConfig } from "@cloudflare/config";

// Cloudflare Vite plugin v2 reads this file instead of wrangler.jsonc.
// `entrypoint` becomes the Worker's main module (bundled from the ssr environment).
export default defineConfig({
  worker: {
    name: "corridor-sciences-po-ai-hackathon",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
    workersDev: true,
    observability: {
      enabled: true,
      redactQueryString: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
  },
});
