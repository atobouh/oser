# Open Systems Engineering Roadmap (OSER)

OSER is an Astro, Svelte, TypeScript and Tailwind learning site. Foundation covers ten projects in three stages. Four specializations share projects, and Browse lists the entire catalog. Guests save progress in the browser. Optional Better Auth accounts sync progress and review history to Cloudflare D1.

## Local development

Run these commands from `website/` with Node 26 and Python 3.9 or newer. The exporter uses only the Python standard library.

```sh
npm ci
npm run cf:dev
```

Open [localhost on port 8787](http://localhost:8787/). The command creates an ignored `.dev.vars` with an independent random secret and the local origin, applies D1 migrations locally, regenerates the site and starts Wrangler. Use the exact host above for origin checks. Run `npm run test:api` in another terminal to exercise the running local service with disposable accounts.

For UI work, `npm run dev` runs the Astro development server on port 4321 with guest study and review. Accounts and comments require the Worker. Restart Astro after editing question files.

## Curriculum and publishing

Edit `../systems-engineering-roadmap.md` for all public content. The development server reloads after a change to this file. The private interview guide, design preview and planning notes stay outside the site inputs. Publish only the public source and `website/` from the workspace. Local notes and generated archives are ignored at the repository root.

- The Projects section defines the Foundation stages and track membership in order. Repeating the same project in a different track reuses all completed work. Keep the short catalog names consistent across entries. Append ` · Optional` after the project link for a specialization that offers it as an elective. Only required projects appear in the Specialization table and count toward track completion.
- The Specialization table in Study paths supplies the work and portfolio text shown when a learner selects a track. Use plain text in those two columns. Match the specialization name and required project order to the Specialization heading and list in Projects. When renaming a track, preserve saved selections in `src/lib/progress.ts`.
- Every project and exercise has a permanent lowercase slug in its HTML anchor. Keep that slug unchanged when revising the heading or display code. The optional `data-legacy` attribute accepts an old numeric browser link and migrates saved progress. Never reuse a previous ID.
- Each mini-project code ends in a lowercase letter. The final project uses the project code followed by a space and `final`. Both count as exercises. An exercise ending in ` · Optional` stays accessible without gating the next required exercise. Cross-track prerequisites appear in the overview and as suggested starting points.
- Put book names in italics followed by a middle dot and section. For books without a free full text, leave the references and index title unlinked. Link freely readable books to actual text or the author's open edition. Keep public code, specification and documentation links separate from citations.
- The technique and DSA tables live after the editions list. Pair each exercise label with the corresponding Obsidian heading link.
- `npm run export` regenerates the standalone reference index and the per-project ZIP. It validates internal destinations in all formats.
- `npm test` checks progression, migration, commands, citations, topic links, palette contrast and export consistency. Run `npm run export` after edits and before testing.
- `npm run check` checks Astro, Svelte and TypeScript. `npm run build` regenerates exports and builds the static site. `npm run preview` serves that output.

## Navigation

The [local site](http://127.0.0.1:4321/) opens in Workspace. The left sidebar connects Foundation to four specializations. Select the list icon beside a project to inspect its mini-projects and final project in the right panel, or open the project to resume it. On narrow screens the paths move above the project list.

In a lesson, the project sidebar lists every exercise. **Project overview** shows the brief, prerequisites and reading suggestions. The right panel links to the lesson sections and contains the completion controls. On smaller screens, use the exercise selector above the lesson and the completion controls below it. Guide, DSA, Library, Techniques and Saved share a reference navigation panel.

Select Foundation, a specialization or Browse. Each specialization shows the work to practice and a portfolio example. A project opens at its first unfinished required exercise. All exercises remain directly selectable, including optional exercises. Project prerequisites are suggestions for learners with prior experience. The overall count includes optional exercises and counts each shared project once. The command prompt accepts only site commands.

| Input | Result |
| --- | --- |
| `open 03` | Resume the LRU cache project |
| `guide` | Read prerequisites, platform setup and portfolio guidance |
| `dsa` | Find data structures and algorithms by topic, category or project |
| `techniques` | Look up techniques and reading by exercise |
| `open 08` | Resume the C++ systems utility library |
| `open 05e` | Read the polymorphic allocator exercise |
| `open N02 final` | Open the integrated packet analyzer |
| `next` | Open the next unfinished required exercise in the selected path |
| `/` or Ctrl/Command + K | Search projects and exercises |
| `saved` or `library` | Open bookmarks or references |
| `theme` | Browse and filter color schemes |
| `:colorscheme gruvbox` | Apply Gruvbox Dark |
| `theme gabe` or `:colorscheme monokai-astro` | Apply Gabe’s Theme using the custom Monokai Astro colors |

The header swatches open the same picker. Use arrow keys or hover to preview, Enter or click to apply, and Escape to cancel. Type a color scheme name or filter by `light` or `dark`. Colors are UI adaptations with text adjusted for legibility. The selection draws on [Dotfyle's Neovim theme list](https://dotfyle.com/neovim/colorscheme/top) and the [Catppuccin palette](https://catppuccin.com/palette/).

Gabe’s Theme uses a fixed copy of the Neovim Monokai Astro palette. It maps Spectrum green to actions, cyan to links, yellow to selected labels and inline code, purple to exercise codes and counts, and orange to shortcuts and reading labels. Pink marks small navigation cues, carets and alerts.

Use **Copy link** in a lesson to share its permanent URL. Existing URLs such as `/#4e` still resolve to the original exercise, even when its display code changes. Guest progress, the selected path and colors belong to the current browser origin. Import guest progress from the account menu after signing in.

## Knowledge checks and review

Questions are stored by project in `questions/`. The static build joins each set with the explanation and citations from the matching Markdown concept. The site loads only the selected lesson’s questions until Review opens. Follow the [authoring guide](../CONTRIBUTING.md#knowledge-checks) and [specialization plan](../ROADMAP.md).

Ratings are keyed by exercise slug, concept key and question position. Missed and uncertain answers return in one and two local calendar days respectively. Successful recalls start at three days and double to a maximum of 60. The daily list prioritizes due work and varies topics. It falls back to the first exercise for new learners. Extra practice and in-lesson ratings do not consume the daily goal.

## Cloudflare operations

[oser.cc](https://oser.cc/) is the canonical production domain. The previous workers.dev origin remains available for guest progress migration. The two origins share D1 but use separate cookies and browser storage. Preserve the existing Worker name, D1 bindings and browser storage keys during brand changes. For an independent deployment, replace the custom domain, canonical site URL and origin, and remove the previous host from the allowlist.

The Worker serves same-origin API calls under `/api/`. Astro outputs static files in `dist/`. Each environment has its own D1 database, secret and rate-limit bindings. The Worker’s generated catalog restricts comment threads to actual exercises. Only username and password are requested. Better Auth’s username plugin uses a reserved internal email address. Generic auth endpoints are not exposed.

| Command | Effect |
| --- | --- |
| `npm run cf:dev` | Serve the complete site with local D1 |
| `npm run cf:check` | Build and dry-run production without publishing |
| `npm run verify` | Check types, exports, Worker packaging, questions, migrations and tests |
| `npm run deploy` | Verify and publish production with existing bindings and secrets |

Pull requests run with local D1 and no deployment credentials. For a separate installation, create two D1 databases, replace both database IDs and origins in `wrangler.jsonc`, and use separate rate-limit namespace IDs. Store a distinct random `BETTER_AUTH_SECRET` for each Worker through Wrangler secrets. Never commit a secret or use a local secret for a remote environment. Generate bindings with `npx wrangler types --include-runtime=false` after configuring the local variables.

For a release, check the Cloudflare account with `npx wrangler whoami` and set `CLOUDFLARE_ACCOUNT_ID` if needed. Apply additive migrations to staging with `npx wrangler d1 migrations apply DB --remote --env staging`. Run `npm run verify`, then `npx wrangler deploy --env staging`. Test staging with `node scripts/api-smoke.mjs https://YOUR-STAGING-HOST`. This creates temporary public test comments, so keep the full smoke test on staging. Check both a guest and a signed-in session before applying production migrations and running `npm run deploy`.

Review versions with `npx wrangler deployments list --env production`. Use `npx wrangler rollback <version-id> --env production` for an application rollback. This does not revert data. Keep older versions compatible with new schema changes. The production asset directory must remain `dist/`.

## Comment moderation

Comments are plain text. Authors can delete their own messages. Signed-in readers can report comments. Reports never remove content automatically. Use the private D1 console to review reports.

```sql
SELECT c.id, c.exercise, u.username, c.body, COUNT(*) AS reports
FROM reports r JOIN comments c ON c.id = r.comment_id
JOIN user u ON u.id = c.user_id
GROUP BY c.id ORDER BY reports DESC;
```

Verify a moderator’s identity privately, then insert their immutable user ID into the `moderators` table in the intended environment. There is no automatic first-user administrator. Moderators can delete comments in the exercise UI. Remove their row to revoke access. Resolve dismissed reports by clearing the corresponding rows in `reports`. Removing a comment also removes its reports. Do not copy user records or complaints into public issues.
