# Study paths

**Foundation** teaches how programs use operating system resources, share data and handle failures. Start with small C programs, then follow data across process boundaries, threads and network connections. The three stages build on one another. Follow the arrows for the suggested order. Exercise numbers start at 1 in each project.

| Foundation stage | Order | Evidence to keep |
| --- | --- | --- |
| C and data structures | [Unix tools](01-unix-tools/README.md) → [Byte buffers](02-text/README.md) → [LRU cache](03-cache/README.md) | A tested Unix command suite, a reusable byte buffer and a cache that evicts the right entry |
| Processes, memory and IPC | [Unix shell](04-shell/README.md) → [Allocators](05-allocators/README.md) → [Virtual memory](06-memory/README.md) → [Message broker](07-broker/README.md) | A working shell pipeline, a word index using three allocators, a page fault trace and a broker that handles slow subscribers |
| C++, concurrency and TCP | [Binary records](08-records/README.md) → [Parallel search](09-search/README.md) → [TCP server](12-tcp/README.md) | A binary reader that releases resources on failure, a timed parallel search and a TCP server that keeps serving fast clients while a slow client stalls |

In the second stage, use pipes, shared memory and local sockets for interprocess communication (IPC). Finish the shell with foreground pipelines. Save terminal job control, directory lookup tracing and syntax trees for a later visit.

Start the third stage by learning how C++ objects manage resources in the binary record library. For parallel search, use [the mutex-protected work queue](09-search/09e.md). Compare one worker with several on the same files. Finish Foundation by applying the queue limits from the broker to a TCP server. A slow reader should have a predictable effect on memory use.

### Choose a specialization

Choose the system you want to build next. You can start early if you already know a project’s prerequisites. Shared work counts in both specializations. For example, if you finish [the scheduler simulator](10-scheduler/README.md) under OS and Kernels, Systems Performance takes you straight to [SIMD optimization](A01-cpu/README.md). Networking and Systems Performance share [the Linux monitor](13-monitor/README.md).

| Specialization | Work to practice | Projects | Portfolio example |
| --- | --- | --- | --- |
| OS and Kernels | Implement scheduling policies, trace xv6 system calls and build Linux device drivers. | [Scheduling](10-scheduler/README.md) → [xv6](11-xv6/README.md) → [Kernel allocators](K01-pages/README.md) → [Filesystem](S01-filesystem/README.md) → [Status device](K02-module/README.md) → [Queue driver](K03-driver/README.md) → [Kernel patch](K04-kernel/README.md) | Demonstrate safe driver removal with work pending and submit a kernel patch for local review. |
| Networking | Build network protocols and diagnose why traffic stalls. | [UDP transfer](N01-udp/README.md) → [Packet analysis](N02-packets/README.md) → [HTTP server](N03-http/README.md) → [Linux monitor](13-monitor/README.md) | Use a packet trace and queue measurements to explain how your HTTP server handles a slow client. |
| Distributed Systems | Replicate and partition data while preserving consistency across failures. | [Journaled storage](S02-storage/README.md) → [Replication](D01-replica/README.md) → [Raft](D02-consensus/README.md) → [Sharding](D03-shards/README.md) → [Distributed testing](D04-simulation/README.md) | Replay a leader failure and check whether the observed reads and writes form a legal history. |
| Systems Performance | Measure how memory access, instruction choice and CPU scheduling affect a workload. | [Scheduling](10-scheduler/README.md) → [SIMD](A01-cpu/README.md) → [Linux monitor](13-monitor/README.md) | Compare scalar and SIMD code, then use a trace to distinguish CPU delay from a blocked server. |
| Computer Architecture | Decode a word, resolve a symbolic address and track which instructions actually execute. | [16-bit CPU](cpu/README.md) → [Assembler and linker](linker/README.md) → [Pipeline](pipeline/README.md) | Use a trace to show exactly when a dependent load stalls a program. |
| Languages and Runtimes | Parse a small language, check generated instructions and trace live objects. | [Interpreter](interpreter/README.md) → [Bytecode VM](bytecode/README.md) → [Garbage collector](collector/README.md) | Explain why two execution engines agree and how a live object survives a collection. |
| Database Systems | Lay out an index, execute a join and reason about competing updates. | [B+ tree](bplus/README.md) → [Query engine](query/README.md) → [Transaction scheduler](transactions/README.md) | Compare three plans on the same query and show a transfer surviving rollback. |

