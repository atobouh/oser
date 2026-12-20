import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";

export default defineConfig({
  site: "https://oser.cc",
  output: "static",
  devToolbar: { enabled: false },
  integrations: [svelte()],
  compressHTML: false,
});
