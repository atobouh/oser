# Books and editions

[Technique and source index](techniques.md) · [DSA index](dsa.md) · [All projects](README.md)

**§9.6.2** means Chapter 9, Section 6, Subsection 2. A single page number gives the start of the reading. Only freely readable books and manuals have links. Other entries give the edition and exact reading in plain text. Supporting links lead to public documentation, code and papers.

The edition in each row applies to the section references throughout the projects. The C examples use C17. In *Modern C* and Beej’s online text, use the material common to C17 and later editions. The linked C11 committee draft covers the core rules used here, including atomics.

For Darwin, Singh and Dalrymple describe earlier versions of macOS. Use the linked Apple documentation and installed SDK headers for current interfaces. Patterson and Hennessy use a teaching subset of ARM. Use Apple’s ABI for code that runs on Apple silicon.

**Book background** marks a related explanation. Use the accompanying reference for the exact API or algorithm. Love, Corbet and Gorman describe older Linux kernels. Check the linked kernel docs and your source tree for current behavior. CS:APP uses x86-64 for machine code. The [SIMD word counter project](A01-cpu/README.md) covers AArch64 on Apple silicon and x86-64 on Linux.

## Systems, operating systems and networking

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *The Linux Programming Interface* | Michael Kerrisk · 2010 | Print or ebook reference | [Unix tools](01-unix-tools/README.md), [Byte buffers](02-text/README.md), [Unix shell](04-shell/README.md), [Allocators](05-allocators/README.md), [Virtual memory](06-memory/README.md), [Message broker](07-broker/README.md), [Parallel search](09-search/README.md), [Scheduling](10-scheduler/README.md), [xv6](11-xv6/README.md), [TCP server](12-tcp/README.md), [Linux monitor](13-monitor/README.md), [UDP transfer](N01-udp/README.md), [Packet analysis](N02-packets/README.md), [HTTP server](N03-http/README.md), [Filesystem](S01-filesystem/README.md), [Status device](K02-module/README.md), [Queue driver](K03-driver/README.md), [Kernel patch](K04-kernel/README.md), [Journaled storage](S02-storage/README.md), [Kernel testing](Q01-releases/README.md) |
| *Computer Systems: A Programmer’s Perspective (CS:APP)* | Randal Bryant & David O’Hallaron · 3rd US ed. | Print or ebook reference | [Unix tools](01-unix-tools/README.md), [Byte buffers](02-text/README.md), [Unix shell](04-shell/README.md), [Allocators](05-allocators/README.md), [Virtual memory](06-memory/README.md), [Message broker](07-broker/README.md), [Parallel search](09-search/README.md), [xv6](11-xv6/README.md), [TCP server](12-tcp/README.md), [Packet analysis](N02-packets/README.md), [HTTP server](N03-http/README.md), [Kernel allocators](K01-pages/README.md), [Filesystem](S01-filesystem/README.md), [Kernel patch](K04-kernel/README.md), [SIMD](A01-cpu/README.md), [Journaled storage](S02-storage/README.md) |
| [*Operating Systems: Three Easy Pieces (OSTEP)*][@pages-ostep] | Remzi & Andrea Arpaci-Dusseau · v1.10 | Free chapters | [Allocators](05-allocators/README.md), [Virtual memory](06-memory/README.md), [Message broker](07-broker/README.md), [Parallel search](09-search/README.md), [Scheduling](10-scheduler/README.md), [xv6](11-xv6/README.md), [Linux monitor](13-monitor/README.md), [Kernel allocators](K01-pages/README.md), [Filesystem](S01-filesystem/README.md), [Journaled storage](S02-storage/README.md), [Replication](D01-replica/README.md), [Kernel testing](Q01-releases/README.md) |
| *Computer Networking: A Top-Down Approach* | James Kurose & Keith Ross · 8th ed. | Print or ebook reference | [TCP server](12-tcp/README.md), [UDP transfer](N01-udp/README.md), [Packet analysis](N02-packets/README.md), [HTTP server](N03-http/README.md), [Replication](D01-replica/README.md), [Kernel testing](Q01-releases/README.md) |
| *Systems Performance: Enterprise and the Cloud* | Brendan Gregg · 2nd ed. | Print or ebook reference | [Unix shell](04-shell/README.md), [Scheduling](10-scheduler/README.md), [TCP server](12-tcp/README.md), [Linux monitor](13-monitor/README.md), [UDP transfer](N01-udp/README.md), [Packet analysis](N02-packets/README.md), [Kernel patch](K04-kernel/README.md), [SIMD](A01-cpu/README.md), [Kernel testing](Q01-releases/README.md) |
| *Operating System Concepts* | Abraham Silberschatz, Peter Galvin & Greg Gagne · 10th ed. | Print or ebook reference | [Scheduling](10-scheduler/README.md) |

