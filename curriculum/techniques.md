# Technique and source index

Find exercises by technique and follow the source links to see how others use it. Each link names the project and the exercise within it.

| Technique | Exercises | Source or reference |
| --- | --- | --- |
| Command dispatch and public interfaces | [Unix tools · final project](01-unix-tools/01-final.md), [Byte buffers · final project](02-text/02-final.md), [LRU cache · hash table](03-cache/03b.md), [Unix shell · builtins](04-shell/04e.md) | [Hanson · table callbacks][@raw-table-h] |
| Embedded links and record lifetime | [LRU cache · linked list](03-cache/03a.md), [LRU cache · final project](03-cache/03-final.md), [Status device · kernel list](K02-module/K02b.md), [Queue driver · delayed work](K03-driver/K03c.md) | [Linux · lists][@docs-list] · [Linux · kref][@docs-kref] |
| Tagged unions and cleanup | [Unix shell · redirection](04-shell/04b.md), [Unix shell · parsing](04-shell/04d.md), [Status device · kernel module](K02-module/K02a.md) | [Linux · coding style][@docs-coding-style] |
| Layout, effective type and aliasing | [Allocators · alignment](05-allocators/05a.md), [Allocators · object pool](05-allocators/05c.md), [Allocators · first fit](05-allocators/05d.md), [SIMD · benchmarking](A01-cpu/A01b.md) | *Modern C* · §§12.1–12.7 · [Clang · aliasing][@clang-usersmanual] |
| Runtime polymorphism and templates | [Allocators · interface](05-allocators/05e.md), [Allocators · final project](05-allocators/05-final.md), [Virtual memory · page replacement](06-memory/06e.md), [Parallel search · circular queue](09-search/09c.md), [Filesystem · block io](S01-filesystem/S01c.md) | [Zig 0.14.1 · std.mem.Allocator][@raw-allocator-zig] |
| Flags and binary representation | [LRU cache · bitmap](03-cache/03c.md), [Virtual memory · page tables](06-memory/06b.md), [TCP server · frame encoder](12-tcp/12c.md), [TCP server · frame decoder](12-tcp/12d.md) | [Linux · include/linux/bitfield.h][@raw-bitfield-h] |
| Signals, atomics and memory barriers | [Message broker · signals](07-broker/07a.md), [Parallel search · atomics](09-search/09d.md), [Parallel search · atomic ring](09-search/09g.md), [Queue driver · wait queues](K03-driver/K03b.md), [Linux monitor · napi simulation](13-monitor/13d.md) | [C11 draft · §§5.1.2.4, 7.17][@cc] · [Linux · memory barriers][@docs-memory-barriers] |
| Calling conventions and optimization | [SIMD · assembly](A01-cpu/A01a.md), [SIMD · benchmarking](A01-cpu/A01b.md), [SIMD · vector intrinsics](A01-cpu/A01c.md) | [Apple ARM64 ABI][@abi] · [LLVM vectorizers][@vec] |
| Macros, inline functions and attributes | [Unix tools · final project](01-unix-tools/01-final.md), [Kernel allocators · slab](K01-pages/K01c.md), [Status device · kernel module](K02-module/K02a.md), [Status device · kernel list](K02-module/K02b.md), [Kernel patch · final project](K04-kernel/K04-final.md) | [Linux · compiler dialect][@docs-programming-language] · [Clang · attributes][@clang-attributereference] |
| Kernel operation tables and callbacks | [Status device · character device](K02-module/K02c.md), [Queue driver · wait queues](K03-driver/K03b.md), [xv6 · syscall counter](11-xv6/11b.md), [Kernel patch · seq file](K04-kernel/K04d.md) | [Linux · VFS][@vfs] · [Linux · seq_file][@docs-seq-file] |
| Wire and storage formats | [TCP server · frame decoder](12-tcp/12d.md), [UDP transfer · dns](N01-udp/N01b.md), [Packet analysis · ethernet](N02-packets/N02a.md), [Filesystem · block io](S01-filesystem/S01c.md), [Journaled storage · journal records](S02-storage/S02a.md) | [Linux · unaligned access][@docs-unaligned-memory-access] |
| Linkage, pointer lifetime and recursion | [Unix tools · final project](01-unix-tools/01-final.md), [Byte buffers · field views](02-text/02c.md), [Virtual memory · memory ranges](06-memory/06f.md) | *CS:APP* · §7.6 |
| Process maps, fork and threads | [Unix shell · elf loading](04-shell/04g.md), [Virtual memory · copy on write](06-memory/06d.md), [Parallel search · atomics](09-search/09d.md) | *The Linux Programming Interface* · §24.2.2 |
| ARM64 entry and protection faults | [SIMD · assembly](A01-cpu/A01a.md), [Kernel patch · arm64 exceptions](K04-kernel/K04b.md), [xv6 · pid page](11-xv6/11c.md) | [Linux · ARM64 memory layout][@docs-memory] |
| Throughput and elapsed time | [Parallel search · final project](09-search/09-final.md), [Linux monitor · process sampling](13-monitor/13a.md), [SIMD · final project](A01-cpu/A01-final.md) | *Systems Performance* · §12.3.5 · [C++ steady_clock][@en-steady-clock] |
| Scheduling policy and lock ownership | [Scheduling · feedback queues](10-scheduler/10b.md), [Scheduling · wakeup latency](10-scheduler/10c.md), [Scheduling · priority inheritance](10-scheduler/10d.md), [Queue driver · device io](K03-driver/K03a.md), [Linux monitor · scheduler latency](13-monitor/13c.md) | [Linux · lock types][@locks] |
| Driver lifecycle and deferred execution | [Status device · character device](K02-module/K02c.md), [Queue driver · wait queues](K03-driver/K03b.md), [Queue driver · delayed work](K03-driver/K03c.md), [Linux monitor · network interrupts](13-monitor/13e.md) | [Linux · generic IRQ handling][@docs-genericirq] · [Linux · workqueues][@docs-workqueue] |
| DMA and receive bursts | [Linux monitor · napi simulation](13-monitor/13d.md), [Linux monitor · network interrupts](13-monitor/13e.md), [Linux monitor · final project](13-monitor/13-final.md) | [Linux · DMA API guide][@docs-dma-api-howto] · [Linux · NAPI][@irq] |
| C++ ownership, moves and resource cleanup | [Binary records · raii](08-records/08a.md), [Binary records · move semantics](08-records/08b.md), [Binary records · mapped files](08-records/08c.md), [HTTP server · eventfd](N03-http/N03e.md) | *Effective Modern C++* · Items 17–20 |
| Generic readers and C interoperability | [Binary records · record parser](08-records/08d.md), [Binary records · virtual dispatch](08-records/08e.md), [Binary records · final project](08-records/08-final.md) | *A Tour of C++* · §§3.2, 8.2, 15.4 |
| Trees, sorting and graph traversal | [Unix shell · syntax tree](04-shell/04i.md), [Virtual memory · memory ranges](06-memory/06f.md), [Virtual memory · red black tree](06-memory/06g.md), [Packet analysis · ipv4](N02-packets/N02b.md), [Packet analysis · reachability](N02-packets/N02e.md), [Packet analysis · shortest paths](N02-packets/N02f.md), [Packet analysis · union find](N02-packets/N02g.md), [Filesystem · inodes](S01-filesystem/S01d.md), [Linux monitor · scheduler latency](13-monitor/13c.md), [Linux monitor · trace sorting](13-monitor/13f.md), [Kernel patch · build order](K04-kernel/K04e.md), [Kernel patch · final project](K04-kernel/K04-final.md), [Distributed testing · linearizability](D04-simulation/D04c.md) | *Open Data Structures* · Chs. 6, 9, 11, 12, 14 |
| Cache behavior and exception entry | [SIMD · benchmarking](A01-cpu/A01b.md), [SIMD · cache simulator](A01-cpu/A01d.md), [Kernel patch · arm64 exceptions](K04-kernel/K04b.md), [xv6 · syscall counter](11-xv6/11b.md), [Kernel patch · boot](K04-kernel/K04a.md) | *Computer Organization and Design ARM Edition* · Chs. 4–5 |
| Darwin and Mach | [macOS monitor · mach o](M01-darwin/M01a.md), [macOS monitor · mach messages](M01-darwin/M01b.md), [macOS monitor · memory regions](M01-darwin/M01c.md), [macOS monitor · xnu trace](M01-darwin/M01g.md) | [XNU source][@github-xnu] |
| Event loops and asynchronous services | [HTTP server · epoll](N03-http/N03c.md), [HTTP server · final project](N03-http/N03-final.md), [macOS monitor · kqueue](M01-darwin/M01d.md), [macOS monitor · dispatch](M01-darwin/M01e.md), [macOS monitor · xpc](M01-darwin/M01f.md) | [Apple · Dispatch][@developer-dispatch] · [Apple · XPC][@xpc] |
| Consensus and recovery | [Journaled storage · recovery](S02-storage/S02b.md), [Replication · deduplication](D01-replica/D01a.md), [Raft · elections](D02-consensus/D02a.md), [Raft · log replication](D02-consensus/D02b.md), [Raft · recovery](D02-consensus/D02c.md), [Raft · final project](D02-consensus/D02-final.md) | [Raft paper · §§5, 8][@raft] |
| Placement and migration | [Sharding · consistent hashing](D03-shards/D03a.md), [Sharding · routing](D03-shards/D03b.md), [Sharding · range migration](D03-shards/D03c.md), [Sharding · final project](D03-shards/D03-final.md) | *DDIA* · Ch. 6 |
| Replaying failures and checking histories | [Distributed testing · virtual clock](D04-simulation/D04a.md), [Distributed testing · fault injection](D04-simulation/D04b.md), [Distributed testing · linearizability](D04-simulation/D04c.md), [Distributed testing · final project](D04-simulation/D04-final.md) | [FoundationDB · testing][@apple-testing] |
| Build, debug and regression tests | [Unix tools · echo](01-unix-tools/01a.md), [Unix tools · tests](01-unix-tools/01b.md), [Unix tools · final project](01-unix-tools/01-final.md), [Byte buffers · resizable array](02-text/02a.md), [Parallel search · atomics](09-search/09d.md), [TCP server · final project](12-tcp/12-final.md) | [*Pro Git* · §2.2 · Recording Changes][@git] · [Clang · UndefinedBehaviorSanitizer][@ubsan] |
| ELF, dynamic linking and visibility | [Byte buffers · dlopen](02-text/02e.md), [Byte buffers · final project](02-text/02-final.md), [Unix shell · elf loading](04-shell/04g.md) | [dlopen(3)][@man7-dlopen-3] |
| CPU execution, cache lines and SIMD | [Virtual memory · memory trace](06-memory/06a.md), [Parallel search · atomics](09-search/09d.md), [SIMD · assembly](A01-cpu/A01a.md), [SIMD · benchmarking](A01-cpu/A01b.md), [SIMD · vector intrinsics](A01-cpu/A01c.md), [SIMD · final project](A01-cpu/A01-final.md) | [System V AMD64 ABI][@gitlab-x86-64-abi] · [Intel intrinsics guide][@intel-index] |
| C++ views, exception guarantees and type erasure | [Binary records · record parser](08-records/08d.md), [Binary records · exception safety](08-records/08f.md), [Binary records · visitors](08-records/08g.md), [Binary records · final project](08-records/08-final.md) | [C++ Core Guidelines][@cpp] |
| Lock selection and read-heavy data | [Parallel search · atomics](09-search/09d.md), [Parallel search · reader writer locks](09-search/09f.md), [Parallel search · work queue](09-search/09e.md), [Parallel search · atomic ring](09-search/09g.md) | [pthread_rwlock_rdlock(3p)][@man7-pthread-rwlock-rdlock-3p] |
| Isolation, credentials and resource limits | [Unix shell · fork exec](04-shell/04a.md), [xv6 · namespaces](11-xv6/11f.md), [UDP transfer · relay](N01-udp/N01c.md), [HTTP server · responses](N03-http/N03b.md) | [Linux · cgroup v2][@docs-cgroup-v2] |
| HTTPS and TLS | [HTTP server · certificates](N03-http/N03f.md), [HTTP server · final project](N03-http/N03-final.md) | [OpenSSL · blocking TLS client][@docs-ossl-guide-tls-client-block] |
| Readiness, completion and tracing | [HTTP server · epoll](N03-http/N03c.md), [Linux monitor · scheduler latency](13-monitor/13c.md) | [io_uring(7)][@man7-io-uring-7] · [Linux · BPF documentation][@docs-bpf] |
| UTF-8, floats and object bytes | [Unix tools · wc](01-unix-tools/01d.md), [Unix tools · hexdump](01-unix-tools/01e.md), [Byte buffers · field views](02-text/02c.md) | [RFC 3629 · UTF-8][@utf] |
| Transactions, discovery and load balancing | [Sharding · routing](D03-shards/D03b.md), [Sharding · range migration](D03-shards/D03c.md) | *DDIA* · Ch. 9 |
| Exhaustive decoding and round trips | [CPU · instruction words](cpu/decode.md), [Assembler · operands](linker/encode.md) | [EECS 370 · machine instructions][@eecs-machine] |
| Symbol resolution and relocation | [Assembler · symbols](linker/labels.md), [Linker · fixups](linker/layout.md) | [ELF · relocation][@elf-reloc] |
| Forwarding and stalling | [Pipeline · forwarding](pipeline/bypass.md), [Pipeline · loads](pipeline/stall.md) | [Brown · data hazards][@brown-pipe] |
| Differential execution | [Pipeline · final](pipeline/compare.md), [Bytecode · final](bytecode/compare.md) | [EECS 370 · pipeline simulation][@eecs-pipe] |
| Lexical scope and stack slots | [Interpreter · resolution](interpreter/resolve.md), [Bytecode · names](bytecode/emit.md) | [Cornell · environments][@cornell-env] |
| Temporary roots at collection points | [Collector · roots](collector/protect.md), [Collector · final](collector/runtime.md) | [LLVM · GC roots][@llvm-gc] |
| Index validation and execution plans | [B+ tree · final](bplus/check.md), [Query engine · final](query/compare.md) | [SQLite · query plans][@sqlite-eqp] |
| Two-phase locking and rollback | [Transactions · locks](transactions/locks.md), [Transactions · rollback](transactions/rollback.md) | [Berkeley · locking][@db-locks] |

