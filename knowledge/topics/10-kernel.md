# Scheduling, kernels and devices

## Scheduling and runnable work

**Key** schedule · **Needs** process, queue

A scheduler chooses among runnable tasks. Blocked tasks need an event before they can run. A policy can improve response time for one workload while increasing waiting time for another.

**Try it** — Compare a long job and a short one under arrival order and a small time slice. Compute first response and completion times for both.

**Start with** — [OSTEP · Scheduling][@sched]

## Fairness, priorities and starvation

**Key** fair · **Needs** schedule · **Part of** schedule

Fairness depends on how service is measured across time. Priority can delay lower-priority work indefinitely. A lock owner can also block work with a higher priority.

**Try it** — Trace one short interactive job and one continuously ready job. Record service received and waiting time separately. Compare with a weighted target.

**Start with** — [Linux · EEVDF scheduling][@eevdf] · Check the target kernel version

## Context switches and preemption

**Key** switch · **Needs** schedule, instructions · **Part of** schedule

Switching tasks saves execution state and restores another task’s state. A timer can interrupt running work. Becoming runnable need not mean immediate execution.

**Try it** — Mark block, wakeup, dispatch and deschedule on a trace. Calculate the time spent ready but off CPU, separately from time asleep.

**Start with** — [OSTEP · Limited direct execution][@cpu]

## Privilege transitions and traps

**Key** trap · **Needs** instructions, syscall

A trap transfers control to a registered handler with saved state. Calls, exceptions and external interrupts have different causes. The kernel must return to the correct execution context.

**Try it** — Follow one system call from a user stub to the kernel dispatcher and back. Mark where the return address and privilege level change.

**Start with** — [MIT · xv6 RISC-V book, rev. 5][@xv6] · Chapter 4

## Boot and kernel initialization

**Key** boot · **Needs** trap, paging

Boot prepares enough hardware and kernel state to start the first process. A kernel image, command line, initial filesystem and console have different responsibilities.

**Try it** — Draw the path from a virtual machine reset to the first shell. Mark the last visible milestone if the kernel boots but cannot start the first user process.

**Start with** — [MIT · xv6 RISC-V book, rev. 5][@xv6] · Chapter 2

## Isolation and resource limits

**Key** isolation · **Needs** process, authority

A namespace changes which objects a process can see. Resource controls limit consumption. Permission checks constrain operations. These mechanisms solve different problems.

**Try it** — For an isolated worker list its visible process IDs, permitted files and CPU budget separately. Explain which property remains unchanged if you lower the CPU quota.

**Start with** — [Linux · namespaces(7)][@isolate]

## Kernel modules and registration

**Key** module · **Needs** boot, linkage, fail

A loadable component targets a particular kernel build. Registration makes interfaces reachable. Initialization failures and removal need to reverse dependencies without leaving live callers behind.

**Try it** — In a disposable test VM model failure after the second of three registrations. Predict the teardown order and confirm no entry remains visible.

**Start with** — [Linux · Building external modules][@kbuild]

## Device interfaces and partial transfers

**Key** device · **Needs** syscall, fd, callbacks

A device can expose file operations to user space. Per-open state tracks progress. A transfer across the boundary can fail after moving only part of a request.

**Try it** — Read a fixed device snapshot using one-byte requests. Compare the concatenation with one complete read and check EOF, then open it twice with independent offsets.

**Start with** — [Linux · Virtual filesystem][@vfs] · File operations

## Execution context and lock choice

**Key** context · **Needs** trap, mutex · **Part of** device

Some kernel contexts can sleep while others cannot. Lock choice depends on the callers, operations inside the critical section and kernel configuration. A deferred callback can outlive its creator.

**Try it** — List the locks held by a handler and the operations that can sleep. Move slow work to a suitable context and specify how teardown waits for completion.

**Start with** — [Linux · Lock types][@locks]

## DMA and buffer ownership

**Key** dma · **Needs** lifetime, paging · **Part of** device

A device may transfer data directly to memory using a device-visible address. The driver must respect mapping, ordering and ownership rules at each handoff.

**Try it** — Draw a receive descriptor from allocation through device ownership, completion and recycling. Identify who may change the buffer at each step.

**Start with** — [Linux · Dynamic DMA mapping guide][@docs-dma-api-howto] · Compare CPU and device addresses

## Interrupts and deferred processing

**Key** interrupt · **Needs** trap · **Part of** device

An interrupt signals work. Deferring some work to a later context can keep the immediate handler short. Polling in bounded batches trades responsiveness against per-event overhead.

**Try it** — Trace three arrivals during a single poll cycle with a budget of two. Decide whether another poll is necessary and when notifications may resume.

**Start with** — [Linux · NAPI][@irq]

## Mach rights and service lifetime

**Key** ports · **Needs** local, authority · **Part of** local

Mach ports use rights to control communication. Names are local to a task. A service connection can be interrupted, so callers need a policy for outstanding work and subsequent requests.

**Try it** — Sketch a client, a service and a pending reply. Restart the service and identify what state needs rebuilding and which operation might already have run.

**Start with** — [Apple · XPC][@xpc] · Connections and service boundaries

<!-- Generated source links · npm run knowledge:sync -->

[@sched]: https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf
[@eevdf]: https://docs.kernel.org/scheduler/sched-eevdf.html
[@cpu]: https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf
[@xv6]: https://pdos.csail.mit.edu/6.1810/2025/xv6/book-riscv-rev5.pdf
[@isolate]: https://man7.org/linux/man-pages/man7/namespaces.7.html
[@kbuild]: https://docs.kernel.org/kbuild/modules.html
[@vfs]: https://docs.kernel.org/filesystems/vfs.html
[@locks]: https://docs.kernel.org/locking/locktypes.html
[@docs-dma-api-howto]: https://docs.kernel.org/core-api/dma-api-howto.html
[@irq]: https://docs.kernel.org/networking/napi.html
[@xpc]: https://developer.apple.com/documentation/xpc
