# Desktop app: UI research and three patterns

Proposal for an offline desktop edition of OSER. The images are static mockups. Progress and review counts in them are sample values.

## What the research says

| Finding | Design rule | Source |
| --- | --- | --- |
| Deferring secondary features makes software easier to learn. More than two levels of disclosure loses people. | One main action per screen. Notes, memory and history sit one click away. | [NN/g: progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) |
| Recognizing a visible option is easier than recalling it. | Label the next step. Keyboard shortcuts appear beside buttons. | [NN/g: recognition and recall](https://www.nngroup.com/articles/recognition-and-recall/) |
| Splitting attention between separate sources adds load. | Keep the task, code and result on one screen. | [Split-attention literature review](https://dergipark.org.tr/tr/download/article-file/160810) |

## What comparable products do

| Product | Worth borrowing | Worth avoiding |
| --- | --- | --- |
| [Svelte tutorial](https://svelte.dev/tutorial) | Reading on the left, editor and result on the right | A long introduction pushes the task down |
| [Boot.dev lesson](https://www.boot.dev/lessons/6be4c2a9-32ce-4e44-b400-e979d8e2462c) | A small progress indicator and previous/next | Game currency icons compete with the lesson |
| [roadmap.sh](https://roadmap.sh/computer-science) | The whole field visible as a map | Many equal boxes do not say what to do next |
| [Exercism track](https://exercism.org/tracks/rust) | One clear primary button | Its public track page is a landing page, not a place to resume |

The current Workshop puts files, editor, build output, input and toolbar icons on screen together. That suits someone who knows it. A first visit gets little direction about what to do.

## Pattern 1: Trail and Guided Bench (recommended)

Home answers "what do I do next?". The exercise screen walks through Understand, Build, Check, Remember.

![Home with a continue card and the Foundation trail](1a-trail-home.png)
![Exercise screen with task, editor and check results](1b-guided-bench.png)

Cost: only some exercises ship with automatic checks (the Unix commands today). The others need a "mark as done" step in place of Check.

## Pattern 2: Atlas

The curriculum is a map. Select a project to see its exercises.

![Map of the curriculum with a project inspector](2-atlas.png)

Cost: beautiful for orientation, weaker for daily work. It needs a list view for keyboard and screen reader users, and the layout must be maintained as projects are added.

## Pattern 3: Field Manual

A book. Contents on the left, the lesson in the middle, concepts and recall questions in the margin. The editor opens on demand.

![Book layout in a light theme](3-field-manual.png)

Cost: best for reading, but code is one step removed from the instructions unless the editor opens as a split.

## Comparison

My judgement from the research above. None of these has been tested with learners.

| | Trail and Bench | Atlas | Field Manual |
| --- | --- | --- | --- |
| Knowing what to do next | Strong | Medium | Medium |
| Seeing the whole field | Medium | Strong | Weak |
| Long reading | Medium | Weak | Strong |
| Build effort | Medium | High | Low to medium |

A good mix is Pattern 1 as the app, with the Field Manual's typography for its reading column. The Atlas can come later as a second home view.

## Making it an offline desktop app

- **Shell: Electron.** The compiler's threads need a cross-origin isolated page. Electron ships the same Chromium engine everywhere. Tauri is smaller, but [its default macOS origin does not allow isolation](https://github.com/PDFCraftTool/pdfcraft/issues/201).
- **Bundled:** curriculum, quizzes, the existing Astro and Svelte UI, and the compiler. `playground.js` and `playground.wasm` (about 32 MB) on oser.cc matched the checksums in `lab/core.mjs` on 2026-12-24.
- **Not verified yet:** the Rust toolchain download failed from the build machine, and the man page pack and compiler have not been run inside a desktop shell.
- **Needs internet:** most cited readings are external links. Accounts, sync and comments would be left out.
- **Credit and licenses:** code is MIT and learning material is CC BY 4.0, so keep the credit to Gabriel Sampson and OSER contributors. I found no license covering the CORE compiler files. Ask Gabe or Robert Vandrovec before giving the app to anyone else.
