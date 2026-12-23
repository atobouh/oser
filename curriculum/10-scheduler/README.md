# CPU scheduling policy simulator

**Path** — OS and Kernels / Systems Performance

**Builds on** — [Parallel search](../09-search/README.md)

Build a simulator that decides which waiting task gets the processor next. Compare the effects of shorter turns, changing priorities and tasks waiting on locks.

**Before you start** — Draw a task that sleeps and another that runs. Mark arrival, runnable time, dispatch and completion. Choose the rule for a wakeup that ties a time-slice boundary before comparing policies.

**First pass** — Use round robin and one priority policy. Defer measurements and inversion until you need them.

1. [Simulate first-come, first-served and round-robin scheduling](10a.md)
1. [Simulate multilevel feedback queue scheduling](10b.md)
1. [Measure Linux scheduler wakeup latency under CPU contention](10c.md)
1. [Simulate priority inversion and priority inheritance](10d.md)

**[Final project · Compare round-robin and feedback queue scheduling on task traces](10-final.md)**

**Read and investigate** — Follow one runnable task through [Linux · scheduler core][@github-core-c]. Compare a wakeup with the later decision to run. Use the trace again in [weighted scheduling](../11-xv6/11d.md) and [the scheduler latency exercise](../13-monitor/13c.md).

<!-- Generated source links · npm run knowledge:sync -->

[@github-core-c]: https://github.com/torvalds/linux/blob/master/kernel/sched/core.c
