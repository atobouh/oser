# Kernel engineer

Work on memory management, scheduling and device interfaces. Start with user programs, change a teaching kernel, then implement and test a Linux driver and prepare a kernel patch.

**Starting point** — You can debug a C program, use pointers and run commands in a Unix shell. The kernel work uses QEMU and a Linux guest. Start with Foundation for more C practice.

1. [Hexdump](../../curriculum/01-unix-tools/01e.md) — Inspect the bytes behind a printed value.
1. [Head](../../curriculum/01-unix-tools/01f.md) — Separate a pointer, an array and its valid length.
1. [Resizable array](../../curriculum/02-text/02a.md) — Predict which addresses can change after growth.
1. [Field views](../../curriculum/02-text/02c.md) — Identify the owner and the last safe use of a slice.
1. [Launch and wait for a child process with fork and exec](../../curriculum/04-shell/04a.md) — See which process owns each resource after a fork.
1. [Redirect file descriptors with dup2](../../curriculum/04-shell/04b.md) — Track descriptor lifetimes across an exec.
1. [Connect two child processes with a Unix pipe](../../curriculum/04-shell/04c.md) — Use the reader and writer as a baseline for tracing blocking inside xv6.
1. [Alignment](../../curriculum/05-allocators/05a.md) — Account for padding and recover the original allocation.
1. [Arena](../../curriculum/05-allocators/05b.md) — Track the lifetime of several objects sharing one region.
1. [Machine trace](../../curriculum/06-memory/06a.md) — Follow a load into a register and distinguish address from value.
1. [Page tables](../../curriculum/06-memory/06b.md) — Work out a translation by hand and verify the permission checks.
1. [TLB](../../curriculum/06-memory/06c.md) — Remap the same virtual page and check for an old translation.
1. [Copy on write](../../curriculum/06-memory/06d.md) — Relate simulated pages to real process mappings.
1. [Page replacement](../../curriculum/06-memory/06e.md) — Force eviction and account for dirty data.
1. [Memory ranges](../../curriculum/06-memory/06f.md) — Decide which addresses are valid before fetching any page.
1. [Simulator](../../curriculum/06-memory/06-final.md) — Replay one access sequence and account for each miss, fault, writeback and invalidation.
1. [Simulate first-come, first-served and round-robin scheduling](../../curriculum/10-scheduler/10a.md) — Establish a baseline for sharing CPU time.
1. [Simulate multilevel feedback queue scheduling](../../curriculum/10-scheduler/10b.md) — Distinguish response time from total CPU usage.
1. [Measure Linux scheduler wakeup latency under CPU contention](../../curriculum/10-scheduler/10c.md) — Trace delays between a wakeup and the next dispatch.
1. [Simulate priority inversion and priority inheritance](../../curriculum/10-scheduler/10d.md) — Recognize a scheduler blocked by a shared resource.
1. [Compare round-robin and feedback queue scheduling on task traces](../../curriculum/10-scheduler/10-final.md) — Compare policies on one repeatable workload.
1. [Trace xv6 boot and shell startup in QEMU](../../curriculum/11-xv6/11a.md) — Locate the transition into the first user process.
1. [Add a per-process system call counter to xv6](../../curriculum/11-xv6/11b.md) — Trace system calls across the kernel boundary.
1. [Map a read-only process ID page into xv6 user space](../../curriculum/11-xv6/11c.md) — Apply page permissions in a running kernel.
1. [Implement weighted CPU scheduling in xv6](../../curriculum/11-xv6/11d.md) — Turn a simulated policy into a scheduler change.
1. [Trace pipe blocking and wakeups in xv6](../../curriculum/11-xv6/11e.md) — Check the sleep and wakeup ordering of a real pipe.
1. [Monitor process dispatches and sleeps under two xv6 schedulers](../../curriculum/11-xv6/11-final.md) — Measure the effects of scheduler changes on the same processes.
1. [Track physical page allocation with a bitmap](../../curriculum/K01-pages/K01a.md) — Track page ownership explicitly.
1. [Implement buddy allocation for contiguous pages](../../curriculum/K01-pages/K01b.md) — Separate free space from contiguous space.
1. [Implement a slab cache for fixed-size objects](../../curriculum/K01-pages/K01c.md) — Handle allocations smaller than one page.
1. [Combine buddy page allocation with slab object caches](../../curriculum/K01-pages/K01-final.md) — Verify the allocator at both levels after a long sequence of frees.
1. [Build, load and unload a Linux kernel module](../../curriculum/K02-module/K02a.md) — Learn the module lifecycle inside a guest.
1. [Manage dynamically allocated records in a Linux kernel list](../../curriculum/K02-module/K02b.md) — Free every object even when initialization fails.
1. [Implement a read-only Linux character device](../../curriculum/K02-module/K02c.md) — Define an interface a user program can read.
1. [Expose per-open status snapshots through a Linux device](../../curriculum/K02-module/K02-final.md) — Test concurrent readers and the lifetime of an open file.
1. [Implement device reads and writes for a single message](../../curriculum/K03-driver/K03a.md) — Handle short transfers across the kernel boundary.
1. [Implement blocking reads and polling with kernel wait queues](../../curriculum/K03-driver/K03b.md) — Wake readers only when work is available.
1. [Cancel delayed kernel work during module removal](../../curriculum/K03-driver/K03c.md) — Ensure a callback cannot outlive the device.
1. [Integrate blocking I/O, polling and a kernel byte queue](../../curriculum/K03-driver/K03-final.md) — Exercise reads, polling and shutdown from user space.
1. [Build and boot an ARM64 Linux kernel in QEMU](../../curriculum/K04-kernel/K04a.md) — Boot a kernel you built and record its configuration.
1. [Read Linux CPU time counters from procfs](../../curriculum/K04-kernel/K04c.md) — Establish a comparison for the counters you will expose.
1. [Generate a procfs report with seq_file](../../curriculum/K04-kernel/K04d.md) — Return a consistent report across small reads.
1. [Add a per-CPU procfs report to Linux and prepare a patch series](../../curriculum/K04-kernel/K04-final.md) — Prepare a reviewable change with build and test evidence.
