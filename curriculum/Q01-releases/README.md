# Q01 · Linux kernel regression and rollback testing

**Path** — OS and Kernels (optional)

**Environment** — ARM64 Linux guests\
**Builds on** — [12](../12-tcp/README.md) · [K04](../K04-kernel/README.md)

Use the same service and workload to compare a known working kernel with a candidate. Decide whether the evidence supports switching and show that the baseline can be restored.

**First pass** — Keep the workload fixed and write a release recommendation that another engineer can reproduce.

- [Q01a · Automate Linux guest boot and kernel version checks](Q01a.md)
- [Q01b · Generate a repeatable TCP service workload](Q01b.md)
- [Q01c · Rehearse a Linux kernel rollback and verify service recovery](Q01c.md)
- **[Q01 final · Compare Linux kernel releases under a network service workload](Q01-final.md)**

**Read and investigate** — Take a known good run, change only the offered load and test whether the report flags the comparison as invalid. Keep tool versions, invocation and machine details with the result.
