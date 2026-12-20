# K03 · Linux character driver with a shared byte queue

**Path** — OS and Kernels

**Environment** — Linux guest\
**Builds on** — [K02](../K02-module/README.md)

Write a character device that passes bytes from one program to another in first-in, first-out (FIFO) order. A reader can sleep while the queue is empty and wake when data arrives.

**First pass** — Keep the queue driver as a portfolio candidate. Explain waiting, lifetime and teardown.

- [K03a · Implement device reads and writes for a single message](K03a.md)
- [K03b · Implement blocking reads and polling with kernel wait queues](K03b.md)
- [K03c · Cancel delayed kernel work during module removal](K03c.md)
- **[K03 final · Integrate blocking I/O, polling and a kernel byte queue](K03-final.md)**

**Read and investigate** — Read the first relevant stack in a [Linux · KASAN report](https://docs.kernel.org/dev-tools/kasan.html) and identify the access, allocation and release sites. In a disposable guest compare those roles with your own teardown. Run the pending-work removal test with lockdep if available. Use [Linux · KCSAN](https://docs.kernel.org/dev-tools/kcsan.html) for suspected races.
