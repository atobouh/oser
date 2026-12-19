# Systems Engineering Roadmap (SER)

SER is an Astro, Svelte, TypeScript and Tailwind learning site. Foundation covers 13 projects in three stages. Seven specialization tracks share projects, and Browse lists the entire catalog. Progress belongs to the learner's browser.

## Local development

Run these commands from `website/` with Node 26 and Python 3.9 or newer. The exporter uses only the Python standard library.

```sh
npm ci
npm run export
npm run dev
```

## Curriculum and publishing

Edit `../systems-engineering-roadmap.md` for all public content. The development server reloads after a change to this file. The private interview guide, design preview and planning notes stay outside the site inputs. Publish only the public source and `website/` from the workspace. Local notes and generated archives are ignored at the repository root.

- The Projects section defines the Foundation stages and track membership in order. Repeating the same project in a different track reuses all completed work. Keep the short catalog names consistent across entries.
- Every project and build has a permanent lowercase slug in its HTML anchor. Keep that slug unchanged when revising the heading or display code. The optional `data-legacy` attribute accepts an old numeric browser link and migrates saved progress. Never reuse a previous ID.
- Every build starts with the project code followed by a lowercase letter or a space and `final`. An exercise ending in ` · Optional` stays accessible without gating the next required build. Cross-track prerequisites appear in the overview and as suggested starting points.
- Put book names in italics followed by a middle dot and section. For books without a free full text, leave the references and index title unlinked. Link freely readable books to actual text or the author's open edition. Keep public code, specification and documentation links separate from citations.
- The technique and DSA tables live after the editions list. Pair each build label with the corresponding Obsidian heading link.
- `npm run export` regenerates the standalone reference index and the per-project ZIP. It validates internal destinations in all formats.
- `npm test` checks progression, migration, commands, citations, topic links, palette contrast and export consistency. Run `npm run export` after edits and before testing.
- `npm run check` checks Astro, Svelte and TypeScript. `npm run build` regenerates exports and builds the static site. `npm run preview` serves that output.

## Navigation

Select Foundation, a specialization or Browse. A project opens at its first unfinished required build. All builds remain directly selectable, including optional exercises. Track prerequisites are suggestions for learners with prior experience. The overall count includes optional builds and counts each shared project once. The command prompt accepts only site commands.

| Input | Result |
| --- | --- |
| `open 03` | Resume the LRU cache project |
| `guide` | Read prerequisites, platform setup and portfolio guidance |
| `dsa` | Find data structures and algorithms by topic, category or project |
| `techniques` | Look up techniques and reading by build |
| `open 08` | Resume the C++ systems utility library |
| `open 05e` | Read the polymorphic allocator exercise |
| `open N02 final` | Open the integrated packet analyzer |
| `next` | Open the next unfinished required build in the selected path |
| `/` or Ctrl/Command + K | Search builds and project names |
| `saved` or `library` | Open bookmarks or references |
| `theme` | Browse and filter color schemes |
| `:colorscheme gruvbox` | Apply Gruvbox Dark |
| `theme gabe` or `:colorscheme monokai-astro` | Apply Gabe’s Theme using the custom Monokai Astro colors |

The header swatches open the same picker. Gabe’s Theme uses a fixed copy of the Neovim palette, so it works without any local editor files. Use arrow keys or hover to preview, Enter or click to apply, and Escape to cancel. Type a color scheme name or filter by `light` or `dark`. Colors are UI adaptations with text adjusted for legibility. The selection draws on [Dotfyle's Neovim theme list](https://dotfyle.com/neovim/colorscheme/top) and the [Catppuccin palette](https://catppuccin.com/palette/).

Use **Copy link** in a lesson to share its permanent URL. Existing URLs such as `/#4e` still resolve to the original exercise, even when its display code changes. Progress, bookmarks and color preferences belong to the current browser origin. The progress loader imports existing design study data on that origin. Different ports, domains, devices and browser profiles have separate storage.

## Cloudflare

The production target is [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/). Wrangler serves only `dist/`. The current site uses no visitor accounts, database or runtime secrets. The local and production configurations use the same asset directory.

| Command | Effect |
| --- | --- |
| `npm run cf:dev` | Build and serve locally with the staging configuration |
| `npm run cf:check` | Build and dry-run the production deployment without publishing |
| `npm run verify` | Run type checks, a production dry run and tests |
| `npm run deploy` | Verify and publish to the selected Cloudflare account |

GitHub Actions checks pushes to main and pull requests without deployment credentials. Publishing is a separate maintainer action. From a clean checkout of main, run `npm ci` in `website/`, authenticate with `npx wrangler login`, and check `npx wrangler whoami`. Set `CLOUDFLARE_ACCOUNT_ID` in your shell to the intended account if you belong to multiple accounts. Run `npm run deploy`. Check the site and open a lesson before sharing the URL.

To inspect release history, run `npx wrangler deployments list --env production`. To restore a previously verified release, use `npx wrangler rollback <version-id> --env production`. Never publish the repository root as the asset directory.

If cross-device progress becomes a requirement, the same Worker can serve authenticated API routes under `/api/`. A future D1 binding could store completion and bookmark records keyed by account and stable project or build ID. Keep the current browser-only path available for visitors. No resources or credentials are provisioned by the local checks.
