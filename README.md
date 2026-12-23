# Open Systems Engineering Roadmap

[Open the Workshop](https://oser.cc/) · [Read the docs](https://oser.cc/guide/) · [Browse the Markdown](curriculum/README.md) · [Contribute](CONTRIBUTING.md)

OSER is a project-based map of systems programming for CS students, junior developers and programmers moving closer to the machine. Start at the beginning, choose a specialization or look up the concept you need for a project of your own.

## How the map works

A **project** gives you something substantial to build. Each **mini-project** adds one piece. Its **concepts** explain what to learn and its **sources** point to specific readings.

For example, start with [Unix command-line utilities](curriculum/01-unix-tools/README.md). The [first mini-project](curriculum/01-unix-tools/01a.md) asks you to implement `echo`. Look at how C passes arguments to `main`, read the linked sections, and try printing a few arguments. By the final project you’ll be combining several commands into one program.

- **Getting started** — Check the [prerequisites](curriculum/prerequisites.md) and [development toolchain](curriculum/toolchain.md), then follow [Foundation](curriculum/README.md#foundation) in order.
- **Going deeper** — Explore operating systems, networking, distributed systems, performance, computer architecture, language runtimes or databases. [Career paths](knowledge/goals/) select exercises from the same map.
- **Looking something up** — Browse [concepts](https://oser.cc/topics/), [data structures and algorithms](curriculum/dsa.md), [techniques](curriculum/techniques.md) and [books](curriculum/books.md).

## Study your way

In the [Workshop](https://oser.cc/), keep an exercise open beside the editor. Run C, C++, Zig or Rust in your browser. Try the tests, inspect a C memory trace, take notes or review missed questions. Some projects require your own operating system, tools or hardware.

Guest work stays on your device. Sign in to sync notes, code, files, progress and review history. PDFs you attach to book citations stay on that device. See [Privacy](PRIVACY.md).

Use the [reference pages](https://oser.cc/unix/echo/) with your own tools, or download the [single Markdown file](https://oser.cc/systems-engineering-roadmap.md) or [Obsidian ZIP](https://oser.cc/systems-engineering-roadmap.zip).

## Make a contribution

A clearer exercise, a corrected citation or a better quiz explanation is a good first change. You can [edit a Markdown file](curriculum/) on GitHub without installing anything. For larger ideas, [open a proposal](https://github.com/sampsn/oser/issues/new?template=curriculum.yml) or [start a discussion](https://github.com/sampsn/oser/discussions).

For code changes use Node.js 24, npm and Python 3. From a checkout on macOS, Linux or WSL run

```sh
npm ci --ignore-scripts
npm run workshop
```

Open [the local Workshop](http://127.0.0.1:4334/). The first run downloads and verifies public runtime assets from oser.cc. The preview uses an in-memory local database and requires no Cloudflare login. For a smaller Markdown-only preview use `npm run dev` instead.

See [Contributing](CONTRIBUTING.md) for checks and examples, [architecture](docs/architecture.md) for the folder map and [maintenance](docs/maintenance.md) for releases. Follow the [community guidelines](CODE_OF_CONDUCT.md) and [report security concerns privately](SECURITY.md).

## Credits and license

Created by Gabe Sampson and the OSER community. Robert Vandrovec develops the CORE compiler and editor used by the Workshop. Thanks to Deemonkey, Ben Kyd, Ashwin and everyone who has tried a project, spotted a mistake or helped in chat.

Original software and developer documentation use the [MIT License](LICENSE). Original learning material, including the curriculum, knowledge base and quizzes, uses [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Credit Gabriel Sampson and OSER contributors, link to [OSER](https://oser.cc/) and identify changes when reusing material. Third-party software, manuals, books and comments retain their own terms. See the [bundled notices](src/ide/editor/markup.html).
