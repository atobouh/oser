# 07 · Local publish-subscribe message broker

**Path** — Foundation

**Environment** — Linux

**Builds on** — [02](../02-text/README.md) · [04](../04-shell/README.md) · [06](../06-memory/README.md)

Build a program that receives messages and forwards each one to people listening to a named topic. Use several processes on one machine to explore interprocess communication (IPC).

**First pass** — Start the programs in separate terminals. Use local sockets for messages and the shared mapping idea from 06d for traffic counters. Limit each subscriber’s queue.

- [07a · Control a worker process with POSIX signals](07a.md)
- [07b · Exchange a record through POSIX shared memory](07b.md)
- [07c · Exchange messages over Unix domain sockets](07c.md)
- [07d · Synchronize a shared ring buffer with semaphores](07d.md)
- **[07 final · Route local messages by topic and handle slow subscribers](07-final.md)**

**Read and investigate** — Find where [Redis · ae.c](https://github.com/redis/redis/blob/unstable/src/ae.c) invokes a file-event callback. Pause a subscriber, record queued bytes and explain which part of your broker owns those bytes at disconnect.
