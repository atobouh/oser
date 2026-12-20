# Building the Directory

Use Node 24 and Python 3. From the repository root run the following commands.

```sh
npm ci
npm run check
npm test
npm run preview
```

Open [the roadmap](http://127.0.0.1:4328/) or [the first exercise](http://127.0.0.1:4328/unix/echo/). The preview serves the last static build from `dist/`. Run `npm run build` after edits or use `npm run dev` for live changes.

## How it works

- [curriculum](../curriculum/README.md) holds the editable Markdown. [The curriculum module](../src/lib/curriculum.ts) reads it during the build and derives page paths, project order and previous and next links. [The renderer](../src/lib/markdown.ts) resolves internal links and formats the tables and reviews.
- New project and exercise URLs come from their folder and file names. [The path map](paths.json) maps earlier codes to descriptive URLs and lets Astro redirect old bookmarks. The [old hash links](legacy.json) resolve through the same map. Existing numbered source files retain their GitHub edit paths. [Adding projects](../CONTRIBUTING.md#changing-the-sequence) requires no code assignments.
- [Astro pages](../src/pages/) generate the home page, project, exercise and reference routes, the 404 page, both downloads and redirects for old hash links. [The layout](../src/layouts/Directory.astro) supplies the shared header and footer.
- [Svelte components](../src/components/) render the roadmap, both copies of the Directory menu and exercise navigation to HTML at build time. Native links and disclosures work without JavaScript. [The stylesheet](../public/style.css) controls layout and colors. [The appearance script](../public/mode.js) remembers the selected mode.
- [Tests](test.mjs) check the static files. Python generates the ZIP during the build. No server-side application, account credentials or database are needed to serve the output.

Cloudflare Pages builds from the repository root on pushes to `main` using `npm run build` and publishes `dist/`.
