# Systems Engineering Roadmap

[Explore the roadmap](https://systems-engineering-roadmap.gabrielmsampson.workers.dev/) · [Read the curriculum](systems-engineering-roadmap.md) · [Contribute to the site](website/README.md)

Learn systems programming by building small, testable programs and combining them into larger projects. Start with Unix tools in C, then work through memory, operating systems, modern C++, concurrency and networking.

## Choose a path

**Foundation** starts with basic programming experience. Follow the 13 projects in order or use the project prerequisites to choose a starting point.

**Specializations** cover networking, Linux kernel and drivers, architecture and optimization, storage and filesystems, distributed systems, Darwin and macOS, and kernel testing and reliability. Shared projects carry progress between tracks.

The site saves progress, bookmarks and theme preferences in your browser on this domain. Clearing site data removes them. You can also download the [Markdown source](systems-engineering-roadmap.md) for offline study in Obsidian.

## Run locally

Use Node.js 26, npm and Python 3.9 or later.

```sh
cd website
npm ci
npm run dev
```

## Contribute

Edit [the roadmap](systems-engineering-roadmap.md) for lessons, paths, book references and indexes. Keep the existing project and build anchors stable so saved links and progress continue to work. Include an observable result and verifiable references for new exercises.

Run `npm run verify` from `website/` before opening a pull request. This checks types, regenerates the Markdown index and ZIP, builds the site, dry-runs the Worker and tests the curriculum. Local work requires no Cloudflare credentials. See the [site guide](website/README.md) for details.
