import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

export default defineConfig({
  css: { transformer: "lightningcss" },
  resolve: {
    tsconfigPaths: true,
    alias: { "@": `${process.cwd()}/src` },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  plugins: [
    tailwindcss(),
    // cloudflare() first: it points the ssr environment entry at cloudflare.config.ts's
    // `entrypoint` (src/server.ts, our SSR error wrapper) as the Worker main module.
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
      // Prerendering is not compatible with @cloudflare/vite-plugin here: the prerender
      // fetch runs before the Worker main module is emitted, so it always 404s.
      // SSR (src/server.ts) handles every request instead.
      prerender: { enabled: false },
    }),
    react(),
  ],
});
