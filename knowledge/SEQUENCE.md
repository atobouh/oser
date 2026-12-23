# Sequence and coverage decisions

**Keep the ten Foundation projects in their current order for this review.** The artifacts already build on one another. The biggest improvement available without replacing them is to make implicit knowledge visible sooner, then give someone with that knowledge a direct route to its next application. No project was renumbered, merged or removed.

[Research rationale](RESEARCH.md) · [Project review](REVIEW.md) · [Complete mapping](COVERAGE.md) · [Definitions and edge rules](ARCHITECTURE.md)

## The first visit

A reader knows loops and functions in some language. They want to know what systems programming involves. Within one screen they should see a real command, where to read about arguments and how to start. For someone meeting programming for the first time, [a short set of checkpoints](../curriculum/prerequisites.md) precedes the first command. The local toolchain guide and downloadable text remain useful independently of the IDE.

Watch someone try [echo](../curriculum/01-unix-tools/01a.md). Can they find the arguments field? Can they explain the empty middle argument? Do they understand why the [regression check](../curriculum/01-unix-tools/01b.md) uses the previous program in a fresh workspace? These are useful first usability questions. A completed checkbox cannot answer them.

## Why keep these stages?

| Stage | First encounter | Work to inspect | Return with a new constraint |
| --- | --- | --- | --- |
| C and data structures | Show an array of words, inspect bytes, then explain addresses and length | An exact output comparison, failed allocation that leaves the old buffer intact, cache recency under eviction | Pipe ownership, binary parsing, vector counts across chunk boundaries |
| Processes, memory and IPC | Give an open handle a lifetime and a process an identity | A pipeline that finishes, an allocator that survives failed growth, a translation trace, a broker with one slow subscriber | Kernel handoffs, asynchronous I/O and late completions |
| C++, concurrency and TCP | Show value versus reference before destructors, then hand off owned jobs | A truncated record, closed queue with blocked work, framed server under partial transfer | File serving, journal recovery, oversubscribed services and kernel queues |

The scalar word counter is valuable twice. In [Unix tools](../curriculum/01-unix-tools/01d.md) it tests whether state survives an input boundary. In [SIMD](../curriculum/A01-cpu/A01-final.md) it becomes the reference implementation for a vectorized program. Preserve both. Counting a newline for the second time has little value on its own. Finding which byte carries the word boundary across lanes is a new decision.

### Findings that changed this version

