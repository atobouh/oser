# Integrate blocking I/O, polling and a kernel byte queue

**Platform** — Disposable Linux VM · kernel C and userspace C

## Description

Combine the device, waiting logic and background worker. Have one program write bytes, another read them and a third watch readiness with `epoll`. Expose queue statistics separately. Support partial transfers, interrupted waits, nonblocking access and clean shutdown. Keep the queue, lock, wait queues and work item in one device struct. Pass the same object to the file operations and recover it from embedded work. Test orderly shutdown with work pending after closing the test descriptors.

## Expected behavior

With four slots holding `abcd`, a fifth byte must wait for room. Reading `ab` permits writing `e`. The next three bytes are `cde`.

## Concepts to learn

1. **Kernel FIFO byte and record semantics** <!-- use kernel-fifo-byte-and-record-semantics | queue framing -->

   The kernel FIFO helpers support different element and record layouts. Match the layout to the byte-stream API and account for multiple readers.\
   **Book** — *Linux Kernel Development* · Ch. 6, pp. 96–99\
   **Also** — [Linux kfifo][@docs-kernel-api], [Linux — kfifo.h][@github-kfifo-h]

2. **Queue updates after partial transfers** <!-- use queue-updates-after-partial-transfers | partial queue -->

   Advance queue positions only for bytes actually transferred. A fault midway through a copy must not silently lose the remaining bytes.\
   **Books** — [*Linux Device Drivers* · §3.7][@lwn-ch03] · [*Kernel Module Guide* · Ch. 17 · user copies][@sysprog21-lkmpg]\
   **Also** — [Linux kfifo][@docs-kernel-api], [Kernel user copies][@docs-hacking]

3. **Wait predicates and lock ownership** <!-- use wait-predicates-and-lock-ownership | wait mutex -->

   Check the queue predicate under appropriate protection. A sleeping reader cannot hold a lock that prevents writers from making progress.\
   **Book** — [*Linux Device Drivers* · §6.2.3][@lwn-ch06] · [§5.5.2][@lwn-ch05]\
   **Also** — [Driver API][@docs-basics], [Linux — Lock types][@locks]

4. **Consistency between polling and I/O** <!-- use consistency-between-polling-and-i-o | readiness -->

   The poll callback and the read and write methods must agree about data, capacity and closure under concurrent activity.\
   **Book** — [*Linux Device Drivers* · §§6.3.1–6.3.2][@lwn-ch06]\
   **Also** — [Linux · pipe.c][@github-master-fs-pipe-c], [epoll(7)][@epoll]

5. **Driver shutdown and waiter cleanup** <!-- use driver-shutdown-and-waiter-cleanup | context wait -->

   Stop new work, release waiters and account for open files and pending work before freeing shared state.\
   **Book** — *Linux Kernel Development* · Ch. 8, pp. 149–154 · Ch. 17, pp. 353–354\
   **Also** — [Linux · workqueue][@docs-workqueue], [Linux — Reference counts][@docs-kref]

6. **KASAN and lockdep diagnostics** <!-- use kasan-and-lockdep-diagnostics | sanitize deadlock -->

   KASAN is the kernel memory error detector. Lockdep checks how locks are used and can identify dangerous lock ordering. Start with the first relevant stack trace and locate the operation in your driver.\
   **Book background** — *Linux Kernel Development* · Ch. 18, pp. 370–372\
   **Also** — [Linux — KASAN][@docs-kasan], [Lockdep][@docs-lockdep-design]

<details><summary>Review questions</summary>
<details><summary>Two readers see readiness for one byte. What may happen to the second nonblocking read?</summary>The first reader can consume it. The second may report that it would block because readiness reserved no data.</details>
</details>

**Scope** — One device inside a guest. Use Linux’s `kfifo` queue and a separate statistics worker. Stop users and workers before unloading.

**Boundary check** — On an empty device compare a nonblocking read with readiness. Supply one byte to two waiting readers. Check only one consumes it and that the other can leave during orderly shutdown.

<!-- Generated source links · npm run knowledge:sync -->

[@docs-kernel-api]: https://docs.kernel.org/core-api/kernel-api.html
[@github-kfifo-h]: https://github.com/torvalds/linux/blob/master/include/linux/kfifo.h
[@lwn-ch03]: https://lwn.net/images/pdf/LDD3/ch03.pdf
[@sysprog21-lkmpg]: https://sysprog21.github.io/lkmpg/
[@docs-hacking]: https://docs.kernel.org/kernel-hacking/hacking.html
[@lwn-ch06]: https://lwn.net/images/pdf/LDD3/ch06.pdf
[@lwn-ch05]: https://lwn.net/images/pdf/LDD3/ch05.pdf
[@docs-basics]: https://docs.kernel.org/driver-api/basics.html
[@locks]: https://docs.kernel.org/locking/locktypes.html
[@github-master-fs-pipe-c]: https://github.com/torvalds/linux/blob/master/fs/pipe.c
[@epoll]: https://man7.org/linux/man-pages/man7/epoll.7.html
[@docs-workqueue]: https://docs.kernel.org/core-api/workqueue.html
[@docs-kref]: https://docs.kernel.org/core-api/kref.html
[@docs-kasan]: https://docs.kernel.org/dev-tools/kasan.html
[@docs-lockdep-design]: https://docs.kernel.org/locking/lockdep-design.html
