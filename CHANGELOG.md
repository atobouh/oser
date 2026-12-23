# Changes

## Workshop launch

- Open the roadmap alongside a browser editor for C, C++, Zig and Rust. Read the same exercises as standalone docs or download the Markdown.
- Follow Foundation, seven specializations, language practice and career paths. Concepts, sources and quizzes link back to shared material.
- Use Daily Review, history, notes, tests, snapshots, memory traces, linked man pages and a device-local PDF reader.
- Sync files, notes, progress and review history across signed-in devices. Existing account and discussion IDs carry over.
- Run the full Workshop locally from a clean checkout with `npm run workshop`. CI checks both the Directory and Workshop.

## Accounts and exercise comments

- Sign in with an existing OSER account or register with a username and password. You can change your password, sign out and delete your account.
- Read public comments on each exercise. Signed-in readers can post, report comments and remove their own posts. Moderators can remove comments.
- Earlier discussion IDs and account records are preserved. At that point, progress sync and scheduled review were paused.

## Astro and Svelte

- Astro builds the static pages and offline downloads. Svelte renders the project lists and navigation at build time. The Directory keeps its layout, URLs and Markdown curriculum.

## Static Directory

- Lessons, review questions and references now live together in [curriculum](curriculum/README.md). Edit any page on GitHub directly from the site.
- OSER uses simple HTML, a light and dark mode, native disclosure lists and downloadable Markdown and ZIP editions.
- The interactive Workspace, accounts, sync, scheduled review and comments are paused. Existing account records are retained separately. See [privacy](PRIVACY.md).
- Project links in the guide, books, techniques and DSA indexes use relative Markdown paths. Older shared exercise links resolve to the new pages.
