# 11 · Process monitoring and scheduling in xv6

**Path** — OS and Kernels

**Environment** — QEMU · RISC-V\
**Builds on** — [04](../04-shell/README.md) · [06](../06-memory/README.md) · [10](../10-scheduler/README.md)

xv6 is a small teaching operating system. Change its kernel to report when processes are ready to run, actually running or asleep waiting for an event.

**First pass** — Make one real system call and trace a context switch before attempting a Linux driver.

- [11a · Trace xv6 boot and shell startup in QEMU](11a.md)
- [11b · Add a per-process system call counter to xv6](11b.md)
- [11c · Map a read-only process ID page into xv6 user space](11c.md)
- [11d · Implement weighted CPU scheduling in xv6](11d.md)
- [11e · Trace pipe blocking and wakeups in xv6](11e.md)
- [11f · Inspect Linux namespaces and cgroup resource limits · Optional](11f.md)
- **[11 final · Monitor process dispatches and sleeps under two xv6 schedulers](11-final.md)**

**Read and investigate** — Stop at a context switch in the [xv6 scheduler](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c). Use the process state and saved registers to explain why a pipe reader is asleep. Compare the scheduling decision with 10a before changing policy.
