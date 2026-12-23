# Concurrency and overload

## Threads and joining

**Key** threads · **Needs** process, lifetime

Threads have their own execution state but can access the same objects. A join waits for completion and provides a point after which the caller can safely collect the thread’s result.

**Try it** — Use two workers with separate result slots. Draw the lifetime of each slot through its worker’s join. Combine the results only afterward.

**Start with** — [OSTEP · Threads][@threads]

## Data races and interleavings

**Key** race · **Needs** threads · **Part of** threads

Conflicting unsynchronized accesses with a write can form a data race. In C and C++ a data race on ordinary shared storage is undefined. A lost-update drawing illustrates only one possible symptom.

**Try it** — Model two increments on paper as read, add and write. Show a schedule that loses one update, then make the entire update indivisible in the model.

**Start with** — [Clang · ThreadSanitizer][@tsan] · Scope and limitations

## Locks and critical sections

**Key** mutex · **Needs** race · **Part of** threads

A mutex can protect an invariant spanning several operations. Every reader of that invariant must follow the same protocol. Lock choice also affects waiting and fairness.

**Try it** — Update a pair whose sum must stay constant. Mark the smallest region that hides the intermediate sum from a second reader.

**Start with** — [OSTEP · Locks][@mutex]

## Deadlock and progress

**Key** deadlock · **Needs** mutex · **Part of** mutex

A cycle of work waiting for resources held by others can stop progress. A consistent lock order prevents that kind of cycle. Starvation of one worker can still occur.

**Try it** — Draw two workers acquiring locks A and B in opposite orders. Change the order and check whether both can hold their first lock while awaiting the other.

**Start with** — [OSTEP · Concurrency bugs][@bugs]

## Atomic operations and progress guarantees

**Key** atomic · **Needs** race · **Part of** threads

An atomic read followed by a separate atomic write can still lose an update. An atomic read-modify-write combines the transition. Progress guarantees depend on both the primitive and algorithm.

**Try it** — Compare two increments built from separate atomic loads and stores with two atomic fetch-adds. List the possible final counts in a sequentially consistent model.

**Start with** — [Beej’s Guide to C · Atomics][@release#atomic-variables]

## Publication and memory ordering

**Key** publish · **Needs** atomic, state · **Part of** atomic

A release can publish preceding writes to an acquire that observes it. Ownership of a reused slot needs a handoff in each direction. Atomic indices alone do not establish every ordering.

**Try it** — Draw producer writes, ready flag, consumer reads and free flag for one slot. Name which observation makes each side’s next access safe.

**Start with** — [Beej’s Guide to C · Acquire and release][@release#acquire-and-release]

## Coherence and false sharing

**Key** coherence · **Needs** threads, cache · **Part of** threads

Independent values can share a cache line. Writes on different cores may repeatedly move ownership of that line even when workers never access the same value.

**Try it** — Compare adjacent and separated per-thread counters under the same work. Check the answers first. Record layout and repeat before attributing a timing difference to sharing.

**Start with** — [Linux · False sharing][@sharing]

## Bounded queues

**Key** bounded · **Needs** queue · **Part of** queue

A producer offers work and a consumer removes it. A finite capacity forces a choice when the next item cannot fit. Count the resource that matters, such as bytes or outstanding requests, including work already in flight where relevant.

**Try it** — Set capacity to two and offer three items without consuming. Specify what happens to item three, consume one, then account for every accepted, pending or rejected item.

**Start with** — [OSTEP · Condition variables][@cv#page=6] · Producer and consumer example

## Condition variables and predicate waits

**Key** wait · **Needs** bounded, mutex · **Part of** bounded

A waiter tests protected state and releases its lock as part of waiting. After reacquiring the lock it must check again. A wakeup by itself does not reserve an item or guarantee space.

**Try it** — Wake two readers for one item. Explain why only one succeeds and how a closed flag lets the other leave an empty queue.

**Start with** — [OSTEP · Condition variables][@cv#page=6] · Multiple consumers and separate conditions

## Counting semaphores

**Key** semaphore · **Needs** bounded · **Part of** bounded

A permit represents one unit of availability. A wait acquires a permit and a post returns or publishes one. Protect shared index updates separately when several workers can modify them.

**Try it** — Start with three free slots and zero occupied. Trace a producer that acquires then cancels. Verify the permit is returned exactly once.

**Start with** — [OSTEP · Semaphores][@sema]

## Backpressure and overload policy

**Key** pressure · **Needs** bounded · **Part of** bounded

Backpressure slows the source when a downstream stage falls behind. Dropping or rejecting work can bound local memory without slowing the source. Separate high and low thresholds can reduce repeated pause and resume cycles.

**Try it** — Feed ten units per tick and drain six. Predict when a finite buffer fills. Compare stopping intake with dropping four per tick. Check what the producer can observe.

**Start with** — [Google SRE · Addressing cascading failures][@sre] · Queue management and load shedding

## Cancellation and draining

**Key** shutdown · **Needs** threads, wait · **Part of** threads

Stopping intake, finishing or discarding accepted work, waking waiters and reclaiming resources are separate decisions. Shutdown must reach every blocked path before joining workers.

**Try it** — Trace a stop with a producer blocked on a full queue, then with a consumer blocked on an empty one. Account for accepted work and identify each wakeup.

**Start with** — [OSTEP · Condition variables][@cv#page=6] · Extend each wait predicate with a terminal state

<!-- Generated source links · npm run knowledge:sync -->

[@threads]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf
[@tsan]: https://clang.llvm.org/docs/ThreadSanitizer.html
[@mutex]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf
[@bugs]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf
[@release#atomic-variables]: https://beej.us/guide/bgc/html/split/chapter-atomics.html#atomic-variables
[@release#acquire-and-release]: https://beej.us/guide/bgc/html/split/chapter-atomics.html#acquire-and-release
[@sharing]: https://docs.kernel.org/kernel-hacking/false-sharing.html
[@cv#page=6]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf#page=6
[@sema]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf
[@sre]: https://sre.google/sre-book/addressing-cascading-failures/
