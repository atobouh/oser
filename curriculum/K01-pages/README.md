# Buddy and slab allocator simulator

**Path** — OS and Kernels

**Builds on** — [Allocators](../05-allocators/README.md) · [Virtual memory](../06-memory/README.md)

Model the other side of memory management. Start with a fixed supply of physical pages, give out groups of them and subdivide some groups into small reusable objects.

**Before you start** — Revisit [free block merging](../05-allocators/05d.md) and [page translation](../06-memory/06b.md). Draw which pages back one slab and distinguish free objects from pages that the frame allocator may reclaim.

**First pass** — Use two object sizes. Track how many pages each object cache retains.

1. [Track physical page allocation with a bitmap](K01a.md)
1. [Implement buddy allocation for contiguous pages](K01b.md)
1. [Implement a slab cache for fixed-size objects](K01c.md)

**[Final project · Combine buddy page allocation with slab object caches](K01-final.md)**

**Read and investigate** — Start at a page request in [Linux · page_alloc.c][@github-page-alloc-c]. Find where an order is chosen or consumed. Identify one allocation decision your model deliberately omits.

<!-- Generated source links · npm run knowledge:sync -->

[@github-page-alloc-c]: https://github.com/torvalds/linux/blob/master/mm/page_alloc.c
