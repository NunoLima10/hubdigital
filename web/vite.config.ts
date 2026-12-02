import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const src = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// maplibre-gl ships its web worker with a `sourceMappingURL` comment but not the
// map itself. Wrangler (upload_source_maps) fails the deploy when a referenced
// map is missing, so drop the dangling comment from those files.
const stripDanglingMaplibreSourceMap = (): Plugin => ({
  name: "strip-dangling-maplibre-source-map",
  generateBundle(_options, bundle) {
    const comment = /\n?\/\/# sourceMappingURL=maplibre-gl-worker\.mjs\.map\s*$/;
    for (const item of Object.values(bundle)) {
      if (!item.fileName.includes("maplibre-gl-worker")) continue;
      if (item.type === "chunk") {
        item.code = item.code.replace(comment, "");
      } else if (typeof item.source === "string") {
        item.source = item.source.replace(comment, "");
      } else {
        const text = new TextDecoder().decode(item.source);
        item.source = text.replace(comment, "");
      }
    }
  },
});

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": src("./src"),
      "@app": src("./src/app"),
      "@assets": src("./src/assets"),
    },
  },
  // tanstackStart() also generates the route tree, so the standalone router
  // plugin is gone. Order matters: cloudflare, then Start, then React.
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    viteReact(),
    tailwindcss(),
    stripDanglingMaplibreSourceMap(),
  ],
});