## C, C++ and processor architecture

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *The C Programming Language* | Brian Kernighan & Dennis Ritchie · 2nd ed. | Print or ebook reference | [Unix tools](01-unix-tools/README.md) |
| *C Interfaces and Implementations* | David Hanson · 1st ed. | Print or ebook reference | [Unix tools](01-unix-tools/README.md), [Byte buffers](02-text/README.md), [LRU cache](03-cache/README.md), [Unix shell](04-shell/README.md), [Allocators](05-allocators/README.md), [Message broker](07-broker/README.md), [TCP server](12-tcp/README.md), [Kernel allocators](K01-pages/README.md), [Filesystem](S01-filesystem/README.md), [Journaled storage](S02-storage/README.md) |
| [*Beej’s Guide to C Programming*][@beej] | Brian “Beej Jorgensen” Hall · v1.1.0 | Free chapters | [Unix tools](01-unix-tools/README.md), [Byte buffers](02-text/README.md), [LRU cache](03-cache/README.md), [Unix shell](04-shell/README.md), [Allocators](05-allocators/README.md), [Virtual memory](06-memory/README.md), [Message broker](07-broker/README.md), [Parallel search](09-search/README.md), [xv6](11-xv6/README.md), [TCP server](12-tcp/README.md), [Kernel allocators](K01-pages/README.md), [Filesystem](S01-filesystem/README.md), [Status device](K02-module/README.md), [Queue driver](K03-driver/README.md), [Kernel patch](K04-kernel/README.md), [SIMD](A01-cpu/README.md) |
| *Modern C* | Jens Gustedt · 3rd ed., C23 | Print or ebook reference | [Allocators](05-allocators/README.md), [TCP server](12-tcp/README.md) |
| *Algorithms (Sedgewick and Wayne)* | Robert Sedgewick and Kevin Wayne · 4th ed. | Print or ebook reference | [Linux monitor](13-monitor/README.md), [Packet analysis](N02-packets/README.md), [Kernel patch](K04-kernel/README.md) |
| [*Algorithms (Erickson)*][@jeffe-algorithms] | Jeff Erickson · 1st ed., 2019 | Free textbook | [Parallel search](09-search/README.md) |
| [*Open Data Structures*][@opendatastructures-ods-cpp] | Pat Morin · C++ web edition, with the online binary trie chapter for §13.1 | Free chapters | [Byte buffers](02-text/README.md), [LRU cache](03-cache/README.md), [Unix shell](04-shell/README.md), [Virtual memory](06-memory/README.md), [Message broker](07-broker/README.md), [Parallel search](09-search/README.md), [Scheduling](10-scheduler/README.md), [Linux monitor](13-monitor/README.md), [UDP transfer](N01-udp/README.md), [Packet analysis](N02-packets/README.md), [HTTP server](N03-http/README.md), [Filesystem](S01-filesystem/README.md), [Kernel patch](K04-kernel/README.md), [Journaled storage](S02-storage/README.md), [Distributed testing](D04-simulation/README.md) |
| *A Tour of C++* | Bjarne Stroustrup · 3rd ed. | Print or ebook reference | [Binary records](08-records/README.md), [Parallel search](09-search/README.md), [Packet analysis](N02-packets/README.md), [HTTP server](N03-http/README.md) |
| *Effective Modern C++* | Scott Meyers · 1st ed. | Print or ebook reference | [Allocators](05-allocators/README.md), [Binary records](08-records/README.md), [TCP server](12-tcp/README.md), [HTTP server](N03-http/README.md) |
| *C++ Software Design* | Klaus Iglberger · 1st ed. | Print or ebook reference | [Binary records](08-records/README.md) |
| *C++ High Performance* | Björn Andrist & Viktor Sehr · 2nd ed. | Print or ebook reference | [Binary records](08-records/README.md) |
| *Computer Organization and Design ARM Edition* | David Patterson & John Hennessy · 1st ed. | Print or ebook reference | [Kernel patch](K04-kernel/README.md), [SIMD](A01-cpu/README.md) |
| *C++ Concurrency in Action* | Anthony Williams · 2nd ed. | Print or ebook reference | [Parallel search](09-search/README.md), [HTTP server](N03-http/README.md) |
| *Programming with 64-Bit ARM Assembly Language (64-Bit ARM Assembly)* | Stephen Smith · 2020 | Print or ebook reference | [SIMD](A01-cpu/README.md) |

