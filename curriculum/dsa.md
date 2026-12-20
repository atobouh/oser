# Data structures and algorithms index

Find a topic here as you work through the projects. The prefix identifies the project and the final lowercase letter identifies the exercise. For example, N02e is the reachability exercise in Project N02. The final project combines earlier work.

| Topic | Category | Focus | Exercises |
| --- | --- | --- | --- |
| Amortized analysis | Analysis | Spread the cost of occasional buffer growth over a sequence of appends. | [02a](02-text/02a.md) |
| Append-only logs | Data structure | Record ordered changes and replay them to recover state. | [S02a](S02-storage/S02a.md) · [S02b](S02-storage/S02b.md) · [D01b](D01-replica/D01b.md) · [D02b](D02-consensus/D02b.md) |
| B-trees and B+ trees | Data structure | Sketch a multiway directory index and count the block reads. | [S01d](S01-filesystem/S01d.md) |
| Backtracking | Algorithm | Try legal operation orders and undo choices that contradict the model. | [D04c](D04-simulation/D04c.md) |
| Best, average and worst cases | Analysis | Compare ordinary inputs with forced collisions or unfavorable input order. | [03b](03-cache/03b.md) · [13f](13-monitor/13f.md) |
| Big O and auxiliary space | Analysis | Relate input size to time and extra memory for scans, lookups and sorts. | [02a](02-text/02a.md) · [02d](02-text/02d.md) · [03b](03-cache/03b.md) · [06f](06-memory/06f.md) · [13f](13-monitor/13f.md) |
| Binary prefix tries | Data structure | Follow address bits and remember the most specific matching route. | [N02b](N02-packets/N02b.md) |
| Binary search | Algorithm | Halve a search range to locate a neighboring key or bisect a regression. | [06f](06-memory/06f.md) · [K04 final](K04-kernel/K04-final.md) · [D03a](D03-shards/D03a.md) |
| Binary search trees (BST) | Data structure | Order regions by start address and find a predecessor. | [06f](06-memory/06f.md) · [06g](06-memory/06g.md) |
| Binary syntax trees | Data structure | Represent operators as parents and commands as leaves. | [04i](04-shell/04i.md) · [04 final](04-shell/04-final.md) |
| Bitmaps and bitsets | Data structure | Pack membership or allocation state into individual bits. | [03c](03-cache/03c.md) · [03 final](03-cache/03-final.md) · [K01a](K01-pages/K01a.md) · [S01c](S01-filesystem/S01c.md) · [S01 final](S01-filesystem/S01-final.md) · [S02e](S02-storage/S02e.md) |
| Bloom filters | Data structure | Rule out absent keys cheaply and verify possible matches exactly. | [S02e](S02-storage/S02e.md) · [S02 final](S02-storage/S02-final.md) |
| Bounded output queues | Data structure | Pause reads when pending bytes reach a limit and resume as the queue drains. | [12f](12-tcp/12f.md) · [12 final](12-tcp/12-final.md) · [N03 final](N03-http/N03-final.md) |
| Bounded work queues | Data structure | Coordinate producers and consumers when capacity runs out. | [09e](09-search/09e.md) · [09 final](09-search/09-final.md) · [M01e](M01-darwin/M01e.md) |
| Breadth-first search (BFS) | Algorithm | Visit hosts in layers and reconstruct a minimum-hop path. | [N02e](N02-packets/N02e.md) |
| Buddy allocation | Algorithm | Split power-of-two blocks and merge free buddies. | [K01b](K01-pages/K01b.md) |
| Bump allocation | Algorithm | Move a cursor forward to reserve aligned space in an arena. | [05b](05-allocators/05b.md) |
| Cache locality | Analysis | Measure how access order affects reuse of nearby bytes. | [06a](06-memory/06a.md) · [A01b](A01-cpu/A01b.md) · [A01d](A01-cpu/A01d.md) · [09d](09-search/09d.md) |
| Checksums | Algorithm | Detect corruption in IPv4 headers and persisted records. | [N02b](N02-packets/N02b.md) · [S02a](S02-storage/S02a.md) · [S02b](S02-storage/S02b.md) |
| Consistent hashing | Algorithm | Find the next token on a ring to place keys on shards. | [D03a](D03-shards/D03a.md) · [D03b](D03-shards/D03b.md) · [D03c](D03-shards/D03c.md) |
| Depth-first search (DFS) | Algorithm | Explore a branch before returning to another reachable neighbor. | [N02e](N02-packets/N02e.md) |
| Dijkstra’s shortest path | Algorithm | Minimize total delay on a graph with nonnegative weights. | [N02f](N02-packets/N02f.md) |
| Disjoint sets (union-find) | Data structure | Merge connected components using parent links and path compression. Optional. | [N02g](N02-packets/N02g.md) |
| Dispatch tables | Data structure | Select a command implementation by name through a table of functions. | [01 final](01-unix-tools/01-final.md) |
| Doubly linked lists | Data structure | Detach and move a known node using links in both directions. | [03a](03-cache/03a.md) · [03 final](03-cache/03-final.md) · [K02b](K02-module/K02b.md) |
| Duplicate suppression | Algorithm | Match a request ID to a saved result so retries apply a change only once. | [D01a](D01-replica/D01a.md) |
| Dynamic arrays and byte buffers | Data structure | Grow storage while preserving the live bytes and their order. | [02a](02-text/02a.md) · [02b](02-text/02b.md) · [02 final](02-text/02-final.md) · [08b](08-records/08b.md) · [09a](09-search/09a.md) |
| Dynamic programming (DP) | Algorithm | Compute Levenshtein edit distance by reusing results for shorter prefixes. | [09h](09-search/09h.md) |
| FIFO and clock replacement | Algorithm | Compare page age with a second chance based on a reference bit. | [06e](06-memory/06e.md) · [06 final](06-memory/06-final.md) |
| FIFO queues | Data structure | Process messages or runnable tasks in arrival order. | [07d](07-broker/07d.md) · [09c](09-search/09c.md) · [10a](10-scheduler/10a.md) · [N02e](N02-packets/N02e.md) · [K03 final](K03-driver/K03-final.md) |
| Free lists | Data structure | Track reusable slots or variable-size blocks and merge adjacent space. | [05c](05-allocators/05c.md) · [05d](05-allocators/05d.md) · [K01b](K01-pages/K01b.md) |
| Free-list allocation and coalescing | Algorithm | Choose a free block, split it and combine neighbors when freed. | [05d](05-allocators/05d.md) |
| Graphs and adjacency lists | Data structure | Store neighboring hosts or directed build dependencies. | [N02e](N02-packets/N02e.md) · [N02f](N02-packets/N02f.md) · [K04e](K04-kernel/K04e.md) |
| Hash indexes and maps | Data structure | Map keys to subscriber lists, conversations or journal offsets. | [03b](03-cache/03b.md) · [03d](03-cache/03d.md) · [07 final](07-broker/07-final.md) · [N02c](N02-packets/N02c.md) · [S02 final](S02-storage/S02-final.md) |
| Hash tables and separate chaining | Data structure | Store colliding keys in a shared bucket and grow the index. | [03b](03-cache/03b.md) · [03 final](03-cache/03-final.md) |
| Histograms | Data structure | Count scheduler latency samples in ranges. | [13c](13-monitor/13c.md) |
| Insertion sort | Algorithm | Extend a sorted prefix and measure shifts on reversed input. | [13f](13-monitor/13f.md) |
| Interval overlap and gaps | Algorithm | Track which TCP byte ranges have appeared and which are missing. | [N02d](N02-packets/N02d.md) |
| Interval trees | Data structure | Read about augmented search trees for overlapping ranges. | [06f](06-memory/06f.md) |
| Intrusive lists | Data structure | Embed the links inside the record and recover the enclosing object. | [03a](03-cache/03a.md) · [03 final](03-cache/03-final.md) · [K02b](K02-module/K02b.md) |
| Invariants | Analysis | Check the properties that must survive each update to a cache, tree, queue or heap. | [03 final](03-cache/03-final.md) · [06g](06-memory/06g.md) · [09c](09-search/09c.md) · [09f](09-search/09f.md) · [10a](10-scheduler/10a.md) |
| Lazy deletion | Algorithm | Ignore stale deadlines when they reach the head of a timer heap. | [N03d](N03-http/N03d.md) · [N03 final](N03-http/N03-final.md) |
| Leader election and log replication | Algorithm | Use votes and matching log prefixes to reach consensus across replicas. | [D02a](D02-consensus/D02a.md) · [D02b](D02-consensus/D02b.md) · [D02c](D02-consensus/D02c.md) |
| Log compaction | Algorithm | Keep the latest surviving value for each key in a snapshot. | [S02c](S02-storage/S02c.md) · [S02 final](S02-storage/S02-final.md) |
| Logical clocks | Algorithm | Use counters to record ordering constraints on messages. | [D04b](D04-simulation/D04b.md) |
| Longest prefix match | Algorithm | Choose the most specific route containing a destination address. | [N02b](N02-packets/N02b.md) |
| LRU eviction | Algorithm | Use recency to decide which cached entry to replace. | [03 final](03-cache/03-final.md) · [A01d](A01-cpu/A01d.md) |
| Merge sort | Algorithm | Divide a trace into runs and account for merge storage. | [13f](13-monitor/13f.md) |
| Min-heaps and priority queues | Data structure | Remove the earliest event or cheapest pending candidate first. | [10a](10-scheduler/10a.md) · [10 final](10-scheduler/10-final.md) · [N01c](N01-udp/N01c.md) · [N02f](N02-packets/N02f.md) · [N03d](N03-http/N03d.md) · [D04a](D04-simulation/D04a.md) |
| MPMC queues | Data structure | Compare multiple producers and consumers with mutex and lock-free queues. Optional. | [09i](09-search/09i.md) |
| Multilevel feedback queues (MLFQ) | Algorithm | Adjust priorities as tasks run and boost waiting tasks. | [10b](10-scheduler/10b.md) |
| Object pools and slab caches | Data structure | Recycle equal-size objects from a shared backing allocation. | [05c](05-allocators/05c.md) · [K01c](K01-pages/K01c.md) |
| Open addressing and linear probing | Data structure | Probe consecutive cells and preserve search paths after deletion. | [03d](03-cache/03d.md) · [03 final](03-cache/03-final.md) |
| Percentiles and latency distributions | Analysis | Use response time cutoffs to compare slow requests across releases. | [Q01b](Q01-releases/Q01b.md) · [Q01 final](Q01-releases/Q01-final.md) |
| Quicksort | Algorithm | Partition around a pivot and test repeated timestamps. | [13f](13-monitor/13f.md) |
| Radix trees | Data structure | Use successive groups of address bits to navigate sparse page tables. | [06b](06-memory/06b.md) |
| Recursion | Algorithm | Reduce a problem to smaller instances and account for call stack depth. | [06f](06-memory/06f.md) · [13f](13-monitor/13f.md) |
| Red-black trees | Data structure | Use rotations and recoloring to limit tree height on the kernel path. | [06g](06-memory/06g.md) · [06 final](06-memory/06-final.md) |
| Ring buffers and circular queues | Data structure | Wrap head and tail positions in fixed storage. | [07d](07-broker/07d.md) · [09c](09-search/09c.md) · [09g](09-search/09g.md) · [13d](13-monitor/13d.md) |
| Round-robin scheduling | Algorithm | Rotate ready tasks through fixed time slices. | [10a](10-scheduler/10a.md) · [10 final](10-scheduler/10-final.md) |
| Singly linked lists | Data structure | Use one forward link per node and handle removal at the head. | [03a](03-cache/03a.md) · [05c](05-allocators/05c.md) |
| Skip lists | Data structure | Use sparse upper levels to accelerate ordered lookups and range scans. | [S02d](S02-storage/S02d.md) · [S02 final](S02-storage/S02-final.md) |
| Slices and views | Data structure | Refer to part of a buffer without copying its contents. | [02c](02-text/02c.md) · [08c](08-records/08c.md) · [08d](08-records/08d.md) · [09b](09-search/09b.md) · [N02a](N02-packets/N02a.md) |
| Sliding window retransmission | Algorithm | Track outstanding messages and retry missing ones as acknowledgements arrive. | [N01e](N01-udp/N01e.md) · [N01 final](N01-udp/N01-final.md) |
| SPSC queues | Data structure | Publish items between a single producer and a single consumer. | [09g](09-search/09g.md) |
| Stable merging | Algorithm | Combine ordered trace streams while preserving the chosen order of ties. | [13c](13-monitor/13c.md) · [13f](13-monitor/13f.md) |
| Stacks (LIFO) | Data structure | Work on the most recent pending item first, including nested interrupts. | [04i](04-shell/04i.md) · [N02e](N02-packets/N02e.md) · [13e](13-monitor/13e.md) |
| Streaming parsers and state machines | Algorithm | Track partial words, headers or records across input chunks. | [01d](01-unix-tools/01d.md) · [12d](12-tcp/12d.md) · [N03a](N03-http/N03a.md) · [S02a](S02-storage/S02a.md) |
| Substring search | Algorithm | Find lines containing a byte sequence. | [01h](01-unix-tools/01h.md) · [09b](09-search/09b.md) · [09 final](09-search/09-final.md) |
| Topological sorting and cycle detection | Algorithm | Order a directed acyclic graph (DAG) of affected targets or report a cycle. | [K04e](K04-kernel/K04e.md) · [K04 final](K04-kernel/K04-final.md) |
| Translation lookaside buffers (TLB) | Data structure | Cache virtual-to-physical page translations. | [06c](06-memory/06c.md) · [06 final](06-memory/06-final.md) |
| Tree traversal | Algorithm | Compare inorder and postorder walks, check sorted regions or visit directory entries. | [04i](04-shell/04i.md) · [06g](06-memory/06g.md) · [S01a](S01-filesystem/S01a.md) |
| Two pointers and sliding windows | Algorithm | Move both boundaries of a span while updating a running count. | [02d](02-text/02d.md) |
| Wait queues | Data structure | Track sleeping tasks and recheck the wakeup condition before consuming data. | [K03b](K03-driver/K03b.md) · [K03 final](K03-driver/K03-final.md) |
| Weighted scheduling | Algorithm | Measure how task weights change the share of CPU time in xv6. | [11d](11-xv6/11d.md) |

[All projects](README.md) · [Books and editions](books.md)
