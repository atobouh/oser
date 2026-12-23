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
  integrations: [
    svelte(),
    {
      name: "oser-ide",
      hooks: {
        "astro:config:setup"({ injectRoute }) {
          const workshop = process.env.OSER_LAB === "1";
          injectRoute({
            pattern: "/",
            entrypoint: workshop
              ? "./src/ide/Shell.astro"
              : "./src/layouts/Home.astro",
          });
          if (workshop) {
            injectRoute({
              pattern: "/privacy",
              entrypoint: "./src/ide/Privacy.astro",
            });
            injectRoute({
              pattern: "/[layout]/[project]/[exercise]",
              entrypoint: "./src/ide/Studio.astro",
            });
          }
        },
      },
    },
  ],
  compressHTML: false,
});
