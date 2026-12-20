import { defineConfig } from "astro/config";
import paths from "./site/paths.json" with { type: "json" };
import svelte from "@astrojs/svelte";

export default defineConfig({
  site: "https://oser.cc",
  output: "static",
  redirects: Object.fromEntries(
    Object.entries(paths).map(([id, dest]) => [
      "/" + id + "/",
      "/" + dest + "/",
    ]),
  ),
  devToolbar: { enabled: false },
  integrations: [svelte()],
  compressHTML: false,
});
