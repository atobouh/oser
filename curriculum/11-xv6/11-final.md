# Monitor process dispatches and sleeps under two xv6 schedulers

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

## Description

Build `pwatch`. Start a compute task and a pipe reader. Have each send its PID, dispatch count and sleep count to a collector. Show how the statistics change under the original and weighted schedulers.

Compare one field in your xv6 report with its Linux equivalent. If you ran the isolation experiment, state whose PID namespace supplied each Linux identifier.

## Expected behavior

A reader that starts before any data is available records a sleep. A task that stays ready can be dispatched many times without sleeping for input.

## Concepts to learn

1. **Per-process counter lifetime** <!-- use per-process-counter-lifetime | process identity -->

   Initialize data before a process becomes runnable and define what a child inherits. A reused process slot must start with fresh counters.\
   **Book** — [*xv6* · §2.5, p. 26][@pdos-book-riscv-rev5#page=26] · [§9.4, p. 85][@pdos-book-riscv-rev5#page=85]\
   **Also** — [xv6 · main.c][@github-main-c], [xv6 · proc.c][@github-proc-c]

2. **Kernel interfaces for process statistics** <!-- use kernel-interfaces-for-process-statistics | syscall counters -->

   An immutable identity and a changing set of counters need different consistency guarantees. Return a coherent sample to userspace.\
   **Book** — [*xv6* · §4.4, p. 48][@pdos-book-riscv-rev5#page=48] · [§9.5, p. 86][@pdos-book-riscv-rev5#page=86]\
   **Also** — [xv6 · vm.c][@github-vm-c], [xv6 · syscall.c][@github-syscall-c]

3. **Scheduler state transitions** <!-- use scheduler-state-transitions | schedule -->

   Count a dispatch at the transition to running. Count a sleep where the task blocks, independently of how many wakeups arrive.\
   **Book** — [*xv6* · §8.4, p. 77][@pdos-book-riscv-rev5#page=77] · [§9.2, p. 83][@pdos-book-riscv-rev5#page=83]\
   **Also** — [xv6 · proc.c][@github-proc-c]

4. **Collector shutdown and end of input** <!-- use collector-shutdown-and-end-of-input | streams fail -->

   A collector needs a defined final writer and balanced closes to terminate at EOF. Count the monitoring work separately from the workload where practical.\
   **Book** — [*xv6* · §1.3, p. 16][@pdos-book-riscv-rev5#page=16] · [§9.3, p. 84][@pdos-book-riscv-rev5#page=84]\
   **Also** — [xv6 · pipe.c][@github-pipe-c], [xv6 — file.c][@github-file-c]

<details><summary>Review questions</summary>
<details><summary>How could the process monitor change the counts it measures?</summary>Reporting takes CPU time and may block on the collector. Keep sampling conditions the same and identify that extra work.</details>
</details>

**Scope** — One virtual CPU, two measured tasks and a collector. Use [the PID page](11c.md) for identity and extend the call from [the system call counter](11b.md) for changing counters. Keep the reporting channel separate from the workload pipe.

**Boundary check** — Compare a compute task and a blocked reader using the same guest settings. Confirm that a blocked interval cannot add dispatches for that reader. Separate time in the collector from the two measured tasks.

<!-- Generated source links · npm run knowledge:sync -->

[@pdos-book-riscv-rev5#page=26]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=26
[@pdos-book-riscv-rev5#page=85]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=85
[@github-main-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/main.c
[@github-proc-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c
[@pdos-book-riscv-rev5#page=48]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=48
[@pdos-book-riscv-rev5#page=86]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=86
[@github-vm-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c
[@github-syscall-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/syscall.c
[@pdos-book-riscv-rev5#page=77]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=77
[@pdos-book-riscv-rev5#page=83]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=83
[@pdos-book-riscv-rev5#page=16]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=16
[@pdos-book-riscv-rev5#page=84]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=84
[@github-pipe-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/pipe.c
[@github-file-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/file.c
