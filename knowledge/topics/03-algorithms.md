# Data structures and algorithms

## Time and space cost

**Key** cost · **Needs** control

Choose an input size, a unit of work and a memory measure. Growth describes what happens as that size increases. State assumptions about the distribution or worst case.

**Try it** — Double the length of a scan and a nested pair scan. Count visits before measuring elapsed time. Check which count roughly quadruples.

**Start with** — [Open Data Structures · Introduction][@cost] · §1.3

## State machines and invariants

**Key** state · **Needs** control

State remembers relevant history. An invariant is a fact every valid transition preserves. A table of transitions makes omissions visible.

**Try it** — Use two states, inside and outside a word. Count transitions into words in two chunks split mid-word. Compare with the unsplit count.

**Start with** — [Beej’s Guide to C][@beej] · Branches and loops

## Dynamic arrays and amortized cost

**Key** growth · **Needs** arrays, cost

Occasional expensive resizes can be cheap per append over a sequence. Doubling capacity bounds total copying by a geometric sum. A single resize may still be slow.

**Try it** — Count copied elements when growing from capacity one to eight by doubling. Compare seven copies with the cost of increasing capacity one at a time.

**Start with** — [Open Data Structures · Array-based lists][@arraylist] · §2.1

## Scans, windows and parsing

**Key** scan · **Needs** arrays, state

Keep enough state to advance without rereading old input. A window has two moving boundaries. A streaming parser must also say what the end of input means.

**Try it** — Search for a two-byte delimiter across a chunk boundary. Preserve one byte of state and compare every possible split with a whole-input scan.

**Start with** — [Linux · memchr(3)][@man7-memchr-3] · Scan a bounded span for the first delimiter

## Linked lists

**Key** list · **Needs** pointers, lifetime

Links encode order independently of storage location. Removal changes which nodes remain reachable. It also needs a separate decision about the removed node’s lifetime.

**Try it** — Unlink the head, tail and only node in three small examples. Check forward and reverse traversal and count releases.

**Start with** — [Open Data Structures · Linked lists][@list]

## Hash tables and equality

**Key** hash · **Needs** arrays, cost

Hashing narrows a search to candidate slots. Equal keys need matching hashes. Distinct keys can collide, so lookup also needs equality and a collision policy.

**Try it** — Force three keys into one starting slot. Remove the middle key and check the last one remains reachable. Measure probes before and after.

**Start with** — [Open Data Structures · Hash tables][@hash]

## Bitmaps and packed sets

**Key** bitmap · **Needs** bits, arrays

Divide an index by the word width to select a word. Its remainder selects the bit. Round storage up and guard the final partial word.

**Try it** — Track nine slots in two bytes. Toggle indices seven and eight and check that neither edit changes its neighbor.

**Start with** — [Beej’s Guide to C · Bitwise operations][@bits]

## Queues and circular storage

**Key** queue · **Needs** arrays, state

FIFO removes the oldest item. Wrapping indices let a fixed array reuse released slots. A count, generation or reserved slot can distinguish empty from full.

**Try it** — With capacity two enqueue A and B, remove A and enqueue C. Predict B then C and show how you distinguish full from empty after wraparound.

**Start with** — [Open Data Structures · Array-based lists][@arraylist] · §2.3

## Stacks and nested work

**Key** stack · **Needs** arrays

A stack removes the most recent unfinished item first. This models nested calls, pending expressions and explicit traversals.

**Try it** — Evaluate 7 2 - on a stack. Check operand order and reject an operator when fewer than two operands remain.

**Start with** — [Open Data Structures · Array-based lists][@arraylist] · §2.1

## Trees and ordered lookup

**Key** tree · **Needs** stack

A rooted tree connects children to a parent. In a search tree, ordered subtrees let a comparison discard candidates. Traversal order determines when each node is processed.

**Try it** — Insert keys 4, 2, 6 and 3. Find the largest key below 4 and compare the search path with an in-order traversal.

**Start with** — [Open Data Structures · Binary trees][@tree]

## Balanced trees and rotations

**Key** balance · **Needs** tree, cost · **Part of** tree

An ordered tree can become a chain. Local rotations can change height while preserving in-order traversal. A balancing rule limits future search depth.

**Try it** — Insert 1, 2, 3. Rotate left at 1. Compare depth and the sequence returned by an in-order traversal before and after.

**Start with** — [Open Data Structures · Red-black trees][@balance]

## Heaps and priority queues

**Key** heap · **Needs** tree, arrays · **Part of** tree

A heap orders parents against children. A minimum sits at the root even when siblings are unordered. A secondary key can give simultaneous events a deterministic order.

**Try it** — Insert deadlines 9, 3 and 3. Give each a creation index and predict all three removals. Change the last deadline and repair the heap.

**Start with** — [Open Data Structures · Heaps][@heap]

## Sorting and comparators

**Key** sort · **Needs** cost, arrays

Sorting orders elements according to a comparison rule. Stability preserves the original order of equivalent elements. Costs can depend strongly on the initial arrangement.

**Try it** — Sort records with equal scores and different IDs. Compare a stable score sort with a score and ID ordering. Count comparisons on already sorted input.

**Start with** — [Open Data Structures · Sorting][@sort]

## Graphs and reachability

**Key** graph · **Needs** state

Vertices represent things and directed or undirected edges represent relationships. Mark visited vertices to avoid repeating cycles. Breadth-first traversal finds fewest-edge paths.

