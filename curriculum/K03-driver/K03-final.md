# K03 final · Integrate blocking I/O, polling and a kernel byte queue

**Platform** — Disposable Linux VM · kernel C and userspace C

## Description

Combine the device, waiting logic and background worker. Have one program write bytes, another read them and a third watch readiness with `epoll`. Expose queue statistics separately. Support partial transfers, interrupted waits, nonblocking access and clean shutdown. Keep the queue, lock, wait queues and work item in one device struct. Pass the same object to the file operations and recover it from embedded work. Test orderly shutdown with work pending after closing the test descriptors.

## Expected behavior

With four slots holding `abcd`, a fifth byte must wait for room. Reading `ab` permits writing `e`. The next three bytes are `cde`.

## Concepts to learn

1. **Kernel FIFO byte and record semantics**

   The kernel FIFO helpers support different element and record layouts. Match the layout to the byte-stream API and account for multiple readers.\
   **Book** — *Linux Kernel Development* · Ch. 6, pp. 96–99\
   **Also** — [Linux kfifo](https://docs.kernel.org/core-api/kernel-api.html), [Linux — kfifo.h](https://github.com/torvalds/linux/blob/master/include/linux/kfifo.h)

2. **Queue updates after partial transfers**

   Advance queue positions only for bytes actually transferred. A fault midway through a copy must not silently lose the remaining bytes.\
   **Books** — [*Linux Device Drivers* · §3.7](https://lwn.net/images/pdf/LDD3/ch03.pdf) · [*Kernel Module Guide* · Ch. 17 · user copies](https://sysprog21.github.io/lkmpg/)\
   **Also** — [Linux kfifo](https://docs.kernel.org/core-api/kernel-api.html), [Kernel user copies](https://docs.kernel.org/kernel-hacking/hacking.html)

3. **Wait predicates and lock ownership**

   Check the queue predicate under appropriate protection. A sleeping reader cannot hold a lock that prevents writers from making progress.\
   **Book** — [*Linux Device Drivers* · §6.2.3](https://lwn.net/images/pdf/LDD3/ch06.pdf) · [§5.5.2](https://lwn.net/images/pdf/LDD3/ch05.pdf)\
   **Also** — [Driver API](https://docs.kernel.org/driver-api/basics.html), [Linux — Lock types](https://docs.kernel.org/locking/locktypes.html)

4. **Consistency between polling and I/O**

   The poll callback and the read and write methods must agree about data, capacity and closure under concurrent activity.\
   **Book** — [*Linux Device Drivers* · §§6.3.1–6.3.2](https://lwn.net/images/pdf/LDD3/ch06.pdf)\
   **Also** — [Linux · pipe.c](https://github.com/torvalds/linux/blob/master/fs/pipe.c), [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

5. **Driver shutdown and waiter cleanup**

   Stop new work, release waiters and account for open files and pending work before freeing shared state.\
   **Book** — *Linux Kernel Development* · Ch. 8, pp. 149–154 · Ch. 17, pp. 353–354\
   **Also** — [Linux · workqueue](https://docs.kernel.org/core-api/workqueue.html), [Linux — Reference counts](https://docs.kernel.org/core-api/kref.html)

6. **KASAN and lockdep diagnostics**

   KASAN is the kernel memory error detector. Lockdep checks how locks are used and can identify dangerous lock ordering. Start with the first relevant stack trace and locate the operation in your driver.\
   **Book background** — *Linux Kernel Development* · Ch. 18, pp. 370–372\
   **Also** — [Linux — KASAN](https://docs.kernel.org/dev-tools/kasan.html), [Lockdep](https://docs.kernel.org/locking/lockdep-design.html)

**Scope** — One device inside a guest. Use Linux’s `kfifo` queue and a separate statistics worker. Stop users and workers before unloading.
