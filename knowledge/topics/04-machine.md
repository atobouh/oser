# The machine and virtual memory

## Instructions and registers

**Key** instructions · **Needs** bits, build

The CPU executes operations on register values and memory. A load brings a value into a register. Some instructions depend on earlier results and must wait until those results are ready.

**Try it** — Compile a small function that adds two array elements. Find the loads and addition in assembly. Mark what the addition needs before it can run.

**Start with** — [CS:APP · Labs][@cmu] · Architecture Lab

## Calling conventions and stack frames

**Key** abi · **Needs** instructions, functions · **Part of** instructions

An ABI sets rules for arguments, return values, saved registers and stack alignment. Different targets can implement the same source call differently.

**Try it** — Compile a non-inlined call for your target. Label the registers holding the first argument and result. Check the platform convention before drawing the frame.

**Start with** — [Apple · ARM64 calling conventions][@abi] · Compare with the ABI for your target

## Locality and CPU caches

**Key** cache · **Needs** instructions, arrays · **Part of** instructions

Caches store nearby bytes in lines. Reusing data soon or visiting nearby addresses can reduce trips to slower storage. Capacity and placement can both cause eviction.

**Try it** — Trace a sixteen-element array with four elements per line. Count distinct lines for the first four sequential accesses and then a stride of four.

**Start with** — [CS:APP · Labs][@cmu] · Cache Lab

## Vector lanes and scalar tails

**Key** simd · **Needs** instructions, bounds · **Part of** instructions

One vector instruction applies a similar operation to multiple lanes. The last partial group still needs a valid access policy. A compiler may require proof of independent iterations.

**Try it** — Split 35 bytes into sixteen-byte groups and a tail. Compare the result with a scalar implementation at lengths 15, 16, 17 and 35.

**Start with** — [LLVM · Auto-vectorization][@vec] · Loop vectorizer

## Process address spaces

**Key** address · **Needs** pointers, instructions

A program uses virtual addresses. The machine translates them according to a process’s mappings. Equal numeric addresses in two processes can refer to different physical storage.

**Try it** — Draw two processes that both read virtual address 4096. Map the pages to different frames and predict whether changing one byte is visible to the other.

**Start with** — [OSTEP · Address translation][@addr]

## Pages, frames and permissions

**Key** paging · **Needs** address, bits · **Part of** address

Paging separates an address into a page number and an offset. A page table maps the number to a frame and records allowed access. Translation preserves the offset.

**Try it** — With 4096-byte pages map virtual page three to frame seven. Translate 0x302a to 0x702a. Predict a write to a read-only mapping.

**Start with** — [OSTEP · Paging][@pages]

## Translation caches and invalidation

**Key** tlb · **Needs** paging, cache · **Part of** paging

A TLB caches translations and permissions. Changing the underlying mapping can leave stale cached answers. Invalidation must cover every processor that might use them.

**Try it** — Translate a page, remap it and repeat the same load in a simulator. Demonstrate the stale frame without invalidation and the new frame after it.

**Start with** — [OSTEP · Faster translations][@tlb]

## Page faults and copy on write

**Key** fault · **Needs** paging · **Part of** paging

A fault interrupts an access. The OS may supply a page, make a private copy or reject the operation. Allocated virtual address space can exceed resident storage.

**Try it** — Reserve several pages and touch one byte in selected pages. Predict which accesses need new pages. Explain why a repeated access can behave differently.

**Start with** — [OSTEP · Beyond physical memory][@pagefault]

## Page replacement and dirty data

**Key** replacement · **Needs** paging, queue · **Part of** paging

A replacement policy chooses a victim under memory pressure. Modified data may need writing back before a frame can be reused. Recency and cost can point to different victims.

**Try it** — For two frames trace A, B, A, C under FIFO and LRU. Mark A dirty and compare writeback costs.

**Start with** — [OSTEP · Replacement policies][@policy]

## Physical frame allocation

**Key** frames · **Needs** paging, fragment · **Part of** paging

A frame allocator tracks which physical pages are available. A buddy allocator splits power-of-two blocks and merges compatible free buddies. Total capacity can hide a shortage of contiguous pages.

**Try it** — Split eight aligned pages to get a pair. Release it and trace which neighboring groups can merge. Try the same trace with one page reserved.

**Start with** — [Linux · Allocation guide][@mem]

<!-- Generated source links · npm run knowledge:sync -->

[@cmu]: https://csapp.cs.cmu.edu/3e/labs.html
[@abi]: https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms
[@vec]: https://llvm.org/docs/Vectorizers.html
[@addr]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-mechanism.pdf
[@pages]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf
[@tlb]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf
[@pagefault]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf
[@policy]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf
[@mem]: https://www.kernel.org/doc/html/latest/core-api/memory-allocation.html