[Browse the DSA index](dsa.md), [All projects](README.md)

<!-- Generated source links · npm run knowledge:sync -->

[@raw-table-h]: https://raw.githubusercontent.com/drh/cii/master/include/table.h
[@docs-list]: https://docs.kernel.org/core-api/list.html
[@docs-kref]: https://docs.kernel.org/core-api/kref.html
[@docs-coding-style]: https://docs.kernel.org/process/coding-style.html
[@clang-usersmanual]: https://clang.llvm.org/docs/UsersManual.html
[@raw-allocator-zig]: https://raw.githubusercontent.com/ziglang/zig/0.14.1/lib/std/mem/Allocator.zig
[@raw-bitfield-h]: https://raw.githubusercontent.com/torvalds/linux/master/include/linux/bitfield.h
[@cc]: https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf
[@docs-memory-barriers]: https://docs.kernel.org/core-api/wrappers/memory-barriers.html
[@abi]: https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms
[@vec]: https://llvm.org/docs/Vectorizers.html
[@docs-programming-language]: https://docs.kernel.org/process/programming-language.html
[@clang-attributereference]: https://clang.llvm.org/docs/AttributeReference.html
[@vfs]: https://docs.kernel.org/filesystems/vfs.html
[@docs-seq-file]: https://docs.kernel.org/filesystems/seq_file.html
[@docs-unaligned-memory-access]: https://docs.kernel.org/core-api/unaligned-memory-access.html
[@docs-memory]: https://docs.kernel.org/arch/arm64/memory.html
[@en-steady-clock]: https://en.cppreference.com/w/cpp/chrono/steady_clock.html
[@locks]: https://docs.kernel.org/locking/locktypes.html
[@docs-genericirq]: https://docs.kernel.org/core-api/genericirq.html
[@docs-workqueue]: https://docs.kernel.org/core-api/workqueue.html
[@docs-dma-api-howto]: https://docs.kernel.org/core-api/dma-api-howto.html
[@irq]: https://docs.kernel.org/networking/napi.html
[@github-xnu]: https://github.com/apple-oss-distributions/xnu
[@developer-dispatch]: https://developer.apple.com/documentation/dispatch
[@xpc]: https://developer.apple.com/documentation/xpc
[@raft]: https://raft.github.io/raft.pdf
[@apple-testing]: https://apple.github.io/foundationdb/testing.html
[@git]: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository
[@ubsan]: https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html
[@man7-dlopen-3]: https://man7.org/linux/man-pages/man3/dlopen.3.html
[@gitlab-x86-64-abi]: https://gitlab.com/x86-psABIs/x86-64-ABI
[@intel-index]: https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html
[@cpp]: https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines
[@man7-pthread-rwlock-rdlock-3p]: https://man7.org/linux/man-pages/man3/pthread_rwlock_rdlock.3p.html
[@docs-cgroup-v2]: https://docs.kernel.org/admin-guide/cgroup-v2.html
[@docs-ossl-guide-tls-client-block]: https://docs.openssl.org/3.5/man7/ossl-guide-tls-client-block/
[@man7-io-uring-7]: https://man7.org/linux/man-pages/man7/io_uring.7.html
[@docs-bpf]: https://docs.kernel.org/bpf/
[@utf]: https://www.rfc-editor.org/rfc/rfc3629.html
[@eecs-machine]: https://eecs370.github.io/project_1_spec/
[@elf-reloc]: https://gabi.xinuos.com/elf/06-reloc.html
[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
[@cornell-env]: https://cs3110.github.io/textbook/chapters/interp/environment.html
[@llvm-gc]: https://llvm.org/docs/GarbageCollection.html
[@sqlite-eqp]: https://www.sqlite.org/eqp.html
[@db-locks]: https://cs186berkeley.net/notes/note12/
