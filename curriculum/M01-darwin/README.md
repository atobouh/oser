# M01 · macOS virtual memory monitor

**Path** — OS and Kernels (optional)

**Environment** — macOS · Xcode\
**Builds on** — [07](../07-broker/README.md) · [09](../09-search/README.md) · [11](../11-xv6/README.md)

Investigate Darwin through a program you own. XNU combines Mach facilities for tasks, threads and memory with BSD interfaces for processes and files. Build a macOS app that reports its own activity and sends small summaries to a helper.

**First pass** — Use a Mac for this optional project. Project N03 gives an optional comparison for event handling.

- [M01a · Inspect Mach-O segments and load commands](M01a.md)
- [M01b · Exchange Mach messages between threads](M01b.md)
- [M01c · Inspect Mach virtual memory regions and page residency](M01c.md)
- [M01d · Monitor pipe input and timers with `kqueue`](M01d.md)
- [M01e · Bound concurrent sample processing with Grand Central Dispatch](M01e.md)
- [M01f · Format samples in a macOS XPC service](M01f.md)
- [M01g · Trace a file read through the XNU kernel](M01g.md)
- **[M01 final · Combine memory sampling, `kqueue` and Dispatch in a macOS monitor](M01-final.md)**

**Read and investigate** — Trace a BSD operation into [XNU](https://github.com/apple-oss-distributions/xnu) and compare its ownership boundary with K02c when available. Compare a memory spike in Instruments with the exact sample and helper latency recorded by your app.