**Try it** — Draw a diamond with one edge back to the start. Trace a queue and predecessor links. Check that each reachable vertex is processed once.

**Start with** — [Open Data Structures · Graphs][@graph]

## Dependencies and topological order

**Key** order · **Needs** graph · **Part of** graph

An edge can require one task to precede another. Repeatedly process a vertex with no unmet prerequisites. Remaining work with no available vertex indicates a cycle.

**Try it** — Order compile, link and run for two source files. Add a dependency of compile on run and identify the cycle that blocks the order.

**Start with** — [MIT 6.006 · Lecture notes][@algo] · DFS and topological sorting

## Shortest paths with nonnegative costs

**Key** routes · **Needs** graph, cost · **Part of** graph

A path with fewer hops can cost more. With nonnegative edge weights Dijkstra’s algorithm finalizes the nearest unsettled vertex.

**Try it** — Compare a direct edge of cost seven with two edges of costs two and three. Predict how a hop-count search and a cost search differ.

**Start with** — [MIT 6.006 · Lecture notes][@algo] · Shortest paths

## Disjoint sets and union-find

**Key** union-find · **Needs** graph, arrays · **Part of** graph

Maintain a representative for each connected component. A union joins two different roots. Shortening a parent chain can speed up later searches without changing membership. The parent links need not represent real network edges.

**Try it** — Start with four separate labels. Join A to B, C to D and B to C. Count one component. Repeat the first join and check the count stays at one.

**Start with** — [Princeton · Algorithms, §1.5][@algs4-code] · Compare weighted union with path compression

## Dynamic programming

**Key** dp · **Needs** cost, arrays

Define an answer for each smaller subproblem. Evaluate dependencies in a valid order and reuse the results. Identify which old results still need storage.

**Try it** — Compute edit distance between cat and cut. Fill the empty-prefix row first, then identify the three neighboring cells used by the last step.

**Start with** — [MIT 6.006 · Lecture notes][@algo] · Dynamic programming

## Indexes and ordered lookup

**Key** index · **Needs** tree, cost

An index trades extra storage and updates for less lookup work. Skip lists sample shortcut levels to skip over stretches of an ordered list while retaining an ordered base for range scans.

**Try it** — Insert keys C, A and B into a skip list. Compare a range scan using just the base list with a lookup starting at the highest shortcut. The order of the stored keys must agree.

**Start with** — [Open Data Structures · Skiplists][@skip]

## Bloom filters and membership

**Key** bloom · **Needs** bitmap, hash · **Part of** index

Insertion sets several bits selected by hashes. If one required bit is clear, the key is absent from that indexed set. Collisions mean that finding every bit set still requires a lookup. A filter describes only the data included when it was built.

**Try it** — Use a one-bit filter. Insert one key and test a different key. Explain why it appears to be present, then verify against the underlying collection. Add a new journal entry and explain why an old filter cannot rule it out.

**Start with** — [RocksDB · Bloom filters][@github-rocksdb-bloom-filter]

## Binary search and range boundaries

**Key** binary-search · **Needs** arrays, cost

An ordered range lets each comparison discard half the candidates. Decide whether the result should be an exact match, a predecessor or an insertion point. A range with an exclusive end also represents the empty case naturally.

**Try it** — Find the first element greater than or equal to 4 in the list 1, 3, 3, 5. Check the insertion index is three. Repeat with 3, an empty list and a value above the maximum.

**Start with** — [C++ · lower_bound][@en-lower-bound] · Check the partition requirement and the end iterator

## Recency and eviction

**Key** lru · **Needs** hash, list

A bounded cache can combine a lookup table with a list ordered by use. Every resident key needs one matching position in both structures.

**Try it** — Use capacity two and access A, B, A, C. Confirm B is evicted and check the list and table contain the same keys after every operation.

**Start with** — [Open Data Structures · Hash tables][@hash] · Combine with linked lists

<!-- Generated source links · npm run knowledge:sync -->

[@cost]: https://opendatastructures.org/ods-cpp/1_Introduction.html
[@beej]: https://beej.us/guide/bgc/html/split/
[@arraylist]: https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html
[@man7-memchr-3]: https://man7.org/linux/man-pages/man3/memchr.3.html
[@list]: https://opendatastructures.org/ods-cpp/3_Linked_Lists.html
[@hash]: https://opendatastructures.org/ods-cpp/5_Hash_Tables.html
[@bits]: https://beej.us/guide/bgc/html/split/bitwise-operations.html
[@tree]: https://opendatastructures.org/ods-cpp/6_Binary_Trees.html
[@balance]: https://opendatastructures.org/ods-cpp/9_Red_Black_Trees.html
[@heap]: https://opendatastructures.org/ods-cpp/10_Heaps.html
[@sort]: https://opendatastructures.org/ods-cpp/11_Sorting_Algorithms.html
[@graph]: https://opendatastructures.org/ods-cpp/12_Graphs.html
[@algo]: https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/
[@algs4-code]: https://algs4.cs.princeton.edu/code/
[@skip]: https://opendatastructures.org/ods-cpp/4_Skiplists.html
[@github-rocksdb-bloom-filter]: https://github.com/facebook/rocksdb/wiki/RocksDB-Bloom-Filter
[@en-lower-bound]: https://en.cppreference.com/w/cpp/algorithm/lower_bound.html
