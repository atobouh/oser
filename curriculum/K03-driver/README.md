# Linux character driver with a shared byte queue

**Path** — OS and Kernels

**Environment** — Linux guest\
**Builds on** — [Status device](../K02-module/README.md)

Write a character device that passes bytes from one program to another in first-in, first-out (FIFO) order. A reader can sleep while the queue is empty and wake when data arrives.

**Before you start** — Start from the [per-open device](../K02-module/K02-final.md). Write one table for empty, partially filled, full and stopping states. Derive blocking reads, nonblocking reads and readiness from that table.

**First pass** — Keep the queue driver as a portfolio candidate. Explain waiting, lifetime and teardown.

1. [Implement device reads and writes for a single message](K03a.md)
1. [Implement blocking reads and polling with kernel wait queues](K03b.md)
1. [Cancel delayed kernel work during module removal](K03c.md)

**[Final project · Integrate blocking I/O, polling and a kernel byte queue](K03-final.md)**

**Read and investigate** — Read the first relevant stack in a [Linux · KASAN report][@docs-kasan] and identify the access, allocation and release sites. In a disposable guest compare those roles with your own teardown. Run the pending-work removal test with lockdep if available. Use [Linux · KCSAN][@docs-kcsan] for suspected races.

<!-- Generated source links · npm run knowledge:sync -->

[@docs-kasan]: https://docs.kernel.org/dev-tools/kasan.html
[@docs-kcsan]: https://docs.kernel.org/dev-tools/kcsan.html
