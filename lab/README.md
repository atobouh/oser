# Workshop runtime

[How the app fits together](../docs/architecture.md) · [Local development](../site/README.md) · [Release checklist](../docs/maintenance.md)

## Run the Workshop

Use Node 24, npm and Python 3 on macOS, Linux or WSL. From the repository root run

```sh
npm ci --ignore-scripts
npm run workshop
```

Open [the Workshop](http://127.0.0.1:4334/). The first build downloads the reviewed public compiler pair, Linux manual pack, Rust toolchain and analyzer from oser.cc. [The downloader](runtime.mjs) checks the SHA-256 pins in [core.mjs](core.mjs) and [runtime.json](runtime.json) before copying files to `dist/`. The cache is under `node_modules/.cache/oser-workshop/`. A later `npm ci` clears that cache. A mismatch stops the build. Keep the pins tied to the reviewed release.

The local API uses an in-memory database. Local accounts disappear when the server stops. Browser storage can survive a restart, so use sample data. Port 4334 is the default. Set `PORT` to select another local port.

| Command | Result |
| --- | --- |
| `npm run workshop:build` | Build the app and prepare public runtime assets without starting the server |
| `npm run lab:preview` | Serve an existing Workshop build |
| `npm run test:workshop` | Build the pages and run editor, content, storage and intake checks without fetching the runtime |
| `npm run test:lab` | Run all Workshop tests, including the manual, analyzer and real Rust execution, after `npm run workshop:build` |
| `npm run lab:build` | Maintainer build using the reviewed original CORE pair, manual sources and Rust build tools |

All builds write to `dist/`. Finish one before starting another.

## Reading local books

Open a citation or use **Books → Attach PDF**. The copy, last page and calibration live in a device-only IndexedDB shelf per account. Replacing or removing the file clears both settings. Text selection, Find, internal links and continuous scrolling use the PDF.js viewer, loaded on demand. No PDF bytes or search queries are sent to the sync API.

The reader uses the section bookmark when available. Otherwise it looks for printed page labels or repeated page numbers in the first 48 pages. For an unnumbered scan or a different edition, navigate to any page with a known printed number. Open **Pages** beside the page box, enter the printed number and select **Set**. A manual adjustment takes priority for printed citations. A PDF without searchable text needs an OCR pass outside OSER for Find to work.

## Maintainer workflow for compiler upgrades

Run `npm run lab:inspect` in this worktree and open [the local inspector](http://127.0.0.1:4391/) on the same Mac. Enter the complete HTTPS address in the masked field. Use the final address after any redirects to another hostname. Keep that address out of chat, shell commands and tracked configuration.

The inspector makes read-only requests from the Mac without forwarding browser cookies. It follows same-origin redirects and looks for static references to scripts, styles, workers and WebAssembly. It does not execute the downloaded code. Dynamic URLs, custom base paths and login-protected assets may require a separate integration plan. A match on exported names alone does not establish runtime compatibility.

The latest summary is in `node_modules/.cache/oser-inspection/report.json`. It includes file types, byte counts, interface checks and a byte comparison with the current `dist/playground.js` and `dist/playground.wasm` when available. Only the summary is intended for review. Each scan replaces the previous summary.

Raw files are discarded by default. Opting in keeps numbered binary files in a private directory under `~/Library/Caches/OSER/inspections/`. They may contain private URLs even when the literal hostname check is negative. Keep these files out of repositories, prompts, logs and public builds. The inspector never replaces the Workshop compiler or deploys anything.

### Compare a retained update

Run `npm run lab:compare -- build-XXXXXX` from the worktree you want to compare against. Use the random folder name displayed by **Fetch and compare**. Keep the private address out of this command. The comparison reads the numbered files locally. It prints only counts, sizes, flags and names already used by Workshop. It never imports a downloaded script or instantiates the compiler.

- The original standalone HTML in `IDE_COMPILER` is optional. Its inline scripts and styles are compared separately. The Workshop UI lives in Astro and Svelte, so changes there need individual review and porting.
- The JavaScript bridge and WASM are compared against the current local `dist`. Make sure that build represents your intended baseline. The comparison flags missing dependencies on the Playground class, changes to its method declarations, and changes to WASM import and export names and kinds. A changed method can be a harmless formatting edit. A matching name can still hide a behavior change.
- Check the original scan for missing files, redirects, external references or a private hostname. A partial scan is inconclusive. Keep the matching JS and WASM together as one candidate. Review additional assets and any network requests before running a candidate in an isolated local preview with disposable workspaces.
- Before promoting a reviewed pair, verify compiler startup, C/C++/Zig builds, diagnostics, completion, stdin, cancellation, file round trips, tests and memory tracing. Check Rust's shared filesystem as well. Retain the previous pair for rollback. The inspection and comparison commands never modify the running site or publish files.

### Try a reviewed compiler pair locally

1. Start with a current Workshop build (`npm run lab:build`). Inspect the private site with **Keep a private copy** checked. Compare that scan as described above. Check the source of the update before testing. The trial **executes the retained JavaScript and WASM in your browser**.
2. Run `npm run lab:trial -- baseline` for the current compiler, or `npm run lab:trial -- build-XXXXXX` for a specific retained scan. Each command prints a local checks URL on a fresh port. The trial requires exactly one JavaScript bridge with the existing Workshop interface and one valid WASM file. It serves them from memory. The donor HTML, CSS and other files stay outside the app.
3. Open the checks URL. Compare the required results with baseline. The optional checks probe formatting, inlay hints and reference search directly. Use **Open Workshop with this compiler** to try the current Svelte UI with this pair. The trial blocks account API requests and uses a separate browser origin. Use disposable inputs only. Stop the trial with Ctrl+C. Browser storage may persist after closing it.
4. Leave staging pinned until a release has been reviewed. Never commit a retained scan. Ask the compiler maintainer for a redistributable release containing the matching bridge and WASM, a build ID, both file digests and a short list of API changes. Keep that pair together for deployment and rollback. Port standalone editor features separately so roadmap, accounts, Rust and workspaces continue using the same UI.

### Prepare the pinned Workshop compiler

The Svelte Workshop uses the reviewed CORE editor in `src/ide/editor/` with OSER’s account, exercise and workspace APIs. The editor UI and notices are source files. The build never loads a live upstream page. The standalone preview at compiler.oser.cc can change independently.

Use `npm run lab:core -- build-XXXXXX` with the matching retained scan. The command checks both SHA-256 digests from `lab/core.mjs` before storing the bridge and WASM in the ignored `.study/core/<build ID>/` directory. Without a scan, place the matching `playground.js` and `playground.wasm` from the maintainer’s release in that directory. Keep each reviewed pair and its notices available for rollback.

`npm run lab:build` and `npm run lab:stage` require that pair by default. The build checks the original pair, applies a Firefox workaround to the Clang resource sender in memory and checks the patched JS digest. Staging rechecks the built bytes before packaging. When upgrading CORE, test a cold C and C++ run alongside formatting in Firefox. Remove the workaround and its separate digest once the upstream sender leaves the port open for the receiving worker to close. For a new release, review the editor changes, update the pin and test the pair together first. For local comparisons only, `OSER_CORE=original` selects the old runtime from `IDE_COMPILER` or the sibling `IDE Compiler` folder. Use the matching older editor revision for that comparison.

## Workspace tools

- **Notes**, **Memory** and **Snapshots** share the resizable pane on the right. Toggle them with the three icons beside the editor tabs. Drag the divider or focus it and use the arrow keys. Double-click or press Enter to reset its saved size. On narrow screens the pane moves below the editor.
- **Tests** sits alongside **Build** and **Output**. Switching console tabs keeps the results, and editing the draft marks them outdated. Each run checks the current main file against the active exercise’s cases. Built-in cases cover seven Unix commands and the combined suite. Expand a row to see exact output, whitespace, stderr and exit status. The copy exercise also compares the destination file. Add custom cases on any exercise. Cases use fresh copies of the virtual files and leave progress unchanged. Execution stops after five seconds per case.
- **Search** opens with Cmd/Ctrl+K, or Space twice in Vim normal mode. Search commands, exercise titles and paths, projects, notes, files and local man pages. Try `memviz` or `printf(3)`. Use the arrows or Ctrl+N/P, Enter and Escape.
- **Memory** replays a C program compiled with temporary probes in WebAssembly. Start with the pointer demo or select your main file. Stepping highlights the active line directly in the editor. The demo opens in its own read-only tab. Edit the main file and use **Trace again** to refresh values. The slider shows the steps before return and after declarations and expressions in braced blocks of main. The replay covers common initialized locals and direct malloc, calloc, realloc and free calls. Complex declarations, macros, ownership transfers via library calls and concurrency can give incomplete results. Probes can change addresses and timing. Trace limits are 120 steps, 16 locals, 16 blocks and 24 bytes per object.
- **Snapshots** stores named versions of the main file. Compare a version with the current draft or another saved version. The diff updates as you type. Restore automatically saves a copy of the draft first. Snapshots and custom cases use device-local IndexedDB scoped by account, exercise and language. They stay outside account sync.
- **Notes** adds Markdown preview. Insert a link with the chain icon or type `[[unix/cat]]` or `[[unix/cat|my label]]`. A link opens an existing note for reference, or navigates to the exercise if no note exists. Click a reference such as `printf(3)` to open the manual. Use the code icon to embed the selected snippet or the main file. Markdown uses the existing note storage and sync path.

## Layouts

Astro generates one route per exercise and layout through [Studio.astro](../src/ide/Studio.astro). Each route mounts [Workbench.svelte](../src/ide/Workbench.svelte) with a shared Svelte session for navigation, progress and drafts. The project tree, roadmap, resources, notes, account and comments share this session with the editor. The [editor modules](../src/ide/editor/) handle CodeMirror documents, Vim, language services, WASM workers and console updates. Changing exercises preserves the running editor instance. There is no runtime HTML rewriting.

- [Split](http://127.0.0.1:4334/split/unix/echo/) keeps the site in the left pane with the compiler running beside it. **Browse roadmap** opens a searchable tree of prerequisites, projects, specializations, languages and references. Select a career path to see its projects in order. **Docs** opens the same material in a standalone reading view. GitHub, theme, settings and account controls are in the top bar. **Overview** shows the project, **Exercise** restores the current lesson, **Discussion** opens its comment thread and the pencil icon beside the editor tabs opens your exercise notebook. Browser Back and Forward also navigate the pane.

  Use **Collapse roadmap** beside the header divider to give the IDE the full workspace. **Expand roadmap** restores the current view, pane size and reading position. **Browse roadmap** also reopens the pane. The tab remembers whether the pane is collapsed across reloads.

  Drag the solid divider anywhere, including the header, or focus it and use the arrow keys. Home and End go to the limits. Double-click or press Enter to reset. On narrow screens drag vertically. The tab remembers each orientation separately across reloads.
- [Tabs](http://127.0.0.1:4334/tabs/unix/echo/) uses a lesson and editor tab, with the roadmap pinned on wide screens.
- [Guided](http://127.0.0.1:4334/guided/unix/echo/) shows one step at a time. Jump to any step from the step title, expand the prompt, or open the complete lesson with the document icon.

All three layouts share the same workspaces. Each new core exercise and final project starts with just `main.c`, containing the standard I/O include and an empty main function that returns zero. Arguments and standard input start blank. The first four Unix exercises offer **Use input** for loading sample data.

The IDE keeps each exercise’s language drafts, arguments, input, runtime files, notes and completion mark in IndexedDB under its stable discussion ID. Signed-in work syncs to a private account. Guest work stays in this browser profile. When signing in you can copy guest records into an account. Existing cached account records take precedence during import. The original guest copy stays available on sign-out. Scratch examples, editor preferences and layouts stay on the device.

Open the IDE sidebar and expand **Examples** at the bottom of Files to try a sample in a temporary workspace. **Return to exercise** restores your code and files. Reloading discards example edits.

Choose **Editor settings → Vim** to use Space as the leader key. In Normal or Visual mode, press `Space` then `e` to open or close the file explorer. Press `Space` then `/` to toggle comments on the current line or selection. Press `Esc` to cancel a pending sequence. To assign a leader shortcut, select an action's shortcut in Vim settings, press `Space`, then press an unmodified key such as `b`. Clear all Space sequences to restore Vim's default single-space motion. Vim shortcuts apply across exercises in this browser.

The explorer starts on the current file. Use `j` and `k` to move down and up, `gg` and `G` to jump to the first and last rows, and `h` and `l` to collapse or enter folders. `Enter` toggles a folder or opens a file and focuses the editor. The tree stays visible when docked. Press `Esc` or `q` in the tree to close it without switching files.

Press `Cmd+S` or `Ctrl+S` in either editing mode to save the current file to its workspace. Vim's `:w` and `:write` use the same save action. Example edits stay temporary. To export a copy to your computer, choose **Download** from the file's actions menu.

## Notebook and learning paths

The **Notes** icon in the editor toolbar opens a numbered, wrapping notebook in the right pane. The roadmap, files, source editor and console stay available. Resize Notes by dragging its divider or using the arrow keys and double-click to reset. The tab remembers the width. Close the pane with the pencil icon or its close button. On narrow screens, Notes sits below the editor. If space is tight, the console folds away until you run code, reopen it or close Notes. Notes follow the editor’s Vim setting and autosave as you type. **All notes** searches across projects and opens older notes as read-only references. **Current note** returns to the current exercise. Clear a note to remove it.

[Beginner prerequisites](http://127.0.0.1:4334/split/unix/echo/?read=%2Fprerequisites%2F) has checkpoints for learning basic programming, C, the shell, debugging and version control. [Browse roadmap](http://127.0.0.1:4334/split/unix/echo/?read=projects) also includes optional Rust, Zig and C++ tracks. Each has two exercises and a final project. The first visit opens the matching language. Reopening the exercise restores the last language and draft. Find them under Languages.

## Rust runtime

Use the language button next to Check to select Rust or open [the first Rust exercise](http://127.0.0.1:4334/split/rust-practice/longest/). Try **Files → Examples → Hello, Rust**, then **Run**. **Return to exercise** leaves the scratch example behind. Use the same language menu to select the C or C++ standard.

The [Weblings toolchain](https://github.com/AngelOnFira/weblings) builds Rust 2024 programs for [wasm32-wasip1](https://doc.rust-lang.org/rustc/platform-support/wasm32-wasip1.html). A separate browser worker uses [browser_wasi_shim](https://github.com/bjorn3/browser_wasi_shim) to run the compiler and program with separate in-memory filesystems. Compilation and analysis run on the device. The compiler reads only `main.rs` and its standard library. Runtime files, arguments, standard input, output, Check, Run and Stop work in the editor. This experimental back end is single-threaded. Cargo and third-party crates are unavailable. Stop terminates the worker. It also releases memory after two idle minutes.

The first `npm run lab:rust` uses Node 24+, curl and tar to fetch the two archives pinned by [Weblings](https://github.com/AngelOnFira/weblings/blob/main/artifacts.lock), check their SHA-256 digests and compress the browser assets. This takes several minutes once. The build stages artifacts from `node_modules/.cache/oser-rust`. The browser only requests the compiler and libraries when using Rust. The Brotli responses total about 26 MiB (10,800,730 bytes for the compiler and 16,429,450 for the standard library). It caches those responses separately from the original C/C++/Zig compiler.

Rust language support uses [rust-analyzer-wasm](https://github.com/CGMossa/rust-analyzer-wasm) at `f114e02` and the Rust 1.95 standard library sources. The service runs in its own worker on first use. Its compressed engine and library sources add about 8.4 MiB to that first request. It releases memory after two idle minutes. Rust uses the editor’s existing completion, signature, hover and definition controls. Library jumps open an excerpt from the packed sources. Compiler diagnostics still come from rustc.

The first `npm run lab:analyzer` needs Git, stable Rust via rustup with `rustup target add --toolchain stable wasm32-unknown-unknown`, a native linker, gzip, curl, tar and shasum. The script builds wasm-bindgen CLI 0.2.120 in the build cache if that version is unavailable. This can take several minutes. The source changes in `rust/analyzer.patch` expose cross-library definitions and skip unused highlighting work during edits. The browser loads only the compressed build outputs. Compiler and analyzer binaries stay out of Git.

Run `npm run test:lab` after building to verify the practice routes, local manual and real Rust checks and executions.

## Vim navigation

In Normal mode, `gd` jumps to a definition and `Alt+Left` returns. `[d` and `]d` move to the previous and next diagnostic, wrapping through errors and warnings in source order. Press `Space l d` for the messages on the current line or `Shift+K` for symbol information. Move the cursor or press `Esc` to dismiss either popup.

Press `Space m` or run `:Man` on a symbol to open its manual in a read-only tab. You can also name an entry directly. For example, `:Man printf` opens the C function, `:Man 1 printf` opens the shell command, and `:Man 2 read` opens the system call. Lookup checks sections 3, 2, and 1 before sections 7, 5, 4, and 8.

Click a man-page link in the roadmap to open the same tab at the linked section and keep your place in the lesson. Cmd-click or Ctrl-click opens the original website.

Inside a manual, click an underlined reference or press `Enter` on it to follow it. Use Vim motions and `/` to navigate. `Ctrl+O` steps back through the pages you opened, restoring the cursor and scroll position on each one. Press `q` from any page to return to your original buffer and clear the manual history. References outside the local collection appear as plain text.

## Local manual

The first lookup loads the whole reference from the preview server. The browser caches its compressed data separately from exercise files. Later lookups work offline while the IDE is open. No symbols or code are sent to an external service. Clearing site data also clears the cached reference.

The pack contains sections 1–5, 7, and 8 from [Linux man-pages](https://www.kernel.org/doc/man-pages/), plus [Debian manuals](https://manpages.debian.org/trixie/) including GNU coreutils and liburing. It also includes selected POSIX, Apple XNU, OpenSSL, and CMake manuals. Local copies can differ from the latest online editions. Some interfaces are unavailable in the compiler's WASI environment. Run `:Man credits` for sources and notices.

`npm run lab` builds the pack after Astro. To regenerate just the manual after a site build, run `npm run lab:manual`. The first build uses Python 3, curl, ar and mandoc. It downloads the archives pinned in `manual/sources.json`, verifies their checksums and reads only documentation. Subsequent builds reuse the local cache in `node_modules/.cache/oser-man`.

Run `node --test lab/manual/test.mjs` after building to check the offline index and the manual links in the rendered roadmap.

## Preview limits

The compiler builds the pinned main file. Other files are available to the running program as data. Native system calls, kernel work, toolchains and VM exercises still need the environment specified in the lesson.

## Staging and account sync

Open [the staging IDE](https://systems-engineering-roadmap-staging.gabrielmsampson.workers.dev/). The homepage shows the roadmap menu alongside the editor. **Start here** opens the first exercise. The history button lists recent exercises. **Continue** returns to the last exercise you worked on. Browsing a different exercise keeps your previous work in place. Direct exercise links still open the brief. Create a staging account and edit a note or file, then wait for **Synced**. On another device, sign into the same staging account and open that exercise. A tab that is already open checks for changes when it regains focus and offers **Reload**.

The Worker authenticates each request using the existing session. It stores a separate revision for each exercise’s note, completion mark, set of source drafts and runtime file tree. Pending writes persist locally and retry after reconnection. If another device edited the same item, choose **Keep this device** or **Use account version**. The choice applies to that entire item. Limits are 1.5 MB per serialized item and 20 MB per account, including base64 encoding for binary files. Changes over the limit remain local. Bring the same device back online and wait for sync before clearing browser data.

`npm run lab:stage` builds a separate upload directory and generates a staging-only Wrangler configuration. It splits the gzip-compressed C/C++/Zig compiler into two static assets. The Worker streams these as a single response. It also preserves Brotli encoding for the Rust toolchain. The staged headers enable cross-origin isolation, allow the hashed Astro bootstrap scripts and keep the preview out of search results.

For a staging release, verify the target database and pending migrations, apply any new staging migrations and deploy with the IDE catalog enabled.

```sh
npm run lab:stage
npx wrangler d1 migrations list DB --remote --cwd worker --env staging
npx wrangler d1 migrations apply DB --remote --cwd worker --env staging
OSER_LAB=1 npx wrangler deploy --cwd worker --config wrangler.ide.json --env staging
```

See [the migration measurements](BENCHMARK.md) for the paired local browser runs.

## Production release

Use the same reviewed CORE pair and source tree as staging. The public Worker serves the Workshop, reference docs, downloads, compiler and API on `oser.cc/*`. Pages stays behind it for rollback. The standalone compiler subdomain has its own deployment.

For a new build, run `npm run lab:production`. To promote a tested `npm run lab:stage` build, leave `dist/` untouched and run the following from the repository root. Check the database, routes and pending migrations before applying any changes. Skip the migration command if none are pending.

```sh
node lab/stage.mjs --production
OSER_LAB=1 npx wrangler deploy --cwd worker --config wrangler.ide.production.json --env production --dry-run
npx wrangler d1 migrations list DB --remote --cwd worker --env production
npx wrangler d1 time-travel info DB --cwd worker --env production
npx wrangler d1 migrations apply DB --remote --cwd worker --env production
OSER_LAB=1 npx wrangler deploy --cwd worker --config wrangler.ide.production.json --env production
```

Production and staging share the same client bytes. Only staging sends the noindex header. Verify the new stylesheet and script URLs have propagated, then check the homepage, a cold compile, docs, sign-in and workspace sync.

To return to the Pages site, first verify its deployment and then deploy the compatible API alone using `npx wrangler deploy --cwd worker --env production` with the base configuration. Verify that only `oser.cc/api/*` routes to the Worker and that the homepage comes from Pages. A Worker version rollback alone does not restore routes. Leave the additive workspace table intact to preserve user data.
