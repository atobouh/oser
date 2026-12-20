# Compare round-robin and feedback queue scheduling on task traces

**Platform** — Linux · C++20

## Description

Build `schedsim`. Feed the same tasks, sleeps and wakeups to round robin and your priority queues. Print who ran at each tick, how long each job waited and when it finished. Finish once round robin and one two-level priority policy produce repeatable results. For the kernel path add the lock case from [the priority inheritance exercise](10d.md) and compare one delay with [the wakeup latency experiment](10c.md).

## Expected behavior

A task wakes while another is running. Show whether it takes over immediately, called preemption, or waits for the current turn to end.

## Concepts to learn

1. **Simultaneous events and tie-breaking rules**

   A wakeup, a quantum expiry and a new arrival can coincide. The tie rule changes the timeline and its metrics.\
   **Books** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html) · [*OSTEP* · §7.8](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=9)\
   **Also** — [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue)

2. **Optional · effective and inherited priority**

   Distinguish a queue level earned by CPU usage from a temporary priority inherited through a contested lock.\
   **Book** — *Operating System Concepts* · §6.8.2 · priority inversion\
   **Also** — [OSTEP — Multi-level feedback queue](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf), [RT mutexes](https://docs.kernel.org/locking/rt-mutex-design.html), [OSTEP · cpu-sched-mlfq](https://github.com/remzi-arpacidusseau/ostep-homework)

3. **Wakeup latency and preemption**

   Becoming runnable does not mean a task immediately executes. Measure the interval between these events.\
   **Book** — *Linux Kernel Development* · Ch. 4, p. 58 · wait queues · Ch. 4, pp. 62–63\
   **Also** — [Linux — Real-time preemption](https://docs.kernel.org/core-api/real-time/index.html), [perf-sched(1)](https://man7.org/linux/man-pages/man1/perf-sched.1.html), [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)

4. **Simulator assumptions and Linux scheduling policy**

   Compare the model’s priority queues with Linux eligibility and virtual deadlines when interpreting differences.\
   **Book background** — *Linux Kernel Development* · Ch. 4, pp. 48–52 · CFS\
   **Also** — [EEVDF](https://docs.kernel.org/scheduler/sched-eevdf.html)

5. **Linux scheduler wakeup and context switch paths**

   Locate the wakeup path and the point where the Linux scheduler actually switches tasks. Follow a scheduling class operation from its declaration to a concrete implementation in your source tree. Compare the class table with the replacement policy interface in [the page replacement exercise](../06-memory/06e.md). They need not be the same event.\
   **Book background** — *Linux Kernel Development* · Ch. 4, p. 58 · wait queues · Ch. 4, pp. 62–63\
   **Also** — [Linux — Scheduler source](https://github.com/torvalds/linux/blob/master/kernel/sched/core.c) · [Linux · kernel/sched/sched.h](https://raw.githubusercontent.com/torvalds/linux/master/kernel/sched/sched.h) · [Linux · kernel/sched/fair.c](https://raw.githubusercontent.com/torvalds/linux/master/kernel/sched/fair.c)

**Scope** — One CPU and a reproducible input file. Use one contested lock for the extension. Explain where the model differs from Linux.
