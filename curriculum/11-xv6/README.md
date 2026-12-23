# Process monitoring and scheduling in xv6

**Path** — OS and Kernels

**Environment** — QEMU · RISC-V\
**Builds on** — [Unix shell](../04-shell/README.md) · [Virtual memory](../06-memory/README.md) · [Scheduling](../10-scheduler/README.md)

xv6 is a small teaching operating system. Change its kernel to report when processes are ready to run, actually running or asleep waiting for an event.

**Before you start** — Use a disposable xv6 image and save an unmodified boot log. Trace one user call through a trap and identify which process owns its return value before adding counters.

**First pass** — Make one real system call and trace a context switch before attempting a Linux driver.

1. [Trace xv6 boot and shell startup in QEMU](11a.md)
1. [Add a per-process system call counter to xv6](11b.md)
1. [Map a read-only process ID page into xv6 user space](11c.md)
1. [Implement weighted CPU scheduling in xv6](11d.md)
1. [Trace pipe blocking and wakeups in xv6](11e.md)
1. [Inspect Linux namespaces and cgroup resource limits · Optional](11f.md)

**[Final project · Monitor process dispatches and sleeps under two xv6 schedulers](11-final.md)**

**Read and investigate** — Stop at a context switch in the [xv6 scheduler][@github-proc-c]. Use the process state and saved registers to explain why a pipe reader is asleep. Compare the scheduling decision with [round-robin scheduling](../10-scheduler/10a.md) before changing policy.

<!-- Generated source links · npm run knowledge:sync -->

[@github-proc-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c
