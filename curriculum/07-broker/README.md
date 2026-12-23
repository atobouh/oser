# Local publish-subscribe message broker

**Path** — Foundation

**Environment** — Linux

**Builds on** — [Byte buffers](../02-text/README.md) · [Unix shell](../04-shell/README.md) · [Virtual memory](../06-memory/README.md)

Build a program that receives messages and forwards each one to people listening to a named topic. Use several processes on one machine to explore interprocess communication (IPC).

**Before you start** — Fill a two-slot queue on paper. Choose whether a third item waits or is rejected. Give each subscriber its own outcome so one stalled socket cannot define progress for every listener.

**First pass** — Start the programs in separate terminals. Use local sockets for messages and the shared mapping idea from [the copy-on-write experiment](../06-memory/06d.md) for traffic counters. Limit each subscriber’s queue.

1. [Control a worker process with POSIX signals](07a.md)
1. [Exchange a record through POSIX shared memory](07b.md)
1. [Exchange messages over Unix domain sockets](07c.md)
1. [Synchronize a shared ring buffer with semaphores](07d.md)

**[Final project · Route local messages by topic and handle slow subscribers](07-final.md)**

**Read and investigate** — Find where [Redis · ae.c][@github-ae-c] invokes a file-event callback. Pause a subscriber, record queued bytes and explain which part of your broker owns those bytes at disconnect.

<!-- Generated source links · npm run knowledge:sync -->

[@github-ae-c]: https://github.com/redis/redis/blob/unstable/src/ae.c