## Kernel code and memory management

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| [*xv6: a simple, Unix-like teaching operating system*][@pdos-book-riscv-rev5#page=3] | Russ Cox, Frans Kaashoek & Robert Morris · RISC-V rev. 5, 2025 | Free PDF | [Unix tools](01-unix-tools/README.md), [Unix shell](04-shell/README.md), [Virtual memory](06-memory/README.md), [Scheduling](10-scheduler/README.md), [xv6](11-xv6/README.md), [Kernel allocators](K01-pages/README.md), [Filesystem](S01-filesystem/README.md), [Kernel patch](K04-kernel/README.md), [Journaled storage](S02-storage/README.md) |
| *Mac OS X Internals* | Amit Singh · 1st ed., 2016 paperback | Print or ebook reference | [macOS monitor](M01-darwin/README.md) |
| *Advanced Mac OS X Programming* | Mark Dalrymple · 3rd ed. | Print or ebook reference | [HTTP server](N03-http/README.md), [macOS monitor](M01-darwin/README.md) |
| *Linux Kernel Development* | Robert Love · 3rd ed., 2010 | Print or ebook reference | [LRU cache](03-cache/README.md), [Unix shell](04-shell/README.md), [Virtual memory](06-memory/README.md), [Parallel search](09-search/README.md), [Scheduling](10-scheduler/README.md), [Linux monitor](13-monitor/README.md), [Kernel allocators](K01-pages/README.md), [Filesystem](S01-filesystem/README.md), [Status device](K02-module/README.md), [Queue driver](K03-driver/README.md), [Kernel patch](K04-kernel/README.md) |
| [*Linux Device Drivers*][@lwn-ldd3] | Jonathan Corbet, Alessandro Rubini & Greg Kroah-Hartman · 3rd ed., 2005 | Free chapter PDFs | [Linux monitor](13-monitor/README.md), [Kernel allocators](K01-pages/README.md), [Status device](K02-module/README.md), [Queue driver](K03-driver/README.md), [Kernel patch](K04-kernel/README.md) |
| [*Understanding the Linux Virtual Memory Manager (Linux Virtual Memory)*][@kernel-understand] | Mel Gorman · 2004 | Free chapters | [Kernel allocators](K01-pages/README.md) |
| [*The Linux Kernel Module Programming Guide (Kernel Module Guide)*][@sysprog21-lkmpg] | Peter Jay Salzman et al. · sysprog21, September 2026 | Free web book | [Linux monitor](13-monitor/README.md), [Status device](K02-module/README.md), [Queue driver](K03-driver/README.md), [Kernel patch](K04-kernel/README.md), [Kernel testing](Q01-releases/README.md) |

## Storage, distributed systems and operations

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *Designing Data-Intensive Applications (DDIA)* | Martin Kleppmann · 1st ed., 2017 | Print or ebook reference | [Filesystem](S01-filesystem/README.md), [Journaled storage](S02-storage/README.md), [Replication](D01-replica/README.md), [Raft](D02-consensus/README.md), [Sharding](D03-shards/README.md), [Distributed testing](D04-simulation/README.md) |
| [*Site Reliability Engineering*][@sre] | Betsy Beyer et al., eds. · 2016 | Free chapters | [TCP server](12-tcp/README.md), [HTTP server](N03-http/README.md), [Kernel patch](K04-kernel/README.md), [Replication](D01-replica/README.md), [Sharding](D03-shards/README.md), [Distributed testing](D04-simulation/README.md), [Kernel testing](Q01-releases/README.md) |
| [*The Site Reliability Workbook*][@sre-canarying-releases] | Betsy Beyer et al., eds. · 2018 | Free chapters | [Kernel testing](Q01-releases/README.md) |

Further reading for the distributed path includes [van Steen and Tanenbaum · Distributed Systems, 4th ed. (2023)][@distributed-systems-ds4], [MIT · distributed systems][@pdos-6-824] and the [Raft paper][@raft].

## Build tools, testing and debugging

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *Managing Projects with GNU Make* | Robert Mecklenburg · 3rd ed. | Print or ebook reference | [Unix tools](01-unix-tools/README.md) |
| [*Mastering CMake*][@cmake-key-20concepts] | Ken Martin & Bill Hoffman · online edition | Free chapter | [Byte buffers](02-text/README.md) |
| [*Debugging with GDB*][@sourceware-set-watchpoints] | GNU Project · online manual | Free manual | [LRU cache](03-cache/README.md) |
| [*The Fuzzing Book*][@fuzzingbook-home] | Andreas Zeller et al. · online edition | Free chapter | [TCP server](12-tcp/README.md), [HTTP server](N03-http/README.md) |
| [*Pro Git*][@git-scm-v2] | Scott Chacon & Ben Straub · 2nd ed. | Free chapter | [Unix tools](01-unix-tools/README.md), [Kernel patch](K04-kernel/README.md) |

## Architecture, language implementation and databases

| Book or guide | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| [*From Nand to Tetris*][@nand-alu] | Noam Nisan and Shimon Schocken · project materials | Free arithmetic, machine and VM project guides | [16-bit CPU](cpu/README.md), [Assembler and linker](linker/README.md), [Bytecode](bytecode/README.md) |
| [*Building a five-stage pipelined CPU in Ripes*][@brown-pipe] | Brown CSCI 1952y · Spring 2024 | Free illustrated walkthrough | [Pipeline](pipeline/README.md) |
| [*OCaml Programming* · Interpreters][@cornell-parse] | Michael R. Clarkson et al. · online text, Ch. 10 | Free chapters on parsing and evaluation | [Interpreter](interpreter/README.md), [Compiler](bytecode/README.md) |
| [*The Java Virtual Machine Specification*][@jvm-frames] | Oracle · Java SE 21, Chs. 2 and 4 | Free reference on frames and bytecode checks | [Bytecode VM](bytecode/README.md) |
| [*Memory Management and Garbage Collection*][@cornell-gc] | Cornell CS 4120 · Spring 2023 | Free illustrated notes | [Collector](collector/README.md) |
| [*Database Systems* · B+ trees][@db-tree] | Berkeley CS 186 · online notes 3–5, 9–12 | Free notes on storage, joins, plans and concurrency | [B+ tree](bplus/README.md), [Query engine](query/README.md), [Transactions](transactions/README.md) |

<!-- Generated source links · npm run knowledge:sync -->

[@pages-ostep]: https://pages.cs.wisc.edu/~remzi/OSTEP/
[@beej]: https://beej.us/guide/bgc/html/split/
[@jeffe-algorithms]: https://jeffe.cs.illinois.edu/teaching/algorithms/
[@opendatastructures-ods-cpp]: https://opendatastructures.org/ods-cpp/
[@pdos-book-riscv-rev5#page=3]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=3
[@lwn-ldd3]: https://lwn.net/Kernel/LDD3/
[@kernel-understand]: https://www.kernel.org/doc/gorman/html/understand/
[@sysprog21-lkmpg]: https://sysprog21.github.io/lkmpg/
[@sre]: https://sre.google/sre-book/addressing-cascading-failures/
[@sre-canarying-releases]: https://sre.google/workbook/canarying-releases/
[@distributed-systems-ds4]: https://www.distributed-systems.net/index.php/books/ds4/
[@pdos-6-824]: https://pdos.csail.mit.edu/6.824/
[@raft]: https://raft.github.io/raft.pdf
[@cmake-key-20concepts]: https://cmake.org/cmake/help/book/mastering-cmake/chapter/Key%20Concepts.html
[@sourceware-set-watchpoints]: https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html
[@fuzzingbook-home]: https://www.fuzzingbook.org/
[@git-scm-v2]: https://git-scm.com/book/en/v2
[@nand-alu]: https://www.nand2tetris.org/project02
[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@cornell-parse]: https://cs3110.github.io/textbook/chapters/interp/parsing.html
[@jvm-frames]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
[@db-tree]: https://cs186berkeley.net/notes/note4/
