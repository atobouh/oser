# macOS virtual memory monitor

**Path** — OS and Kernels (optional)

**Environment** — macOS · Xcode\
**Builds on** — [Message broker](../07-broker/README.md) · [Parallel search](../09-search/README.md) · [xv6](../11-xv6/README.md)

Investigate Darwin through a program you own. XNU combines Mach facilities for tasks, threads and memory with BSD interfaces for processes and files. Build a macOS app that reports its own activity and sends small summaries to a helper.

**Before you start** — On macOS list who owns a sample, who formats it and when the display can discard it. Treat a process, a Mach task and a port right as separate things.

**First pass** — Use a Mac for this optional project. The [HTTP server](../N03-http/README.md) gives an optional comparison for event handling.

1. [Inspect Mach-O segments and load commands](M01a.md)
1. [Exchange Mach messages between threads](M01b.md)
1. [Inspect Mach virtual memory regions and page residency](M01c.md)
1. [Monitor pipe input and timers with `kqueue`](M01d.md)
1. [Bound concurrent sample processing with Grand Central Dispatch](M01e.md)
1. [Format samples in a macOS XPC service](M01f.md)
1. [Trace a file read through the XNU kernel](M01g.md)

**[Final project · Combine memory sampling, `kqueue` and Dispatch in a macOS monitor](M01-final.md)**

**Read and investigate** — Trace a BSD operation into [XNU][@github-xnu] and compare its ownership boundary with [the character device](../K02-module/K02c.md) when available. Compare a memory spike in Instruments with the exact sample and helper latency recorded by your app.

<!-- Generated source links · npm run knowledge:sync -->

[@github-xnu]: https://github.com/apple-oss-distributions/xnu
