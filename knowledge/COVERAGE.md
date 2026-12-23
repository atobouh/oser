# Where concepts appear

Generated from the build with `npm run knowledge:report`. Inspect [the research questions](RESEARCH.md), [the editorial decisions](REVIEW.md) and [the sequencing review](SEQUENCE.md) before using the counts.

The mapping covers 180 shared concepts and 790 scoped applications in 230 assignments. The source registry holds 649 distinct document addresses. Section links stay with their use. Names in book citations without a URL remain in the prose.

The first 221 assignments are the existing core roadmap. The other 9 are the optional Workshop language sets. 2 concepts appear only in those sets. [Ownership and borrowing in Rust](topics/06-languages.md#ownership-and-borrowing-in-rust) · [Slices and error unions in Zig](topics/06-languages.md#slices-and-error-unions-in-zig).

Of the 180 concepts, 125 reach more than one project, 55 stay within one project, and 10 have a single exercise or final. A repeat can be a reference or an extension. It is evidence of a place to practice, never proof of mastery.

## Sequence checks

For each route the scan starts empty. At each step it credits the topics explicitly linked at that step, then flags direct prerequisites that have not appeared yet. These are useful orientation links. The scan does not credit prose in earlier overviews, prove that optional work was done, or recursively require entire predecessor projects. Foundational assumptions are spelled out in each goal.

| Route | Steps | Topics | Background needed before a first mapped use |
| --- | ---: | ---: | --- |
| Foundation | 74 | 96 | None in this scan |
| OS and Kernels | 47 | 78 | address, allocation, arrays, atomic, bits, bounded, bounds, build, checked, control, cost, cpp, endian, fail, fd, fragment, framing, functions, identity, instructions, integers, layout, linkage, local, measure, paging, paths, pointers, process, race, scan, sockets, state, streams, syscall, tcp, terminal, testing, threads, tree, validation, wire |
| Networking | 28 | 52 | address, arrays, atomic, bits, bounded, bounds, checked, control, cost, endian, instructions, lifetime, measure, partial, paths, pointers, process, race, readiness, scan, sockets, stack, state, streams, syscall, testing, wire |
| Distributed Systems | 27 | 38 | address, arrays, bitmap, bits, bounded, bounds, callbacks, checked, control, cost, counters, fail, fd, functions, hash, integers, ip, lifetime, measure, paths, pointers, scan, sockets, state, streams, syscall, testing, timers, tree |
| Systems Performance | 17 | 36 | address, arrays, atomic, bits, bounded, bounds, build, control, cost, functions, instructions, lifetime, measure, pointers, process, race, state, syscall, tcp, testing, timers, tree |
| Computer Architecture | 15 | 20 | arrays, bounds, build, checked, control, cost, functions, instructions, integers, pointers, timers |
| Languages and Runtimes | 15 | 27 | allocation, arrays, bits, bounds, control, functions, integers, layout, lifetime, pointers, state, text, timers |
| Database Systems | 15 | 31 | arrays, bits, bounds, checked, control, cost, functions, hash, integers, list, race, stack, state, timers, tree |
| Database engineer | 23 | 46 | arrays, bitmap, bits, bounds, checked, control, cpp, fd, functions, integers, layout, list, paths, pointers, race, scan, stack, state, timers, tree |
| Distributed systems engineer | 26 | 43 | arrays, bitmap, bits, bounds, control, cost, counters, fail, fd, functions, hash, integers, measure, partial, paths, pointers, queue, scan, state, testing, tree, validation, wire |
| Kernel engineer | 43 | 80 | address, atomic, build, control, fd, fragment, functions, graph, identity, linkage, measure, race, sockets, stack, state, streams, syscall, terminal, testing, threads, wire |
| Network software engineer | 32 | 68 | bits, cache, callbacks, checked, control, counters, cpp, fd, functions, instructions, integers, layout, measure, partial, paths, pointers, process, raii, stack, state, streams, syscall, testing, validation, wire |

## Concept matrix

Left to right follows first appearance in the full map. A second project is selected when possible. The full list of task applications, prerequisites, parent links and source locators is available in the build at `/knowledge.json`. Open the corresponding topic on the site for the complete reverse index.

### Programs and tools

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Values, branches and loops](topics/01-programs.md#values-branches-and-loops) | — | [unix/echo](../curriculum/01-unix-tools/01a.md) | Single use | 1 / 1 |
| [Functions and contracts](topics/01-programs.md#functions-and-contracts) | control | [unix/echo](../curriculum/01-unix-tools/01a.md) | [buffers/libbytes](../curriculum/02-text/02-final.md) | 4 / 4 |
| [Shell commands and redirection](topics/01-programs.md#shell-commands-and-redirection) | — | [unix/echo](../curriculum/01-unix-tools/01a.md) | Single use | 1 / 1 |
| [From source to executable](topics/01-programs.md#from-source-to-executable) | functions | [unix/echo](../curriculum/01-unix-tools/01a.md) | [parallel-search/reverse-lines](../curriculum/09-search/09a.md) | 6 / 4 |
| [Declarations, symbols and loading](topics/01-programs.md#declarations-symbols-and-loading) | build | [unix/command-suite](../curriculum/01-unix-tools/01-final.md) | [buffers/dlopen](../curriculum/02-text/02e.md) | 8 / 6 |
| [Preprocessing and build dependencies](topics/01-programs.md#preprocessing-and-build-dependencies) | build | [unix/command-suite](../curriculum/01-unix-tools/01-final.md) | [buffers/libbytes](../curriculum/02-text/02-final.md) | 9 / 7 |
| [Repeatable tests and regression cases](topics/01-programs.md#repeatable-tests-and-regression-cases) | functions | [unix/tests](../curriculum/01-unix-tools/01b.md) | [allocators/alignment](../curriculum/05-allocators/05a.md) | 16 / 15 |
| [Diagnostics and debugging](topics/01-programs.md#diagnostics-and-debugging) | build | [unix/tests](../curriculum/01-unix-tools/01b.md) | [lru-cache/bitmap](../curriculum/03-cache/03c.md) | 3 / 3 |
| [Runtime checking and undefined behavior](topics/01-programs.md#runtime-checking-and-undefined-behavior) | testing, bounds | [unix/head](../curriculum/01-unix-tools/01f.md) | [buffers/resizable-array](../curriculum/02-text/02a.md) | 4 / 4 |
| [Arguments to a program](topics/01-programs.md#arguments-to-a-program) | terminal, arrays | [unix/echo](../curriculum/01-unix-tools/01a.md) | [shell/parsing](../curriculum/04-shell/04d.md) | 2 / 2 |
| [Standard streams and exit status](topics/01-programs.md#standard-streams-and-exit-status) | terminal, functions | [unix/echo](../curriculum/01-unix-tools/01a.md) | [shell/fork-exec](../curriculum/04-shell/04a.md) | 5 / 4 |
| [Buffered I/O and EOF](topics/01-programs.md#buffered-io-and-eof) | streams | [unix/cat](../curriculum/01-unix-tools/01c.md) | [buffers/line-reader](../curriculum/02-text/02b.md) | 5 / 3 |
| [Failure contracts and cleanup](topics/01-programs.md#failure-contracts-and-cleanup) | functions | [unix/cat](../curriculum/01-unix-tools/01c.md) | [buffers/resizable-array](../curriculum/02-text/02a.md) | 23 / 15 |

### Bytes, objects and memory

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Bits, bytes and masks](topics/02-data.md#bits-bytes-and-masks) | — | [unix/wc](../curriculum/01-unix-tools/01d.md) | [lru-cache/bitmap](../curriculum/03-cache/03c.md) | 9 / 7 |
| [Integer range and conversion](topics/02-data.md#integer-range-and-conversion) | bits | [unix/wc](../curriculum/01-unix-tools/01d.md) | [lru-cache/bitmap](../curriculum/03-cache/03c.md) | 5 / 4 |
| [Checked sizes and limits](topics/02-data.md#checked-sizes-and-limits) | integers | [unix/wc](../curriculum/01-unix-tools/01d.md) | [allocators/alignment](../curriculum/05-allocators/05a.md) | 12 / 8 |
| [Floating-point precision](topics/02-data.md#floating-point-precision) | bits | [unix/hexdump](../curriculum/01-unix-tools/01e.md) | Single use | 1 / 1 |
| [Byte order](topics/02-data.md#byte-order) | bits | [unix/hexdump](../curriculum/01-unix-tools/01e.md) | [tcp/frame-encoder](../curriculum/12-tcp/12c.md) | 4 / 4 |
| [Arrays and indexing](topics/02-data.md#arrays-and-indexing) | control | [unix/echo](../curriculum/01-unix-tools/01a.md) | [buffers/resizable-array](../curriculum/02-text/02a.md) | 4 / 3 |
| [C strings and sentinels](topics/02-data.md#c-strings-and-sentinels) | arrays | [unix/echo](../curriculum/01-unix-tools/01a.md) | [unix/grep](../curriculum/01-unix-tools/01h.md) | 2 / 1 |
| [Text, characters and encodings](topics/02-data.md#text-characters-and-encodings) | strings, bits | [unix/wc](../curriculum/01-unix-tools/01d.md) | [rust-practice/longest](../curriculum/rust-practice/longest.md) | 2 / 2 |
| [Pointers and indirection](topics/02-data.md#pointers-and-indirection) | functions | [unix/head](../curriculum/01-unix-tools/01f.md) | [kernel-patch/seq-file](../curriculum/K04-kernel/K04d.md) | 4 / 3 |
| [Ranges and pointer arithmetic](topics/02-data.md#ranges-and-pointer-arithmetic) | pointers, arrays | [unix/head](../curriculum/01-unix-tools/01f.md) | [buffers/resizable-array](../curriculum/02-text/02a.md) | 12 / 9 |
| [Object lifetime and ownership](topics/02-data.md#object-lifetime-and-ownership) | pointers | [unix/head](../curriculum/01-unix-tools/01f.md) | [buffers/resizable-array](../curriculum/02-text/02a.md) | 35 / 19 |
| [Borrowed views and invalidation](topics/02-data.md#borrowed-views-and-invalidation) | lifetime, bounds | [buffers/field-views](../curriculum/02-text/02c.md) | [records/mapped-files](../curriculum/08-records/08c.md) | 12 / 9 |
| [Aliasing and typed access](topics/02-data.md#aliasing-and-typed-access) | pointers, lifetime | [buffers/field-views](../curriculum/02-text/02c.md) | [allocators/object-pool](../curriculum/05-allocators/05c.md) | 6 / 4 |
| [Record layout and alignment](topics/02-data.md#record-layout-and-alignment) | bits, arrays | [buffers/libbytes](../curriculum/02-text/02-final.md) | [lru-cache/linked-list](../curriculum/03-cache/03a.md) | 13 / 8 |
| [Tags and variants](topics/02-data.md#tags-and-variants) | layout, control | [shell/parsing](../curriculum/04-shell/04d.md) | [records/record-parser](../curriculum/08-records/08d.md) | 6 / 5 |
| [Callbacks and dispatch](topics/02-data.md#callbacks-and-dispatch) | pointers, functions | [unix/command-suite](../curriculum/01-unix-tools/01-final.md) | [lru-cache/hash-table](../curriculum/03-cache/03b.md) | 10 / 8 |
| [Dynamic allocation and failure](topics/02-data.md#dynamic-allocation-and-failure) | lifetime, checked, fail | [unix/grep](../curriculum/01-unix-tools/01h.md) | [buffers/resizable-array](../curriculum/02-text/02a.md) | 12 / 7 |
| [Free space and fragmentation](topics/02-data.md#free-space-and-fragmentation) | allocation, layout | [allocators/object-pool](../curriculum/05-allocators/05c.md) | [kernel-allocators/buddy](../curriculum/K01-pages/K01b.md) | 5 / 2 |
| [Regions and bulk lifetimes](topics/02-data.md#regions-and-bulk-lifetimes) | allocation, layout | [allocators/arena](../curriculum/05-allocators/05b.md) | [records/librecords](../curriculum/08-records/08-final.md) | 4 / 2 |
| [Pools, slots and free lists](topics/02-data.md#pools-slots-and-free-lists) | allocation, layout | [allocators/object-pool](../curriculum/05-allocators/05c.md) | [kernel-allocators/slab](../curriculum/K01-pages/K01c.md) | 5 / 3 |
| [Stable identity across reuse](topics/02-data.md#stable-identity-across-reuse) | control | [lru-cache/bitmap](../curriculum/03-cache/03c.md) | [broker/topic-routing](../curriculum/07-broker/07-final.md) | 12 / 9 |

### Data structures and algorithms

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Time and space cost](topics/03-algorithms.md#time-and-space-cost) | control | [buffers/resizable-array](../curriculum/02-text/02a.md) | [lru-cache/hash-table](../curriculum/03-cache/03b.md) | 6 / 4 |
| [State machines and invariants](topics/03-algorithms.md#state-machines-and-invariants) | control | [unix/wc](../curriculum/01-unix-tools/01d.md) | [shell/job-control](../curriculum/04-shell/04f.md) | 12 / 10 |
| [Dynamic arrays and amortized cost](topics/03-algorithms.md#dynamic-arrays-and-amortized-cost) | arrays, cost | [buffers/resizable-array](../curriculum/02-text/02a.md) | [lru-cache/hash-table](../curriculum/03-cache/03b.md) | 5 / 3 |
| [Scans, windows and parsing](topics/03-algorithms.md#scans-windows-and-parsing) | arrays, state | [unix/wc](../curriculum/01-unix-tools/01d.md) | [buffers/line-reader](../curriculum/02-text/02b.md) | 12 / 8 |
| [Linked lists](topics/03-algorithms.md#linked-lists) | pointers, lifetime | [lru-cache/linked-list](../curriculum/03-cache/03a.md) | [allocators/object-pool](../curriculum/05-allocators/05c.md) | 3 / 3 |
| [Hash tables and equality](topics/03-algorithms.md#hash-tables-and-equality) | arrays, cost | [lru-cache/hash-table](../curriculum/03-cache/03b.md) | [broker/topic-routing](../curriculum/07-broker/07-final.md) | 9 / 6 |
| [Bitmaps and packed sets](topics/03-algorithms.md#bitmaps-and-packed-sets) | bits, arrays | [lru-cache/bitmap](../curriculum/03-cache/03c.md) | [kernel-allocators/page-bitmap](../curriculum/K01-pages/K01a.md) | 5 / 4 |
| [Queues and circular storage](topics/03-algorithms.md#queues-and-circular-storage) | arrays, state | [shell/pipes](../curriculum/04-shell/04c.md) | [virtual-memory/page-replacement](../curriculum/06-memory/06e.md) | 15 / 12 |
| [Stacks and nested work](topics/03-algorithms.md#stacks-and-nested-work) | arrays | [shell/syntax-tree](../curriculum/04-shell/04i.md) | [virtual-memory/memory-ranges](../curriculum/06-memory/06f.md) | 7 / 6 |
| [Trees and ordered lookup](topics/03-algorithms.md#trees-and-ordered-lookup) | stack | [shell/syntax-tree](../curriculum/04-shell/04i.md) | [virtual-memory/page-tables](../curriculum/06-memory/06b.md) | 9 / 7 |
| [Balanced trees and rotations](topics/03-algorithms.md#balanced-trees-and-rotations) | tree, cost | [virtual-memory/memory-ranges](../curriculum/06-memory/06f.md) | [virtual-memory/red-black-tree](../curriculum/06-memory/06g.md) | 2 / 1 |
| [Heaps and priority queues](topics/03-algorithms.md#heaps-and-priority-queues) | tree, arrays | [scheduling/round-robin](../curriculum/10-scheduler/10a.md) | [http/deadlines](../curriculum/N03-http/N03d.md) | 4 / 3 |
| [Sorting and comparators](topics/03-algorithms.md#sorting-and-comparators) | cost, arrays | [linux-monitor/trace-sorting](../curriculum/13-monitor/13f.md) | [query/group](../curriculum/query/group.md) | 4 / 4 |
| [Graphs and reachability](topics/03-algorithms.md#graphs-and-reachability) | state | [kernel-patch/build-order](../curriculum/K04-kernel/K04e.md) | [packets/reachability](../curriculum/N02-packets/N02e.md) | 7 / 6 |
| [Dependencies and topological order](topics/03-algorithms.md#dependencies-and-topological-order) | graph | [kernel-patch/build-order](../curriculum/K04-kernel/K04e.md) | [transactions/conflicts](../curriculum/transactions/conflicts.md) | 3 / 2 |
| [Shortest paths with nonnegative costs](topics/03-algorithms.md#shortest-paths-with-nonnegative-costs) | graph, cost | [packets/shortest-paths](../curriculum/N02-packets/N02f.md) | Single use | 1 / 1 |
| [Disjoint sets and union-find](topics/03-algorithms.md#disjoint-sets-and-union-find) | graph, arrays | [packets/union-find](../curriculum/N02-packets/N02g.md) | Single use | 1 / 1 |
| [Dynamic programming](topics/03-algorithms.md#dynamic-programming) | cost, arrays | [parallel-search/edit-distance](../curriculum/09-search/09h.md) | Single use | 1 / 1 |
| [Indexes and ordered lookup](topics/03-algorithms.md#indexes-and-ordered-lookup) | tree, cost | [filesystem/inodes](../curriculum/S01-filesystem/S01d.md) | [journal/skip-list](../curriculum/S02-storage/S02d.md) | 4 / 3 |
| [Bloom filters and membership](topics/03-algorithms.md#bloom-filters-and-membership) | bitmap, hash | [journal/bloom-filter](../curriculum/S02-storage/S02e.md) | [journal/key-value-store](../curriculum/S02-storage/S02-final.md) | 2 / 1 |
| [Binary search and range boundaries](topics/03-algorithms.md#binary-search-and-range-boundaries) | arrays, cost | [virtual-memory/memory-ranges](../curriculum/06-memory/06f.md) | [bplus/seek](../curriculum/bplus/seek.md) | 3 / 2 |
| [Recency and eviction](topics/03-algorithms.md#recency-and-eviction) | hash, list | [lru-cache/eviction](../curriculum/03-cache/03-final.md) | [bplus/range](../curriculum/bplus/range.md) | 2 / 2 |

### The machine and virtual memory

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Instructions and registers](topics/04-machine.md#instructions-and-registers) | bits, build | [shell/elf-loading](../curriculum/04-shell/04g.md) | [virtual-memory/memory-trace](../curriculum/06-memory/06a.md) | 6 / 4 |
| [Calling conventions and stack frames](topics/04-machine.md#calling-conventions-and-stack-frames) | instructions, functions | [simd/assembly](../curriculum/A01-cpu/A01a.md) | [simd/word-count](../curriculum/A01-cpu/A01-final.md) | 2 / 1 |
| [Locality and CPU caches](topics/04-machine.md#locality-and-cpu-caches) | instructions, arrays | [virtual-memory/memory-trace](../curriculum/06-memory/06a.md) | [scheduling/wakeup-latency](../curriculum/10-scheduler/10c.md) | 5 / 4 |
| [Vector lanes and scalar tails](topics/04-machine.md#vector-lanes-and-scalar-tails) | instructions, bounds | [simd/benchmarking](../curriculum/A01-cpu/A01b.md) | [simd/vector-intrinsics](../curriculum/A01-cpu/A01c.md) | 3 / 1 |
| [Process address spaces](topics/04-machine.md#process-address-spaces) | pointers, instructions | [shell/elf-loading](../curriculum/04-shell/04g.md) | [virtual-memory/copy-on-write](../curriculum/06-memory/06d.md) | 4 / 4 |
| [Pages, frames and permissions](topics/04-machine.md#pages-frames-and-permissions) | address, bits | [virtual-memory/page-tables](../curriculum/06-memory/06b.md) | [xv6/pid-page](../curriculum/11-xv6/11c.md) | 7 / 5 |
| [Translation caches and invalidation](topics/04-machine.md#translation-caches-and-invalidation) | paging, cache | [virtual-memory/tlb](../curriculum/06-memory/06c.md) | [xv6/pid-page](../curriculum/11-xv6/11c.md) | 3 / 2 |
| [Page faults and copy on write](topics/04-machine.md#page-faults-and-copy-on-write) | paging | [virtual-memory/copy-on-write](../curriculum/06-memory/06d.md) | [xv6/pid-page](../curriculum/11-xv6/11c.md) | 3 / 2 |
| [Page replacement and dirty data](topics/04-machine.md#page-replacement-and-dirty-data) | paging, queue | [virtual-memory/page-replacement](../curriculum/06-memory/06e.md) | [virtual-memory/simulator](../curriculum/06-memory/06-final.md) | 2 / 1 |
| [Physical frame allocation](topics/04-machine.md#physical-frame-allocation) | paging, fragment | [kernel-allocators/page-bitmap](../curriculum/K01-pages/K01a.md) | [kernel-allocators/buddy](../curriculum/K01-pages/K01b.md) | 3 / 1 |

### Processes, files and IPC

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Library calls and system calls](topics/05-unix.md#library-calls-and-system-calls) | functions, fail | [unix/cp](../curriculum/01-unix-tools/01g.md) | [shell/pipelines](../curriculum/04-shell/04-final.md) | 4 / 3 |
| [File descriptors and open files](topics/05-unix.md#file-descriptors-and-open-files) | syscall, streams | [unix/cp](../curriculum/01-unix-tools/01g.md) | [shell/redirection](../curriculum/04-shell/04b.md) | 8 / 7 |
| [Short reads and partial writes](topics/05-unix.md#short-reads-and-partial-writes) | fd, bounds | [unix/cp](../curriculum/01-unix-tools/01g.md) | [tcp/echo](../curriculum/12-tcp/12b.md) | 14 / 8 |
| [Processes, environment and exit](topics/05-unix.md#processes-environment-and-exit) | terminal, streams | [shell/fork-exec](../curriculum/04-shell/04a.md) | [xv6/syscall-counter](../curriculum/11-xv6/11b.md) | 5 / 3 |
| [Fork, exec and wait](topics/05-unix.md#fork-exec-and-wait) | process, fd | [shell/fork-exec](../curriculum/04-shell/04a.md) | [virtual-memory/copy-on-write](../curriculum/06-memory/06d.md) | 5 / 3 |
| [Pipes, blocking and EOF](topics/05-unix.md#pipes-blocking-and-eof) | fd, process | [shell/pipes](../curriculum/04-shell/04c.md) | [xv6/pipe-wakeups](../curriculum/11-xv6/11e.md) | 3 / 2 |
| [Signals and interruption](topics/05-unix.md#signals-and-interruption) | process, fail | [shell/job-control](../curriculum/04-shell/04f.md) | [broker/signals](../curriculum/07-broker/07a.md) | 6 / 3 |
| [Sessions and job control](topics/05-unix.md#sessions-and-job-control) | signals, spawn | [shell/job-control](../curriculum/04-shell/04f.md) | Single use | 1 / 1 |
| [File and anonymous mappings](topics/05-unix.md#file-and-anonymous-mappings) | address, fd, lifetime | [virtual-memory/copy-on-write](../curriculum/06-memory/06d.md) | [broker/shared-memory](../curriculum/07-broker/07b.md) | 6 / 5 |
| [Shared memory](topics/05-unix.md#shared-memory) | mapping | [virtual-memory/copy-on-write](../curriculum/06-memory/06d.md) | [broker/shared-memory](../curriculum/07-broker/07b.md) | 3 / 2 |
| [Paths, directories and inodes](topics/05-unix.md#paths-directories-and-inodes) | fd | [shell/directory-lookup](../curriculum/04-shell/04h.md) | [filesystem/hard-links](../curriculum/S01-filesystem/S01a.md) | 6 / 4 |
| [Authority and confinement](topics/05-unix.md#authority-and-confinement) | paths | [xv6/namespaces](../curriculum/11-xv6/11f.md) | [macos-monitor/mach-o](../curriculum/M01-darwin/M01a.md) | 4 / 4 |

### Language design and resource ownership

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [C++ values and references](topics/06-languages.md#c-values-and-references) | functions, lifetime | [records/raii](../curriculum/08-records/08a.md) | [parallel-search/reverse-lines](../curriculum/09-search/09a.md) | 7 / 3 |
| [RAII and cleanup guarantees](topics/06-languages.md#raii-and-cleanup-guarantees) | cpp, fail | [records/raii](../curriculum/08-records/08a.md) | [parallel-search/file-search](../curriculum/09-search/09b.md) | 7 / 3 |
| [Move semantics and ownership transfer](topics/06-languages.md#move-semantics-and-ownership-transfer) | raii | [records/move-semantics](../curriculum/08-records/08b.md) | [parallel-search/file-search](../curriculum/09-search/09b.md) | 5 / 2 |
| [Templates and constraints](topics/06-languages.md#templates-and-constraints) | cpp | [records/record-parser](../curriculum/08-records/08d.md) | [parallel-search/circular-queue](../curriculum/09-search/09c.md) | 4 / 2 |
| [Runtime polymorphism and captures](topics/06-languages.md#runtime-polymorphism-and-captures) | cpp, callbacks | [records/virtual-dispatch](../curriculum/08-records/08e.md) | [parallel-search/circular-queue](../curriculum/09-search/09c.md) | 6 / 3 |
| [Ownership and borrowing in Rust](topics/06-languages.md#ownership-and-borrowing-in-rust) | lifetime, bounds | [rust-practice/longest](../curriculum/rust-practice/longest.md) | [rust-practice/inventory](../curriculum/rust-practice/inventory.md) | 2 / 1 |
| [Slices and error unions in Zig](topics/06-languages.md#slices-and-error-unions-in-zig) | arrays, fail | [zig-practice/trim](../curriculum/zig-practice/trim.md) | [zig-practice/decoder](../curriculum/zig-practice/decoder.md) | 2 / 1 |

### Concurrency and overload

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Threads and joining](topics/07-concurrency.md#threads-and-joining) | process, lifetime | [parallel-search/atomics](../curriculum/09-search/09d.md) | [http/file-server](../curriculum/N03-http/N03-final.md) | 2 / 2 |
| [Data races and interleavings](topics/07-concurrency.md#data-races-and-interleavings) | threads | [parallel-search/atomics](../curriculum/09-search/09d.md) | [kernel-patch/per-cpu-stats](../curriculum/K04-kernel/K04-final.md) | 4 / 3 |
| [Locks and critical sections](topics/07-concurrency.md#locks-and-critical-sections) | race | [parallel-search/atomics](../curriculum/09-search/09d.md) | [scheduling/priority-inheritance](../curriculum/10-scheduler/10d.md) | 11 / 8 |
| [Deadlock and progress](topics/07-concurrency.md#deadlock-and-progress) | mutex | [parallel-search/work-queue](../curriculum/09-search/09e.md) | [queue-driver/delayed-work](../curriculum/K03-driver/K03c.md) | 5 / 3 |
| [Atomic operations and progress guarantees](topics/07-concurrency.md#atomic-operations-and-progress-guarantees) | race | [parallel-search/atomics](../curriculum/09-search/09d.md) | [parallel-search/atomic-ring](../curriculum/09-search/09g.md) | 4 / 1 |
| [Publication and memory ordering](topics/07-concurrency.md#publication-and-memory-ordering) | atomic, state | [parallel-search/atomics](../curriculum/09-search/09d.md) | [queue-driver/wait-queues](../curriculum/K03-driver/K03b.md) | 7 / 4 |
| [Coherence and false sharing](topics/07-concurrency.md#coherence-and-false-sharing) | threads, cache | [parallel-search/atomics](../curriculum/09-search/09d.md) | [parallel-search/atomic-ring](../curriculum/09-search/09g.md) | 2 / 1 |
| [Bounded queues](topics/07-concurrency.md#bounded-queues) | queue | [shell/pipes](../curriculum/04-shell/04c.md) | [broker/ring-buffer](../curriculum/07-broker/07d.md) | 12 / 6 |
| [Condition variables and predicate waits](topics/07-concurrency.md#condition-variables-and-predicate-waits) | bounded, mutex | [parallel-search/work-queue](../curriculum/09-search/09e.md) | [xv6/pipe-wakeups](../curriculum/11-xv6/11e.md) | 4 / 3 |
| [Counting semaphores](topics/07-concurrency.md#counting-semaphores) | bounded | [broker/ring-buffer](../curriculum/07-broker/07d.md) | [broker/topic-routing](../curriculum/07-broker/07-final.md) | 2 / 1 |
| [Backpressure and overload policy](topics/07-concurrency.md#backpressure-and-overload-policy) | bounded | [broker/topic-routing](../curriculum/07-broker/07-final.md) | [tcp/relay](../curriculum/12-tcp/12f.md) | 6 / 4 |
| [Cancellation and draining](topics/07-concurrency.md#cancellation-and-draining) | threads, wait | [parallel-search/work-queue](../curriculum/09-search/09e.md) | [macos-monitor/memory-monitor](../curriculum/M01-darwin/M01-final.md) | 3 / 2 |

### Networks and protocols

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Sockets and endpoints](topics/08-network.md#sockets-and-endpoints) | fd | [broker/unix-sockets](../curriculum/07-broker/07c.md) | [tcp/loopback](../curriculum/12-tcp/12a.md) | 4 / 2 |
| [Local IPC and message boundaries](topics/08-network.md#local-ipc-and-message-boundaries) | sockets | [broker/unix-sockets](../curriculum/07-broker/07c.md) | Single use | 1 / 1 |
| [Readiness and nonblocking I/O](topics/08-network.md#readiness-and-nonblocking-io) | sockets, partial | [broker/unix-sockets](../curriculum/07-broker/07c.md) | [tcp/relay](../curriculum/12-tcp/12f.md) | 5 / 4 |
| [Event loops and stale events](topics/08-network.md#event-loops-and-stale-events) | readiness, identity | [macos-monitor/kqueue](../curriculum/M01-darwin/M01d.md) | [http/epoll](../curriculum/N03-http/N03c.md) | 4 / 2 |
| [Clocks and deadlines](topics/08-network.md#clocks-and-deadlines) | state | [parallel-search/worker-pool](../curriculum/09-search/09-final.md) | [tcp/relay](../curriculum/12-tcp/12f.md) | 11 / 8 |
| [Wire formats and serialization](topics/08-network.md#wire-formats-and-serialization) | endian, bounds | [broker/shared-memory](../curriculum/07-broker/07b.md) | [tcp/frame-encoder](../curriculum/12-tcp/12c.md) | 7 / 6 |
| [Defensive parsing and input limits](topics/08-network.md#defensive-parsing-and-input-limits) | checked, bounds | [unix/head](../curriculum/01-unix-tools/01f.md) | [shell/parsing](../curriculum/04-shell/04d.md) | 16 / 12 |
| [Framing on a stream](topics/08-network.md#framing-on-a-stream) | wire, scan, validation | [broker/unix-sockets](../curriculum/07-broker/07c.md) | [tcp/echo](../curriculum/12-tcp/12b.md) | 11 / 7 |
| [Addresses, prefixes and routing](topics/08-network.md#addresses-prefixes-and-routing) | bits | [tcp/loopback](../curriculum/12-tcp/12a.md) | [udp/echo](../curriculum/N01-udp/N01a.md) | 6 / 3 |
| [Packet layers and link addresses](topics/08-network.md#packet-layers-and-link-addresses) | ip, wire | [packets/ethernet](../curriculum/N02-packets/N02a.md) | [packets/ipv4](../curriculum/N02-packets/N02b.md) | 3 / 1 |
| [TCP streams and shutdown](topics/08-network.md#tcp-streams-and-shutdown) | sockets, ip, partial | [tcp/loopback](../curriculum/12-tcp/12a.md) | [udp/echo](../curriculum/N01-udp/N01a.md) | 9 / 4 |
| [Flow control and windows](topics/08-network.md#flow-control-and-windows) | tcp, bounded | [tcp/relay](../curriculum/12-tcp/12f.md) | [kernel-testing/workload](../curriculum/Q01-releases/Q01b.md) | 6 / 5 |
| [Datagrams and MTU](topics/08-network.md#datagrams-and-mtu) | sockets, ip | [udp/echo](../curriculum/N01-udp/N01a.md) | [packets/flows](../curriculum/N02-packets/N02c.md) | 3 / 2 |
| [Acknowledgements and retransmission](topics/08-network.md#acknowledgements-and-retransmission) | udp, timers | [udp/retransmission](../curriculum/N01-udp/N01d.md) | [packets/tcp-reassembly](../curriculum/N02-packets/N02d.md) | 5 / 2 |
| [Round trips and timer estimates](topics/08-network.md#round-trips-and-timer-estimates) | retrans | [udp/file-transfer](../curriculum/N01-udp/N01-final.md) | [packets/tcp-reassembly](../curriculum/N02-packets/N02d.md) | 2 / 2 |
| [Name resolution and DNS records](topics/08-network.md#name-resolution-and-dns-records) | ip, wire | [tcp/half-close](../curriculum/12-tcp/12e.md) | [udp/dns](../curriculum/N01-udp/N01b.md) | 4 / 4 |
| [HTTP semantics and message boundaries](topics/08-network.md#http-semantics-and-message-boundaries) | tcp, framing | [http/request-parser](../curriculum/N03-http/N03a.md) | [http/responses](../curriculum/N03-http/N03b.md) | 4 / 1 |
| [Service identity and TLS](topics/08-network.md#service-identity-and-tls) | tcp, dns | [http/certificates](../curriculum/N03-http/N03f.md) | Single use | 1 / 1 |

### Storage and distributed systems

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Block layout and allocation](topics/09-storage.md#block-layout-and-allocation) | paths, checked | [filesystem/block-io](../curriculum/S01-filesystem/S01c.md) | [filesystem/inodes](../curriculum/S01-filesystem/S01d.md) | 3 / 1 |
| [Durability and acknowledgement](topics/09-storage.md#durability-and-acknowledgement) | partial, paths | [filesystem/file-copy](../curriculum/S01-filesystem/S01b.md) | [kernel-testing/rollback](../curriculum/Q01-releases/Q01c.md) | 11 / 5 |
| [Journals and replay](topics/09-storage.md#journals-and-replay) | partial, framing | [filesystem/disk-image](../curriculum/S01-filesystem/S01-final.md) | [journal/journal-records](../curriculum/S02-storage/S02a.md) | 6 / 3 |
| [Checkpoints and atomic publication](topics/09-storage.md#checkpoints-and-atomic-publication) | log, durable | [journal/compaction](../curriculum/S02-storage/S02c.md) | [replication/primary-backup](../curriculum/D01-replica/D01-final.md) | 3 / 2 |
| [Timeouts and retry budgets](topics/09-storage.md#timeouts-and-retry-budgets) | timers, fail | [macos-monitor/xpc](../curriculum/M01-darwin/M01f.md) | [replication/deduplication](../curriculum/D01-replica/D01a.md) | 6 / 4 |
| [Idempotence and duplicate requests](topics/09-storage.md#idempotence-and-duplicate-requests) | retry, identity | [replication/deduplication](../curriculum/D01-replica/D01a.md) | [raft/key-value-store](../curriculum/D02-consensus/D02-final.md) | 4 / 2 |
| [Replication and acknowledgement policy](topics/09-storage.md#replication-and-acknowledgement-policy) | log, durable, retry | [replication/journal-replication](../curriculum/D01-replica/D01b.md) | [raft/log-replication](../curriculum/D02-consensus/D02b.md) | 5 / 3 |
| [Quorums and elections](topics/09-storage.md#quorums-and-elections) | replica | [raft/elections](../curriculum/D02-consensus/D02a.md) | [distributed-testing/fault-injection](../curriculum/D04-simulation/D04b.md) | 4 / 2 |
| [Consensus and log safety](topics/09-storage.md#consensus-and-log-safety) | quorum | [raft/log-replication](../curriculum/D02-consensus/D02b.md) | [raft/recovery](../curriculum/D02-consensus/D02c.md) | 3 / 1 |
| [Linearizability and observable histories](topics/09-storage.md#linearizability-and-observable-histories) | state | [replication/primary-backup](../curriculum/D01-replica/D01-final.md) | [raft/key-value-store](../curriculum/D02-consensus/D02-final.md) | 4 / 3 |
| [Logical clocks and causality](topics/09-storage.md#logical-clocks-and-causality) | state | [linux-monitor/scheduler-latency](../curriculum/13-monitor/13c.md) | [distributed-testing/fault-injection](../curriculum/D04-simulation/D04b.md) | 2 / 2 |
| [Partitioning and placement](topics/09-storage.md#partitioning-and-placement) | hash | [sharding/consistent-hashing](../curriculum/D03-shards/D03a.md) | [sharding/routing](../curriculum/D03-shards/D03b.md) | 4 / 1 |
| [Distributed commit](topics/09-storage.md#distributed-commit) | shard, durable | [sharding/range-migration](../curriculum/D03-shards/D03c.md) | Single use | 1 / 1 |
| [Deterministic simulation and fault injection](topics/09-storage.md#deterministic-simulation-and-fault-injection) | testing, state | [scheduling/round-robin](../curriculum/10-scheduler/10a.md) | [udp/relay](../curriculum/N01-udp/N01c.md) | 7 / 4 |

### Scheduling, kernels and devices

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Scheduling and runnable work](topics/10-kernel.md#scheduling-and-runnable-work) | process, queue | [scheduling/round-robin](../curriculum/10-scheduler/10a.md) | [xv6/weighted-scheduling](../curriculum/11-xv6/11d.md) | 5 / 3 |
| [Fairness, priorities and starvation](topics/10-kernel.md#fairness-priorities-and-starvation) | schedule | [scheduling/feedback-queues](../curriculum/10-scheduler/10b.md) | [scheduling/wakeup-latency](../curriculum/10-scheduler/10c.md) | 4 / 1 |
| [Context switches and preemption](topics/10-kernel.md#context-switches-and-preemption) | schedule, instructions | [scheduling/wakeup-latency](../curriculum/10-scheduler/10c.md) | [xv6/weighted-scheduling](../curriculum/11-xv6/11d.md) | 6 / 3 |
| [Privilege transitions and traps](topics/10-kernel.md#privilege-transitions-and-traps) | instructions, syscall | [scheduling/priority-inheritance](../curriculum/10-scheduler/10d.md) | [xv6/boot](../curriculum/11-xv6/11a.md) | 6 / 5 |
| [Boot and kernel initialization](topics/10-kernel.md#boot-and-kernel-initialization) | trap, paging | [xv6/boot](../curriculum/11-xv6/11a.md) | [kernel-patch/boot](../curriculum/K04-kernel/K04a.md) | 3 / 3 |
| [Isolation and resource limits](topics/10-kernel.md#isolation-and-resource-limits) | process, authority | [xv6/namespaces](../curriculum/11-xv6/11f.md) | [udp/relay](../curriculum/N01-udp/N01c.md) | 2 / 2 |
| [Kernel modules and registration](topics/10-kernel.md#kernel-modules-and-registration) | boot, linkage, fail | [status-device/kernel-module](../curriculum/K02-module/K02a.md) | [kernel-patch/boot](../curriculum/K04-kernel/K04a.md) | 5 / 2 |
| [Device interfaces and partial transfers](topics/10-kernel.md#device-interfaces-and-partial-transfers) | syscall, fd, callbacks | [filesystem/hard-links](../curriculum/S01-filesystem/S01a.md) | [status-device/character-device](../curriculum/K02-module/K02c.md) | 7 / 5 |
| [Execution context and lock choice](topics/10-kernel.md#execution-context-and-lock-choice) | trap, mutex | [scheduling/priority-inheritance](../curriculum/10-scheduler/10d.md) | [status-device/kernel-list](../curriculum/K02-module/K02b.md) | 6 / 3 |
| [DMA and buffer ownership](topics/10-kernel.md#dma-and-buffer-ownership) | lifetime, paging | [status-device/character-device](../curriculum/K02-module/K02c.md) | [linux-monitor/napi-simulation](../curriculum/13-monitor/13d.md) | 2 / 2 |
| [Interrupts and deferred processing](topics/10-kernel.md#interrupts-and-deferred-processing) | trap | [xv6/weighted-scheduling](../curriculum/11-xv6/11d.md) | [kernel-patch/arm64-exceptions](../curriculum/K04-kernel/K04b.md) | 4 / 3 |
| [Mach rights and service lifetime](topics/10-kernel.md#mach-rights-and-service-lifetime) | local, authority | [macos-monitor/mach-messages](../curriculum/M01-darwin/M01b.md) | [macos-monitor/xpc](../curriculum/M01-darwin/M01f.md) | 3 / 1 |

### Measurement and diagnosis

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Benchmark design and reproducibility](topics/11-performance.md#benchmark-design-and-reproducibility) | testing, timers | [parallel-search/worker-pool](../curriculum/09-search/09-final.md) | [kernel-testing/release-comparison](../curriculum/Q01-releases/Q01-final.md) | 10 / 7 |
| [Sampling and counter deltas](topics/11-performance.md#sampling-and-counter-deltas) | measure, identity | [parallel-search/worker-pool](../curriculum/09-search/09-final.md) | [xv6/weighted-scheduling](../curriculum/11-xv6/11d.md) | 9 / 5 |
| [Latency distributions and missing samples](topics/11-performance.md#latency-distributions-and-missing-samples) | measure | [scheduling/round-robin](../curriculum/10-scheduler/10a.md) | [kernel-testing/workload](../curriculum/Q01-releases/Q01b.md) | 8 / 4 |
| [Throughput, saturation and waiting](topics/11-performance.md#throughput-saturation-and-waiting) | counters, bounded | [kernel-testing/workload](../curriculum/Q01-releases/Q01b.md) | [linux-monitor/tcp-queues](../curriculum/13-monitor/13b.md) | 5 / 3 |
| [Tracing and profiling](topics/11-performance.md#tracing-and-profiling) | measure | [status-device/kernel-module](../curriculum/K02-module/K02a.md) | [packets/capture-analysis](../curriculum/N02-packets/N02-final.md) | 5 / 3 |
| [Regression isolation and rollback](topics/11-performance.md#regression-isolation-and-rollback) | measure | [kernel-patch/per-cpu-stats](../curriculum/K04-kernel/K04-final.md) | [kernel-testing/guest-boot](../curriculum/Q01-releases/Q01a.md) | 5 / 3 |

### Processor design and translation

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Boolean logic and selection](topics/12-architecture.md#boolean-logic-and-selection) | bits | [cpu/adder](../curriculum/cpu/adder.md) | [cpu/registers](../curriculum/cpu/registers.md) | 2 / 1 |
| [Adders and fixed-width arithmetic](topics/12-architecture.md#adders-and-fixed-width-arithmetic) | logic, integers | [cpu/adder](../curriculum/cpu/adder.md) | [cpu/registers](../curriculum/cpu/registers.md) | 2 / 1 |
| [Registers and next-state logic](topics/12-architecture.md#registers-and-next-state-logic) | state, logic | [cpu/registers](../curriculum/cpu/registers.md) | [pipeline/stages](../curriculum/pipeline/stages.md) | 5 / 2 |
| [Instruction sets and decoding](topics/12-architecture.md#instruction-sets-and-decoding) | instructions, bits | [cpu/decode](../curriculum/cpu/decode.md) | [linker/encode](../curriculum/linker/encode.md) | 7 / 3 |
| [Symbols and binding](topics/12-architecture.md#symbols-and-binding) | linkage | [linker/labels](../curriculum/linker/labels.md) | [linker/object](../curriculum/linker/object.md) | 3 / 1 |
| [Relocation records](topics/12-architecture.md#relocation-records) | symbols, isa | [linker/object](../curriculum/linker/object.md) | [linker/layout](../curriculum/linker/layout.md) | 3 / 1 |
| [Pipelining and retirement](topics/12-architecture.md#pipelining-and-retirement) | isa, clocked | [pipeline/stages](../curriculum/pipeline/stages.md) | [pipeline/stall](../curriculum/pipeline/stall.md) | 4 / 1 |
| [Data hazards and forwarding](topics/12-architecture.md#data-hazards-and-forwarding) | pipeline | [pipeline/bypass](../curriculum/pipeline/bypass.md) | [pipeline/stall](../curriculum/pipeline/stall.md) | 4 / 1 |
| [Control hazards and squashing](topics/12-architecture.md#control-hazards-and-squashing) | pipeline | [pipeline/redirect](../curriculum/pipeline/redirect.md) | [pipeline/compare](../curriculum/pipeline/compare.md) | 2 / 1 |

### Languages and runtimes

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Tokens and source spans](topics/13-runtimes.md#tokens-and-source-spans) | scan, text | [interpreter/scan](../curriculum/interpreter/scan.md) | [interpreter/run](../curriculum/interpreter/run.md) | 2 / 1 |
| [Grammars and syntax trees](topics/13-runtimes.md#grammars-and-syntax-trees) | tokens, tree | [interpreter/parse](../curriculum/interpreter/parse.md) | [bytecode/emit](../curriculum/bytecode/emit.md) | 4 / 2 |
| [Precedence and associativity](topics/13-runtimes.md#precedence-and-associativity) | syntax | [interpreter/parse](../curriculum/interpreter/parse.md) | [interpreter/run](../curriculum/interpreter/run.md) | 2 / 1 |
| [Lexical scope and environments](topics/13-runtimes.md#lexical-scope-and-environments) | syntax, stack | [interpreter/resolve](../curriculum/interpreter/resolve.md) | [bytecode/emit](../curriculum/bytecode/emit.md) | 4 / 2 |
| [Evaluation and selected branches](topics/13-runtimes.md#evaluation-and-selected-branches) | syntax, control | [interpreter/evaluate](../curriculum/interpreter/evaluate.md) | [bytecode/branches](../curriculum/bytecode/branches.md) | 4 / 2 |
| [Bytecode and stack effects](topics/13-runtimes.md#bytecode-and-stack-effects) | stack, state | [bytecode/stack](../curriculum/bytecode/stack.md) | [collector/runtime](../curriculum/collector/runtime.md) | 4 / 2 |
| [Control flow and join points](topics/13-runtimes.md#control-flow-and-join-points) | graph, bytecode | [bytecode/branches](../curriculum/bytecode/branches.md) | [bytecode/verify](../curriculum/bytecode/verify.md) | 2 / 1 |
| [Bytecode verification](topics/13-runtimes.md#bytecode-verification) | flow-graph | [bytecode/verify](../curriculum/bytecode/verify.md) | [bytecode/compare](../curriculum/bytecode/compare.md) | 2 / 1 |
| [Roots and reachability](topics/13-runtimes.md#roots-and-reachability) | graph, lifetime | [collector/mark](../curriculum/collector/mark.md) | [collector/protect](../curriculum/collector/protect.md) | 2 / 1 |
| [Mark and sweep](topics/13-runtimes.md#mark-and-sweep) | roots, bitmap | [collector/reclaim](../curriculum/collector/reclaim.md) | [collector/runtime](../curriculum/collector/runtime.md) | 2 / 1 |
| [Collection points and temporary roots](topics/13-runtimes.md#collection-points-and-temporary-roots) | roots, allocation | [collector/protect](../curriculum/collector/protect.md) | [collector/runtime](../curriculum/collector/runtime.md) | 2 / 1 |

### Database internals

| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |
| --- | --- | --- | --- | ---: |
| [Database pages and fanout](topics/14-databases.md#database-pages-and-fanout) | layout, checked | [bplus/page](../curriculum/bplus/page.md) | [bplus/build](../curriculum/bplus/build.md) | 2 / 1 |
| [B+ trees and separator keys](topics/14-databases.md#b-trees-and-separator-keys) | index, db-page | [bplus/seek](../curriculum/bplus/seek.md) | [query/compare](../curriculum/query/compare.md) | 4 / 2 |
| [Bulk loading an index](topics/14-databases.md#bulk-loading-an-index) | bplus | [bplus/build](../curriculum/bplus/build.md) | [bplus/check](../curriculum/bplus/check.md) | 2 / 1 |
| [Index range scans](topics/14-databases.md#index-range-scans) | bplus, binary-search | [bplus/range](../curriculum/bplus/range.md) | [bplus/check](../curriculum/bplus/check.md) | 2 / 1 |
| [Rows, keys and multiplicity](topics/14-databases.md#rows-keys-and-multiplicity) | arrays | [query/scan](../curriculum/query/scan.md) | [query/nested](../curriculum/query/nested.md) | 2 / 1 |
| [Iterator execution](topics/14-databases.md#iterator-execution) | rows, state | [query/scan](../curriculum/query/scan.md) | [query/nested](../curriculum/query/nested.md) | 3 / 1 |
| [Joins and matching pairs](topics/14-databases.md#joins-and-matching-pairs) | rows | [query/nested](../curriculum/query/nested.md) | [query/hash](../curriculum/query/hash.md) | 2 / 1 |
| [Grouping and aggregation](topics/14-databases.md#grouping-and-aggregation) | rows, hash | [query/group](../curriculum/query/group.md) | [query/compare](../curriculum/query/compare.md) | 2 / 1 |
| [Physical query plans](topics/14-databases.md#physical-query-plans) | iterator, join, cost | [query/hash](../curriculum/query/hash.md) | [query/compare](../curriculum/query/compare.md) | 2 / 1 |
| [Conflict serializability](topics/14-databases.md#conflict-serializability) | graph, order | [transactions/conflicts](../curriculum/transactions/conflicts.md) | [transactions/transfer](../curriculum/transactions/transfer.md) | 2 / 1 |
| [Two-phase locking](topics/14-databases.md#two-phase-locking) | serial, mutex | [transactions/locks](../curriculum/transactions/locks.md) | [transactions/rollback](../curriculum/transactions/rollback.md) | 3 / 1 |
| [Waits-for graphs](topics/14-databases.md#waits-for-graphs) | two-phase, deadlock | [transactions/deadlock](../curriculum/transactions/deadlock.md) | [transactions/transfer](../curriculum/transactions/transfer.md) | 2 / 1 |
| [Rollback with before-images](topics/14-databases.md#rollback-with-before-images) | two-phase, state | [transactions/rollback](../curriculum/transactions/rollback.md) | [transactions/deadlock](../curriculum/transactions/deadlock.md) | 3 / 1 |
