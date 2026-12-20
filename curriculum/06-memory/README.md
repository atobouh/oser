# 06 · Virtual memory and page replacement simulator

**Path** — Foundation

**Environment** — Linux for 06d

**Builds on** — [03](../03-cache/README.md) · [04](../04-shell/README.md) · [05](../05-allocators/README.md)

A program refers to memory using numbers called virtual addresses. The processor and operating system map them to physical memory. Build a simulator that explains where each access goes and why some accesses must wait or fail.

**First pass** — Start with array-backed regions. Use a balanced tree on the kernel path.

- [06a · Trace CPU loads and memory access patterns](06a.md)
- [06b · Implement two-level page table translation](06b.md)
- [06c · Cache address translations in a simulated TLB](06c.md)
- [06d · Measure page faults and copy-on-write after `fork`](06d.md)
- [06e · Compare FIFO and Clock page replacement](06e.md)
- [06f · Implement virtual memory range lookup and updates](06f.md)
- [06g · Index virtual memory regions with a red-black tree · Optional](06g.md)
- **[06 final · Simulate address translation, page faults and eviction](06-final.md)**

**Read and investigate** — Trace one address through [xv6 · walk](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c). Compare the number of levels and permission flags with your model. Reproduce a stale translation after remapping one simulated page and test the invalidation fix.