- **C starts before the textbook is finished.** Echo now introduces index zero and quoting in the example. Word counting gets a byte check. The first pointer task connects an element, an address and a load before [the deeper machine trace](../curriculum/06-memory/06a.md). The command suite has a small function-pointer rehearsal before the table. [Beej’s guide](https://beej.us/guide/bgc/html/split/) is a starting source. Reading all of C before writing a command is unnecessary.
- **Ownership returns with a new failure.** Compare [reallocation](../curriculum/02-text/02a.md), [borrowed fields](../curriculum/02-text/02c.md), [reused handles](../curriculum/03-cache/03c.md), [RAII](../curriculum/08-records/08a.md) and [a late HTTP result](../curriculum/N03-http/N03-final.md). Keep the scoped examples. Distinguish lifetime from range and both from identity. The first C++ owner gets a constructor and destructor exercise before it holds an OS handle.
- **Concurrency starts before threads.** A full pipe can already stop a producer. Shell pipelines now ask who can drain it and who holds the last writer. The broker can reject work. Parallel search can block. The relay can throttle reads. [Linux pipe semantics](https://man7.org/linux/man-pages/man7/pipe.7.html), [OSTEP’s producer and consumer example](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf#page=6) and [SRE queue management](https://sre.google/sre-book/addressing-cascading-failures/) address different constraints. Each has its own check.
- **Measurement begins with a valid comparison.** The worker pool gets a clock, fixed input and count before its throughput comparison. The release project adds a baseline against itself. [Google Benchmark’s guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md) is useful for repeated trials. The original hardware and profiling work stays available for deeper study.
- **Recovery spans multiple projects.** An append begins the discussion of persistence, a recovery test separates torn tails from damaged records, and a lost reply connects storage to deduplication. Drawing a log record needs framing and partial transfers. Publishing a checkpoint or choosing an acknowledgement policy also needs durability. Compare [fsync](https://man7.org/linux/man-pages/man2/fsync.2.html) and [Raft](https://raft.github.io/raft.pdf) with the model in the project. Neither a process restart nor one successful history proves crash safety.
- **Repetition can move into a shared reference.** Every application now points to one or more common explanations. Each definition and experiment has one home. Limits, failure behavior and source page numbers stay local. The existing prose was left intact so duplicated descriptions can be evaluated individually in a later editorial pass.
- **Review was concentrated in Foundation.** The previous 939 questions remain. Each of the 102 specialization assignments and nine optional language tasks gained one practical question and an explanation. This is an entry point for active recall. The 45 assignments in the three later CS branches each add two questions. Depth remains uneven, particularly compared with Foundation’s three questions per application.

### Where a prerequisite would have been misleading

A dependency is a claim about understanding. A shortcut still needs a way to study a missing capability.

- A shell needs command invocation, streams and ownership. A cache is a useful earlier artifact but its eviction policy does not explain a pipe.
- A shortest-path search can choose the nearest unsettled vertex with a scan. A priority queue improves selection cost. The packet project now compares these tactics instead of implying the scheduling simulator must come first.
- DMA ownership can be modeled without knowing the Linux file operations table. Its prerequisites now focus on memory and lifetime. The network monitoring project explains the initial interrupt before asking the learner to reason about deferred work.
- The OS and performance routes share the scheduler. At the end, the OS route continues into xv6. Performance goes to SIMD. A direct visit can choose a path or keep project order. One workspace backs both visits.
- The full route scan credits every listed step, including optional ones and topics introduced in the current task. It checks explicit direct dependencies. It can overestimate readiness when a reader skips a step. The per-task background links and each goal’s lookup list remain available regardless of completion.

## Optional routes and language practice

Career paths draw from several projects. [Network software engineer](goals/network-service.md) covers transports, packet analysis and network services. [Kernel engineer](goals/memory.md) connects memory and scheduling to xv6, Linux drivers and patch development. [Distributed systems engineer](goals/recovery.md) follows services through replication, sharding and fault testing. [Database engineer](goals/query-cost.md) connects storage, indexes, query execution and transaction isolation. These are suggested areas of practice. Employers vary in the work they assign to each role.

[Zig](../curriculum/zig-practice/README.md), [Rust](../curriculum/rust-practice/README.md) and [C++](../curriculum/cpp-practice/README.md) can be entered separately. The best comparison to try is the same input owned in C, a borrowed Rust slice, a C++ view and a Zig slice. Ask which changes can invalidate a view and what catches each mistake. Never infer equivalence just because two functions return the same bytes.

## Where the new CS branches fit

[Computer Architecture, Languages and Runtimes, and Database Systems](CS-PROJECTS.md) each offer a way into the map without a lengthy detour. The first two can begin after basic C and byte buffers. The database page format is a good place to return to binary parsing. The [database engineer path](goals/query-cost.md) brings in the journal from Distributed Systems before the index. The collector and transaction simulator can also run with fixture data.

## What the matrix still misses

The inventory is an editorial first edition. With 180 definitions and 790 local applications it can hide shallow teaching behind a high count. In particular, naming a topic in a bridge is weaker evidence than independent reuse. The table below distinguishes known gaps from candidates for future expansion.

| Finding | Decision now | Evidence needed before expanding |
| --- | --- | --- |
| Loops and the shell appear once as explicit application keys but recur implicitly throughout | Keep the small prerequisites and the direct command | Observe a new C reader specifying arguments and capturing output unaided |
| Floating point, dynamic programming, shortest paths and union-find each have one explicit task in this mapping | Keep the distinct exercises. Prefer a second application when a real constraint calls for it | Look for an independent decision about path selection or grouping. Binary search and LRU now recur in B+ tree lookup and page reuse |
| Job control, local records, TLS identity and distributed commit have only one explicit setting each | Keep optional investigations small. Separate language and platform guarantees in their readings | Test an interrupted pipeline, truncated record, mismatched test identity or uncertain transaction outcome before claiming depth |
| Device I/O, process isolation and authority span many platforms | Keep short boundary tests and references near the relevant task | A dedicated permissions and containment project deserves review if readers cannot explain what an inherited descriptor permits |
| Larger networks, mutable indexes, range isolation, performance statistics, embedded work and native code generation could each support deeper branches | Retain existing references and leave those proposals open | Choose a distinct artifact, what breaks, where the capability returns, a readable introduction and an implementer reference |
| Cloud and local environments differ | Keep native tools and guest requirements in the brief | Run representative projects on real target systems before claiming every setup works |

No additional project should be added solely to increase a coverage count. A useful next human review is a cold start at echo, a first C++ owner and the bounded queue applied to three different programs.
