# Linux kernel regression and rollback testing

**Path** — OS and Kernels (optional)

**Environment** — ARM64 Linux guests\
**Builds on** — [TCP server](../12-tcp/README.md) · [Kernel patch](../K04-kernel/README.md)

Use the same service and workload to compare a known working kernel with a candidate. Decide whether the evidence supports switching and show that the baseline can be restored.

**Before you start** — Decide acceptable correctness and performance changes before collecting data. Keep booted version, configuration, workload, warmup, repetitions and rollback instructions together.

**First pass** — Keep the workload fixed and write a release recommendation that another engineer can reproduce.

1. [Automate Linux guest boot and kernel version checks](Q01a.md)
1. [Generate a repeatable TCP service workload](Q01b.md)
1. [Rehearse a Linux kernel rollback and verify service recovery](Q01c.md)

**[Final project · Compare Linux kernel releases under a network service workload](Q01-final.md)**

**Read and investigate** — Take a known good run, change only the offered load and test whether the report flags the comparison as invalid. Keep tool versions, invocation and machine details with the result.
