# Contributing to OSER

Try an exercise and tell us where you got stuck. A precise correction to one sentence is a useful contribution.

## Edit a lesson

1. Select **Edit this page** below the lesson. On GitHub, edit the Markdown and use **Preview** to read it.
2. Describe what changed and why. Submit a pull request from your fork or branch. GitHub runs the checks automatically.
3. For a technical correction, give a small example or cite a specific reference. Keep complete project solutions out of the lesson.

You can also [file an issue](https://github.com/sampsn/oser/issues/new/choose) or [discuss a larger change](https://github.com/sampsn/oser/discussions). For sensitive reports use [private reporting](SECURITY.md).

## Where to edit

| Change | Source |
| --- | --- |
| Foundation and specialization membership and order | [Curriculum directory](curriculum/README.md) |
| Getting started | [Guide](curriculum/guide.md), [prerequisites](curriculum/prerequisites.md) and [toolchain](curriculum/toolchain.md) |
| Project goal, prerequisites and exercise order | The project README, for example [Unix tools](curriculum/01-unix-tools/README.md) |
| Shared explanation, experiment or prerequisite | [Topic files](knowledge/topics/) and [examples](knowledge/AUTHORING.md) |
| Reusable web address or optional learning goal | [Source registry](knowledge/sources.md) or [goal files](knowledge/goals/) |
| Exercise, local examples, questions and reading | The exercise file, for example [the echo exercise](curriculum/01-unix-tools/01a.md) |
| Reference lists | [Books](curriculum/books.md), [techniques](curriculum/techniques.md) and [DSA](curriculum/dsa.md) |
| Workshop, Docs or reader layout | [Frontend](src/), [architecture](docs/architecture.md) and [local preview](site/README.md) |
| Compiler integration and local tools | [Workshop runtime](lab/README.md) and [editor](src/ide/editor/) |
| Accounts, discussion or sync | [Worker](worker/) and [API tests](site/api.test.mjs) |

## Writing for learners

Assume basic programming experience. Explain a term when an exercise first needs it. Describe a concrete program, an observable result and a useful boundary on the work. Leave implementation decisions to the reader.

For example, “Implement the command” leaves output ambiguous. “Print the arguments separated by one space and end with a newline. With no arguments, print just the newline” gives the learner a testable target.

Give the book edition in the index and the chapter or section in the lesson. Link directly to freely readable material. Distinguish standard language behavior from compiler, architecture and operating system conventions. For a review question, test a decision or prediction. Keep it beside the relevant concept and use the existing disclosure format for the answer.

For a wording change, leave the hidden use key and generated link definitions intact. For a new application, shared correction or new URL, follow [the short editing examples](knowledge/AUTHORING.md). The same Markdown supplies the reader, Workshop and downloads.

## Changing the sequence

Use descriptive lowercase folder and file names with hyphens. For example, a new project in `curriculum/dns/` would have a `README.md` at `/dns/` and an exercise named `resolver.md` at `/dns/resolver/`. Write plain titles. Keep file names stable when changing a title.

Link the project from [the roadmap](curriculum/README.md) in reading order. A shared project can appear in several paths. In its README, put each exercise on its own line starting with `1. `. Markdown and the site number them automatically. Leave a blank line before the separate final project.

```md
1. [Parse a query](query.md)
1. [Resolve a name](resolver.md)

**[Final project · Build a caching resolver](cache.md)**
```

Move links to change the order. Review prerequisites, study paths and indexes when adding material. In the DSA and techniques indexes use link text such as `DNS · resolve a name`. The website displays the current exercise number next to the project name. Use relative Markdown links throughout so the material works on GitHub and offline.

## Working locally

Use Node 24 with npm and Python 3 on macOS, Linux or WSL. Fork the repository, clone your fork and create a branch for one change. Install dependencies with `npm ci --ignore-scripts`.

| Task | Command |
| --- | --- |
| Edit and preview Markdown in the standalone Directory | `npm run dev` |
| Use the Workshop, docs, compiler and local accounts | `npm run workshop` |
| Refresh source links and coverage after shared edits | `npm run knowledge:sync` then `npm run knowledge:report` |
| Check Astro, Svelte and Worker types | `npm run check` |
| Check content, exports, redirects and the local API | `npm test` |
| Build the Workshop and run its tests without fetching compiler assets | `npm run test:workshop` |
| Run runtime tests including offline manuals and Rust | `npm run workshop:build` then `npm run test:lab` |

The Workshop preview serves a static build. Restart `npm run workshop` after a source change. It uses a disposable local database. Each build replaces `dist/`, so finish one before starting another.

## Before submitting

Keep the change focused. Include the reason and how you checked it. For a UI change, include relevant screen sizes and any keyboard steps. For changes to the editor or sync, try a fresh session and an existing exercise. Tests and screenshots should use disposable data. Never include credentials, book PDFs, local build captures or private addresses.

If you discover an account or privacy issue, follow [SECURITY.md](SECURITY.md). See [maintenance](docs/maintenance.md) for review and release procedures.

## Licensing

Submit only work you have the right to share. Contributions to the curriculum and knowledge base use [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Original code and developer documentation use the [MIT License](LICENSE). Preserve third-party notices.
