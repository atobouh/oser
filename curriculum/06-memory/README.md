# Virtual memory and page replacement simulator

**Path** — Foundation

**Environment** — Linux for [the copy-on-write experiment](06d.md)

**Builds on** — [LRU cache](../03-cache/README.md) · [Unix shell](../04-shell/README.md) · [Allocators](../05-allocators/README.md)

A program refers to memory using numbers called virtual addresses. The processor and operating system map them to physical memory. Build a simulator that explains where each access goes and why some accesses must wait or fail.

**Before you start** — Take one load from a three-element array. Record the element index, byte offset, virtual address and eventual value in a register. Add a page number and frame only when you introduce translation.

**First pass** — Start with array-backed regions. Use a balanced tree on the kernel path.

1. [Trace CPU loads and memory access patterns](06a.md)
1. [Implement two-level page table translation](06b.md)
1. [Cache address translations in a simulated TLB](06c.md)
1. [Measure page faults and copy-on-write after `fork`](06d.md)
1. [Compare FIFO and Clock page replacement](06e.md)
1. [Implement virtual memory range lookup and updates](06f.md)
1. [Index virtual memory regions with a red-black tree · Optional](06g.md)

**[Final project · Simulate address translation, page faults and eviction](06-final.md)**

**Read and investigate** — Trace one address through [xv6 · walk][@github-vm-c]. Compare the number of levels and permission flags with your model. Reproduce a stale translation after remapping one simulated page and test the invalidation fix.

<!-- Generated source links · npm run knowledge:sync -->

[@github-vm-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c
