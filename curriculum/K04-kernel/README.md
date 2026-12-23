# Linux kernel patch for per-CPU statistics

**Path** — OS and Kernels

**Environment** — ARM64 Linux guest\
**Builds on** — [Status device](../K02-module/README.md) · [xv6](../11-xv6/README.md)

Add a read-only report to Linux. Make it possible to build the kernel with or without the feature. Package the code and its test as changes another developer could review.

**Before you start** — Save a known bootable guest and configuration. Record the revision of each build and prove which image started before trusting a measurement or bisecting a failure.

**First pass** — Prepare reviewable patches and reproduce an existing regression. Optionally try [the ARM64 exception trace](K04b.md) after [the kernel boot exercise](K04a.md).

1. [Build and boot an ARM64 Linux kernel in QEMU](K04a.md)
1. [Trace ARM64 exceptions and interrupts in QEMU · Optional](K04b.md)
1. [Read Linux CPU time counters from procfs](K04c.md)
1. [Generate a procfs report with `seq_file`](K04d.md)
1. [Compute a rebuild order from a dependency graph](K04e.md)

**[Final project · Add a per-CPU procfs report to Linux and prepare a patch series](K04-final.md)**

**Read and investigate** — Pick a small change already merged in an existing subsystem. Read its regression test before its patch. Reproduce the old behavior in a disposable guest, develop your own fix and compare the two diffs. Keep the reproduction and review notes local.