**Short entry points** — After byte buffers, try [one bit of addition](cpu/adder.md) or [scanning a line](interpreter/scan.md). After binary records, try [encoding an index page](bplus/page.md). These three branches use small in-memory inputs and can be started without special hardware, a database server or a compiler framework. Each Workshop task has its own files. Bring forward the functions you want to reuse or start with the small fixture in the brief.

### Optional projects by specialization

- **macOS systems work** — In OS and Kernels, follow [xv6](11-xv6/README.md) with [macOS monitor](M01-darwin/README.md) on a Mac. Build a memory monitor using Mach, Dispatch and XPC. Trace a file read through XNU.
- **Kernel validation** — After [patching the kernel](K04-kernel/README.md), reuse [the Foundation TCP service](12-tcp/README.md). In [kernel regression testing](Q01-releases/README.md), compare two kernels under the same workload and demonstrate rollback. You can try [the ARM64 exception trace](K04-kernel/K04b.md) after [building and booting the kernel](K04-kernel/K04a.md).
- **Storage systems** — The OS track uses [Filesystem](S01-filesystem/README.md) to study inodes and blocks. Distributed systems learners can add it before [Journaled storage](S02-storage/README.md) for filesystem practice, or start the journal with the file owner from [Binary records](08-records/README.md). For a storage-focused portfolio, show which writes survive a crash.

### Reading an exercise

Open a project on the roadmap to see its exercises. Read the project notes for prerequisites and the goal of the final project. Bookmark your place in your browser.

In Foundation, expand the review questions beneath a concept, try each one from memory, then open the answer. Revisit the readings when your explanation differs. You can use the downloadable Markdown files to record your own notes.

### Pacing a study session

Pick one visible result, such as reading a split header without losing bytes. For a two-hour session, spend ten minutes reproducing the starting state, eighty building, twenty testing one failure and ten recording the result. Split a longer exercise across sessions. Save the exercise link, date, commit, observed behavior and next failing case. For example, “The TCP frame decoder reads a split header. Two frames in one read lose the second payload. Resume with that fixture.”

### Portfolio and interview readiness

After the buffer library, explain an ownership contract and diagnose a failed allocation. After the parallel search engine, demonstrate a shutdown bug with a one-slot queue and explain why the fix works. Start applying when you can build, debug and explain a substantial project relevant to the role. Keep learning while you apply.

Choose two projects to polish. Keep a clean build command, a design sketch, a regression test and one short write-up with measurements or an annotated trace. For networking, show a slow-reader investigation. For kernel work, bring an xv6 change and a tested Linux patch. Explain the evidence behind the fix and what it cannot guarantee.

### Practicing with existing code

For **Read and investigate**, pin a source revision. Follow one path and record its entry point, the object it changes, who owns it and one observation supporting your explanation. Read the contribution guide before changing an unfamiliar repository. Reproduce a bug or performance regression on a small fixture, compare a known good revision, make a focused change and re-run the same test. Keep the patch local unless you choose to submit it.

Use a debugger to inspect frames, a sanitizer to diagnose memory errors or races, system call tracing to check descriptor lifetime and profiling to find where time goes. On Linux compare perf with a scheduler trace. On macOS compare Instruments with sample and vmmap. Pick one tool for the question at hand.

Practice a small problem away from your project periodically. Start with array bounds and collisions, then tree traversal, heaps, graphs and sorting. State time and extra space costs and test boundary inputs. Use the DSA index to return to a project that uses the technique.

## Reading examples and citations

Each project starts with an overview of the prerequisites, the first useful result and a real implementation to investigate. Work through the **numbered exercises** in order, then combine the pieces in the **final project**. Each exercise gives you a goal, an example, focused reading and a scope limit. Try the example, change one input, save a failure and revise the program.

In examples, `$` marks a command, `./say` runs a local program, `|` sends output to another command and `>` redirects output to a file. Lines without a prompt show output. In a format string, `\n` produces a newline. In `read(2)`, 2 names a manual section. On Linux use `man 2 read`. A citation such as §9.6.2 identifies chapter, section and subsection. **Book background** explains the idea. **Also** points to an implementation, manual or specification. The [Books page](books.md) lists the editions and the projects that use each book. Linked titles lead to free material. The Access column tells you which chapters or manuals you can read online.

[All projects](README.md) · [Development toolchain](toolchain.md) · [Technique and source index](techniques.md) · [DSA index](dsa.md)
