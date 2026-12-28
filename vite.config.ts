// Standalone Vite config (ejected from @lovable.dev/vite-tanstack-config).
// Mirrors the plugin stack and resolve/dedupe the wrapper applied outside the
// Lovable sandbox: tailwind → tsconfig paths → TanStack Start (SSR entry at
// src/server.ts, import protection) → Nitro (Cloudflare, build only) → React.
// Nitro defaults to the `cloudflare-module` preset, so `vite build` still emits
// .output/server/wrangler.json for Cloudflare Workers. Do NOT set ssr.external /
// resolve.external (the Worker has no runtime module resolution) or add
// compression (the edge already compresses).
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ command }) => ({
  css: { transformer: "lightningcss" },
  resolve: {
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
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
    ],
  },
  server: { host: "::", port: 8080 },
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Redirect the bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
    }),
    // Nitro only runs at build time; it would interfere with `vite dev`.
    ...(command === "build" ? [nitro({ defaultPreset: "cloudflare-module" })] : []),
    viteReact(),
  ],
}));
