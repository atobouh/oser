# Compare round-robin and feedback queue scheduling on task traces

**Platform** — Linux · C++20

## Description

Build `schedsim`. Feed the same tasks, sleeps and wakeups to round robin and your priority queues. Print who ran at each tick, how long each job waited and when it finished. Finish once round robin and one two-level priority policy produce repeatable results. For the kernel path add the lock case from [the priority inheritance exercise](10d.md) and compare one delay with [the wakeup latency experiment](10c.md).

## Expected behavior

A task wakes while another is running. Show whether it takes over immediately, called preemption, or waits for the current turn to end.

## Concepts to learn

1. **Simultaneous events and tie-breaking rules** <!-- use simultaneous-events-and-tie-breaking-rules | simulation heap -->

   A wakeup, a quantum expiry and a new arrival can coincide. The tie rule changes the timeline and its metrics.\
   **Books** — [*Open Data Structures* · §10.1][@heap] · [*OSTEP* · §7.8][@sched#page=9]\
   **Also** — [std::priority_queue][@en-priority-queue]

2. **Optional · effective and inherited priority** <!-- use effective-and-inherited-priority | fair -->

   Distinguish a queue level earned by CPU usage from a temporary priority inherited through a contested lock.\
   **Book** — *Operating System Concepts* · §6.8.2 · priority inversion\
   **Also** — [OSTEP — Multi-level feedback queue][@pages-cpu-sched-mlfq], [RT mutexes][@docs-rt-mutex-design], [OSTEP · cpu-sched-mlfq][@github-ostep-homework]

3. **Wakeup latency and preemption** <!-- use wakeup-latency-and-preemption | switch latency -->

   Becoming runnable does not mean a task immediately executes. Measure the interval between these events.\
   **Book** — *Linux Kernel Development* · Ch. 4, p. 58 · wait queues · Ch. 4, pp. 62–63\
   **Also** — [Linux — Real-time preemption][@docs-index], [perf-sched(1)][@man7-perf-sched-1], [sched(7)][@man7-sched-7]

4. **Simulator assumptions and Linux scheduling policy** <!-- use simulator-assumptions-and-linux-scheduling-policy | schedule -->

   Compare the model’s priority queues with Linux eligibility and virtual deadlines when interpreting differences.\
   **Book background** — *Linux Kernel Development* · Ch. 4, pp. 48–52 · CFS\
   **Also** — [EEVDF][@eevdf]

5. **Linux scheduler wakeup and context switch paths** <!-- use linux-scheduler-wakeup-and-context-switch | switch -->

   Locate the wakeup path and the point where the Linux scheduler actually switches tasks. Follow a scheduling class operation from its declaration to a concrete implementation in your source tree. Compare the class table with the replacement policy interface in [the page replacement exercise](../06-memory/06e.md). They need not be the same event.\
   **Book background** — *Linux Kernel Development* · Ch. 4, p. 58 · wait queues · Ch. 4, pp. 62–63\
   **Also** — [Linux — Scheduler source][@github-core-c] · [Linux · kernel/sched/sched.h][@raw-sched-h] · [Linux · kernel/sched/fair.c][@raw-fair-c]

<details><summary>Review questions</summary>
<details><summary>Why can two correct simulations differ at the same quantum boundary?</summary>They can order a new arrival and a requeued task differently. Specify and test the ordering before comparing policies.</details>
</details>

**Scope** — One CPU and a reproducible input file. Use one contested lock for the extension. Explain where the model differs from Linux.

**Boundary check** — Use a wakeup on the exact tick of a quantum expiry. Replay twice. Check the traces agree and that running time plus idle time accounts for every tick on the single CPU.

<!-- Generated source links · npm run knowledge:sync -->

[@heap]: https://opendatastructures.org/ods-cpp/10_Heaps.html
[@sched#page=9]: https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=9
[@en-priority-queue]: https://en.cppreference.com/w/cpp/container/priority_queue
[@pages-cpu-sched-mlfq]: https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf
[@docs-rt-mutex-design]: https://docs.kernel.org/locking/rt-mutex-design.html
[@github-ostep-homework]: https://github.com/remzi-arpacidusseau/ostep-homework
[@docs-index]: https://docs.kernel.org/core-api/real-time/index.html
[@man7-perf-sched-1]: https://man7.org/linux/man-pages/man1/perf-sched.1.html
[@man7-sched-7]: https://man7.org/linux/man-pages/man7/sched.7.html
[@eevdf]: https://docs.kernel.org/scheduler/sched-eevdf.html
[@github-core-c]: https://github.com/torvalds/linux/blob/master/kernel/sched/core.c
[@raw-sched-h]: https://raw.githubusercontent.com/torvalds/linux/master/kernel/sched/sched.h
[@raw-fair-c]: https://raw.githubusercontent.com/torvalds/linux/master/kernel/sched/fair.c
