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

## Accounts and comments

Run `npm run cf:dev` from the repository root. Open [the local site](http://localhost:8787/) using that exact hostname. The command builds the Directory, creates a random secret in ignored `worker/.dev.vars` on first use, applies the original migrations to local D1 and starts Wrangler in local mode. No Cloudflare credentials are needed. Rebuild with `npm run build` after editing the UI.

The two [Svelte components](../src/components/) mount on the static pages when the same-origin API responds. The [Worker](../worker/index.ts) exposes only the account actions and exercise discussions. Guest reading, navigation and review questions are independent of the service. Progress sync stays disabled.

- [Thread IDs](../src/lib/thread.ts) use the earlier Workspace slugs from [legacy.json](legacy.json). Preserve these mappings and source filenames when changing headings or URLs. New exercises derive IDs from their source paths. Wrangler runs [the catalog generator](catalog.mjs) before bundling so only real exercises accept comments.
- `npm test` checks the static site, dry-runs the production Worker and runs [API tests](api.test.mjs) with in-memory D1. Use `npm run test:api` for the Worker alone. After editing [Wrangler configuration](../worker/wrangler.jsonc), regenerate bindings with `npx wrangler types --cwd worker --include-runtime=false`.
- Production uses a separate Worker route for `oser.cc/api/*`. Pages continues to own the domain and serve `dist/`. Publishing Pages does not publish the Worker. Release both when adding or removing exercises. Keep staging on its own database and secret.
- Before reactivating the service, verify the Cloudflare account, existing D1 bindings, migration history, retained sessions and each environment’s `BETTER_AUTH_SECRET`. The two original migrations are unchanged. Never replay them on an initialized database or copy a local secret to production. Test the staging build and account flows before switching on the production API.

## Moderation

Reports are private. Review them in the intended D1 environment. Reporting a comment leaves it visible while it awaits review.

```sql
SELECT c.id, c.exercise, u.username, c.body, COUNT(*) AS reports
FROM reports r JOIN comments c ON c.id = r.comment_id
JOIN user u ON u.id = c.user_id
GROUP BY c.id ORDER BY reports DESC;
```

To grant moderation access, verify the moderator privately and add their immutable user ID to `moderators`. Remove that row to revoke access. There is no automatic administrator. Moderators can remove comments from the exercise page. Deleting a comment removes its reports. Clear the corresponding report rows when dismissing a report.
