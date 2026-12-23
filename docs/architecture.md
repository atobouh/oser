# How OSER fits together

[Contributor guide](../CONTRIBUTING.md) · [Local development](../site/README.md) · [Release guide](maintenance.md)

The editable roadmap lives in Markdown. Astro turns it into reference pages, downloads and an exercise catalog. A Svelte workspace reads that catalog and connects a selected exercise to the editor. Compiling a program happens in a browser worker. Saving signed-in work goes to a separate Cloudflare Worker.

## Where changes belong

| If you want to change | Start here |
| --- | --- |
| Project order, exercise tasks, readings or quizzes | [curriculum](../curriculum/README.md) |
| Reusable concepts, sources or career paths | [knowledge](../knowledge/README.md) |
| URL mapping, Markdown rendering, search data and downloads | [src/lib](../src/lib/) and [src/pages](../src/pages/) |
| Roadmap tree, account dialog or discussion | [src/components](../src/components/) |
| Exercise selection, panels, quiz behavior or reading a book | [src/ide](../src/ide/) |
| Editor controls, program execution or language support | [editor adapter](../src/ide/editor/) and [runtime tools](../lab/README.md) |
| Test cases, notes integration, snapshots or memory traces | [Workshop tools](../src/ide/workshop/) |
| Browser persistence and synchronization | [workspaces](../lab/workspaces.js) and [sync](../lab/sync.js) |
| Authentication, public comments, sync limits or database schema | [worker](../worker/) |
| Static assets and baseline response headers | [public](../public/) |
| Build checks, links, data exports and test fixtures | [site](../site/README.md) and [CI](../.github/workflows/check.yml) |

## One exercise in three places

1. The [first Unix exercise](../curriculum/01-unix-tools/01a.md) is linked from its [project](../curriculum/01-unix-tools/README.md). Its position determines its displayed number. The filename stays stable when exercises move.
2. [The curriculum loader](../src/lib/curriculum.ts) combines the assignment with definitions and citations from [knowledge](../knowledge/AUTHORING.md). [The route map](../site/paths.json) keeps older bookmarks usable.
3. The same material appears in the [docs](https://oser.cc/unix/echo/), the [Workshop](https://oser.cc/split/unix/echo/) and the Markdown exports. [Astro configuration](../astro.config.mjs) selects the Workshop or the standalone Directory at build time.
4. [The thread mapping](../src/lib/thread.ts) identifies comments and saved work. [The catalog generator](../site/catalog.mjs) gives the API the same IDs. Preserve IDs when changing titles and routes. A renamed source file needs a migration plan.

## Browser and server boundaries

[Workbench](../src/ide/Workbench.svelte) hosts the roadmap and editor. [Studio](../src/ide/studio.svelte.ts) coordinates selection, history and panels. The [editor adapter](../src/ide/editor/Editor.svelte) attaches the live language selector, tools and tests to CORE’s markup. OSER owns the learning features around that editor. CORE upgrades are reviewed and pinned. The standalone compiler preview is independent.

Guest and account records use separate browser storage. Signed-in updates queue locally and use per-item versions. The [API](../worker/index.ts) checks the session and handles accounts and discussion. [Workspace storage](../worker/workspaces.ts) validates each update and rejects conflicting revisions. [Migrations](../worker/migrations/) are ordered and additive. PDFs and snapshots are device-local. See [Privacy](../PRIVACY.md).

The production Worker serves static assets on oser.cc and runs code for the API and specific compiler downloads. The larger compiler binary is stored in pieces and streamed to the browser. [Packaging](../lab/stage.mjs) sets script hashes and cross-origin isolation headers for threaded compilation. The separate Pages build serves as a fallback.

## Generated files

Keep `dist/`, `node_modules/`, local D1 state, credentials, saved compiler captures and `worker/catalog.json` out of commits. Commit generated citation definitions and [concept coverage](../knowledge/COVERAGE.md) alongside relevant edits. Refresh [Worker types](../worker/worker-configuration.d.ts) after changing bindings.
