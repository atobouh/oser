# 10 · CPU scheduling policy simulator

**Path** — OS and Kernels / Systems Performance

**Builds on** — [09](../09-search/README.md)

Build a simulator that decides which waiting task gets the processor next. Compare the effects of shorter turns, changing priorities and tasks waiting on locks.

**First pass** — Use round robin and one priority policy. Defer measurements and inversion until you need them.

- [10a · Simulate first-come, first-served and round-robin scheduling](10a.md)
- [10b · Simulate multilevel feedback queue scheduling](10b.md)
- [10c · Measure Linux scheduler wakeup latency under CPU contention](10c.md)
- [10d · Simulate priority inversion and priority inheritance](10d.md)
- **[10 final · Compare round-robin and feedback queue scheduling on task traces](10-final.md)**

**Read and investigate** — Follow one runnable task through [Linux · scheduler core](https://github.com/torvalds/linux/blob/master/kernel/sched/core.c). Compare a wakeup with the later decision to run. Use the trace again in 11d and 13c.
