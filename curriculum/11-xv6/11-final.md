# Monitor process dispatches and sleeps under two xv6 schedulers

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

## Description

Build `pwatch`. Start a compute task and a pipe reader. Have each send its PID, dispatch count and sleep count to a collector. Show how the statistics change under the original and weighted schedulers.

Compare one field in your xv6 report with its Linux equivalent. If you ran the isolation experiment, state whose PID namespace supplied each Linux identifier.

## Expected behavior

A reader that starts before any data is available records a sleep. A task that stays ready can be dispatched many times without sleeping for input.

## Concepts to learn

1. **Per-process counter lifetime**

   Initialize data before a process becomes runnable and define what a child inherits. A reused process slot must start with fresh counters.\
   **Book** — [*xv6* · §2.5, p. 26](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=26) · [§9.4, p. 85](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=85)\
   **Also** — [xv6 · main.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/main.c), [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

2. **Kernel interfaces for process statistics**

   An immutable identity and a changing set of counters need different consistency guarantees. Return a coherent sample to userspace.\
   **Book** — [*xv6* · §4.4, p. 48](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=48) · [§9.5, p. 86](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=86)\
   **Also** — [xv6 · vm.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c), [xv6 · syscall.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/syscall.c)

3. **Scheduler state transitions**

   Count a dispatch at the transition to running. Count a sleep where the task blocks, independently of how many wakeups arrive.\
   **Book** — [*xv6* · §8.4, p. 77](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=77) · [§9.2, p. 83](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=83)\
   **Also** — [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

4. **Collector shutdown and end of input**

   A collector needs a defined final writer and balanced closes to terminate at EOF. Count the monitoring work separately from the workload where practical.\
   **Book** — [*xv6* · §1.3, p. 16](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=16) · [§9.3, p. 84](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=84)\
   **Also** — [xv6 · pipe.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/pipe.c), [xv6 — file.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/file.c)

**Scope** — One virtual CPU, two measured tasks and a collector. Use [the PID page](11c.md) for identity and extend the call from [the system call counter](11b.md) for changing counters. Keep the reporting channel separate from the workload pipe.
