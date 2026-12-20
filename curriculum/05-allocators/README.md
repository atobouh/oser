# 05 · Memory allocator library in C

**Path** — Foundation

**Builds on** — [02](../02-text/README.md) · [03](../03-cache/README.md)

Build three ways to hand out memory. Use an arena for data discarded together, a pool for equal-sized objects and a free list for different sizes. Start by controlling where an allocation begins.

**First pass** — Keep the allocator library as a portfolio candidate. Document the ownership and failure contract.

- [05a · Implement aligned allocation and deallocation](05a.md)
- [05b · Implement a bump allocator with arena reset](05b.md)
- [05c · Implement a fixed-size object pool with a free list](05c.md)
- [05d · Implement a first-fit allocator with block coalescing](05d.md)
- [05e · Build a polymorphic allocator interface with function pointers](05e.md)
- **[05 final · Build a word index with arena, pool and free-list allocators](05-final.md)**

**Read and investigate** — Compare your table with [SQLite’s allocation interface](https://www.sqlite.org/c3ref/mem_methods.html). Revisit the failure case from 05e after a few days. Give yourself only the failing input. Find the first incorrect size or ownership change in a debugger, then rerun the case with a sanitizer.
