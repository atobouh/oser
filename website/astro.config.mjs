import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import tailwind from "@tailwindcss/vite";

// The public Markdown is read through fs, outside the Vite module graph.
const source = fileURLToPath(
  new URL("../systems-engineering-roadmap.md", import.meta.url),
);
const watchCurriculum = {
  name: "oser-curriculum",
  configureServer(server) {
    server.watcher.add(source);
    server.watcher.on("change", (file) => {
      if (file === source) void server.restart();
    });
  },
};

export default defineConfig({
  devToolbar: { enabled: false },
  integrations: [svelte()],
  vite: {
    plugins: [tailwind(), watchCurriculum],
    // Prepare the icon module before the first page requests the Svelte app.
    optimizeDeps: { include: ["@lucide/svelte"] },
  },
});
