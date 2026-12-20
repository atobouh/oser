# K04 · Linux kernel patch for per-CPU statistics

**Path** — OS and Kernels

**Environment** — ARM64 Linux guest\
**Builds on** — [K02](../K02-module/README.md) · [11](../11-xv6/README.md)

Add a read-only report to Linux. Make it possible to build the kernel with or without the feature. Package the code and its test as changes another developer could review.

**First pass** — Prepare reviewable patches and reproduce an existing regression. Optionally try [K04b](K04b.md) after booting K04a.

- [K04a · Build and boot an ARM64 Linux kernel in QEMU](K04a.md)
- [K04b · Trace ARM64 exceptions and interrupts in QEMU · Optional](K04b.md)
- [K04c · Read Linux CPU time counters from procfs](K04c.md)
- [K04d · Generate a procfs report with `seq_file`](K04d.md)
- [K04e · Compute a rebuild order from a dependency graph](K04e.md)
- **[K04 final · Add a per-CPU procfs report to Linux and prepare a patch series](K04-final.md)**

**Read and investigate** — Pick a small change already merged in an existing subsystem. Read its regression test before its patch. Reproduce the old behavior in a disposable guest, develop your own fix and compare the two diffs. Keep the reproduction and review notes local.
