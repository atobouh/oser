# K01 · Buddy and slab allocator simulator

**Path** — OS and Kernels

**Builds on** — [05](../05-allocators/README.md) · [06](../06-memory/README.md)

Model the other side of memory management. Start with a fixed supply of physical pages, give out groups of them and subdivide some groups into small reusable objects.

**First pass** — Use two object sizes. Track how many pages each object cache retains.

- [K01a · Track physical page allocation with a bitmap](K01a.md)
- [K01b · Implement buddy allocation for contiguous pages](K01b.md)
- [K01c · Implement a slab cache for fixed-size objects](K01c.md)
- **[K01 final · Combine buddy page allocation with slab object caches](K01-final.md)**

**Read and investigate** — Start at a page request in [Linux · page_alloc.c](https://github.com/torvalds/linux/blob/master/mm/page_alloc.c). Find where an order is chosen or consumed. Identify one allocation decision your model deliberately omits.
