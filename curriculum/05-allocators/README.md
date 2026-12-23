# Memory allocator library in C

**Path** — Foundation

**Builds on** — [Byte buffers](../02-text/README.md) · [LRU cache](../03-cache/README.md)

Build three ways to hand out memory. Use an arena for data discarded together, a pool for equal-sized objects and a free list for different sizes. Start by controlling where an allocation begins.

**Before you start** — Check a request against the remaining space before advancing a cursor. Save the cases zero, one exact fit and one byte too many. Apply the same cases to every strategy and state its zero-size policy.

**First pass** — Keep the allocator library as a portfolio candidate. Document the ownership and failure contract.

1. [Implement aligned allocation and deallocation](05a.md)
1. [Implement a bump allocator with arena reset](05b.md)
1. [Implement a fixed-size object pool with a free list](05c.md)
1. [Implement a first-fit allocator with block coalescing](05d.md)
1. [Build a polymorphic allocator interface with function pointers](05e.md)

**[Final project · Build a word index with arena, pool and free-list allocators](05-final.md)**

**Read and investigate** — Compare your table with [SQLite’s allocation interface][@sqlite-mem-methods]. Revisit the failure case from [the allocator interface](05e.md) after a few days. Give yourself only the failing input. Find the first incorrect size or ownership change in a debugger, then rerun the case with a sanitizer.

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-mem-methods]: https://www.sqlite.org/c3ref/mem_methods.html
