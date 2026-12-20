# Open Systems Engineering Roadmap (OSER)

[Explore the roadmap](https://oser.cc/) · [Read the curriculum](systems-engineering-roadmap.md) · [Contribute](CONTRIBUTING.md) · [Discuss](https://github.com/sampsn/oser/discussions) · [Report an issue](https://github.com/sampsn/oser/issues/new/choose)

Learn systems programming by building small, testable programs and combining them into larger projects. Start with Unix tools in C and work up to a parallel file search engine and a multi-client TCP server.

## Choose a path

**Foundation** starts with basic programming experience. Ten projects cover C and data structures, processes and virtual memory, interprocess communication, C++ resource management, concurrency and TCP.

**Specializations** cover OS and Kernels, Networking, Distributed Systems and Systems Performance. Compare the work and portfolio examples in the [study guide](https://oser.cc/#guide). Shared projects carry progress between tracks.

## Practice and review

Each Foundation concept has a knowledge check. Try the question, compare your answer with the explanation and reading, then rate how much you remembered. [Daily review](https://oser.cc/#review) prioritizes missed questions and lets you choose one to five questions per day. Reviews never gate progress.

Study as a guest to save progress on this browser. Create a username and password to sync study progress and post public comments. The account menu can import guest progress, change your password or delete the account. Keep your password safe because there is no email reset. See [what the site stores](PRIVACY.md).

You can also download the [Markdown curriculum](systems-engineering-roadmap.md) for offline study in Obsidian. Interactive checks and discussions live on the site.

## Run locally

Use Node.js 26, npm and Python 3.9 or later.

```sh
cd website
npm ci
npm run cf:dev
```

Open [the local Worker](http://localhost:8787/). For fast edits to the curriculum without account features, use `npm run dev`.

## Contribute

Start with [the contribution guide](CONTRIBUTING.md) and [open curriculum work](ROADMAP.md). Edit [the roadmap](systems-engineering-roadmap.md) for lessons, paths, book references and indexes. Keep the existing project and exercise anchors stable so saved links and progress continue to work. Include an observable result and verifiable references for new exercises.

Run `npm run verify` from `website/` before opening a pull request. This checks types, regenerates the Markdown index and ZIP, builds the site, dry-runs the Worker and tests the curriculum. Local work requires no Cloudflare credentials. See the [site guide](website/README.md) for details.

## Licensing

The site code, Worker, scripts and developer documentation use the [MIT License](LICENSE). The original curriculum, exercises, questions, answers and learning indexes use [Creative Commons Attribution 4.0 International](LICENSES/CC-BY-4.0.txt). The same terms apply to the corresponding material in generated exports.

Suggested credit for reused learning material — [Open Systems Engineering Roadmap](https://oser.cc/) by Gabriel Sampson and OSER contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Indicate any changes you make.

Third-party books, linked material, dependencies and user comments are outside these grants.
