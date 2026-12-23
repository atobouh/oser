# Local development and site checks

[Architecture](../docs/architecture.md) · [Workshop runtime](../lab/README.md) · [Maintainer guide](../docs/maintenance.md)

Use Node 24, npm and Python 3 from the repository root. Run `npm ci --ignore-scripts` first. The shell commands assume macOS, Linux or WSL.

## Pick a preview

- `npm run workshop` builds the live layout and starts [Workshop](http://127.0.0.1:4334/). The first run fetches the pinned public compiler, Rust tools and manuals. The local account service uses in-memory D1. Rebuild after source edits. `npm run lab:preview` restarts an existing Workshop build.
- `npm run dev` starts the standalone Directory with fast reload for Markdown changes. Use the URL Astro prints. It omits the IDE.
- `npm run build` followed by `npm run preview` serves the [static Directory](http://127.0.0.1:4328/). This is also the Pages fallback. All build commands replace `dist/`.

## How it works

- [curriculum](../curriculum/README.md) holds the editable Markdown. [The curriculum module](../src/lib/curriculum.ts) reads it during the build and derives page paths, project order and previous and next links. [The renderer](../src/lib/markdown.ts) resolves internal links and formats the tables and reviews.
- New project and exercise URLs come from their folder and file names. [The path map](paths.json) maps earlier codes to descriptive URLs and lets Astro redirect old bookmarks. The [old hash links](legacy.json) resolve through the same map. Existing numbered source files retain their GitHub edit paths. [Adding projects](../CONTRIBUTING.md#changing-the-sequence) requires no code assignments.
- [Astro pages](../src/pages/) generate the home page, project, exercise and reference routes, the 404 page, both downloads and redirects for old hash links. [The layout](../src/layouts/Directory.astro) supplies the shared header and footer.
- [Svelte components](../src/components/) render the roadmap, both copies of the Directory menu and exercise navigation to HTML at build time. Native links and disclosures work without JavaScript. [The stylesheet](../public/style.css) controls layout and colors. [The appearance script](../public/mode.js) remembers the selected mode.
- [Tests](test.mjs) check the static files. Python generates the ZIP during the build. No server-side application, account credentials or database are needed to serve the output.

Pages builds the fallback from `main`. The public Workshop runs on the Worker. See [releases](../docs/maintenance.md#releasing).

## Knowledge base

[Authoring examples](../knowledge/AUTHORING.md) explain how concept, source and goal references work. [The pure parser](../src/lib/knowledge.ts) reads areas, goal links and local application keys. [The library](../src/lib/library.ts) builds reverse links once for Astro pages and Workshop. [The exports](../src/lib/download.ts) reassemble navigable Markdown. The build writes a portable graph at `/knowledge.json` and a separate search index at `/find.json`. Only a search requests the latter. No account data is included in either file.

Run `npm run knowledge:sync` after citation edits. Run `npm run knowledge:report` after changing applications or dependencies. Commit the refreshed definitions and coverage with their source changes. `npm run knowledge:test` checks the graph and citations.

## Accounts and comments

Run `npm run cf:dev` from the repository root. Open [the local site](http://localhost:8787/) using that exact hostname. The command builds the Directory, creates a random secret in ignored `worker/.dev.vars` on first use, applies the original migrations to local D1 and starts Wrangler in local mode. No Cloudflare credentials are needed. Rebuild with `npm run build` after editing the UI.

The two [Svelte components](../src/components/) mount on the static pages when the same-origin API responds. The [Worker](../worker/index.ts) handles accounts, exercise discussions and signed-in Workshop sync. Guest reading, navigation and review questions work without an account.

- [Thread IDs](../src/lib/thread.ts) use the earlier Workspace slugs from [legacy.json](legacy.json). Preserve these mappings and source filenames when changing headings or URLs. New exercises derive IDs from their source paths. Wrangler runs [the catalog generator](catalog.mjs) before bundling so only real exercises accept comments.
- `npm test` checks the static site, dry-runs the production Worker and runs [API tests](api.test.mjs) with in-memory D1. Use `npm run test:api` for the Worker alone. After editing [Wrangler configuration](../worker/wrangler.jsonc), regenerate bindings with `npx wrangler types --cwd worker --include-runtime=false`.
- For oser.cc use the [Workshop production release procedure](../lab/README.md#production-release). The generated production configuration serves the IDE, docs, downloads and API through the Worker. The base configuration alone switches the Worker back to the API-only route over Pages.
- Keep staging on its own database and secret. Check migration history before deploying. Never replay migrations on an initialized database or copy a local secret to production.

## Moderation

Reports are private. Review them in the intended D1 environment. Reporting a comment leaves it visible while it awaits review.

```sql
SELECT c.id, c.exercise, u.username, c.body, COUNT(*) AS reports
FROM reports r JOIN comments c ON c.id = r.comment_id
JOIN user u ON u.id = c.user_id
GROUP BY c.id ORDER BY reports DESC;
```

To grant moderation access, verify the moderator privately and add their immutable user ID to `moderators`. Remove that row to revoke access. There is no automatic administrator. Moderators can remove comments from the exercise page. Deleting a comment removes its reports. Clear the corresponding report rows when dismissing a report.
