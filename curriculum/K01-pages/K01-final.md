# Combine buddy page allocation with slab object caches

**Platform** — macOS or Linux · C17

## Description

Build a memory manager that handles both page requests and object requests. Supply new slabs from the buddy allocator. Return empty slabs when a page request needs space. Print successful allocations, unused space from rounding and failed requests.

## Expected behavior

After returning an empty slab to the page allocator, a request for one page succeeds without taking space from any live object.

## Concepts to learn

1. **Page frame ownership** <!-- use page-frame-ownership | frames lifetime -->

   Each managed page must have exactly one owner at a time, including pages held in free lists and partial slabs.\
   **Book** — [*xv6* · §§3.4–3.5, p. 37][@pdos-book-riscv-rev5#page=37]\
   **Also** — [Linux — Physical memory][@docs-physical-memory], [Linux — Page allocator source][@github-page-alloc-c]

2. **Contiguous page allocation and release** <!-- use contiguous-page-allocation-and-release | frames -->

   Track the order of each granted run so release can restore the correct block and attempt merging.\
   **Book** — [*Linux Virtual Memory* · §§6.1–6.3][@kernel-understand009]\
   **Also** — [Ginger Bill — Buddy allocators][@gingerbill-memory-allocation-strategies-006]

3. **Slab retention and memory pressure** <!-- use slab-retention-and-memory-pressure | pool fragment -->

   An empty cached page can satisfy a future object request or be returned to the page allocator to help a larger request.\
   **Book** — [*Linux Virtual Memory* · §§8.1.7–8.1.8][@kernel-understand011]\
   **Also** — [Linux — Slab allocation][@docs-slab]

4. **Linux page allocation, `kmalloc` and `vmalloc`** <!-- use linux-page-allocation-kmalloc-and-vmalloc | frames allocation -->

   Connect the model to kmalloc, vmalloc and page allocations. Separate physical contiguity from the question of whether an allocation may sleep.\
   **Books** — *Linux Kernel Development* · Ch. 12, pp. 238–244 · [*Linux Device Drivers* · §8.1.1][@lwn-ch08]\
   **Also** — [Linux — Memory allocation guide][@docs-memory-allocation]

<details><summary>Review questions</summary>
<details><summary>Why might returning one empty slab make a larger page request succeed?</summary>The returned pages may complete a free buddy pair and allow merging into a larger contiguous block.</details>
</details>

**Scope** — Simulate two object sizes and one physical region. Keep virtual address translation separate.

**Boundary check** — Leave one live object in a slab and request a large page block. Confirm the allocator keeps the live object. Release it and repeat the same request, recording the largest contiguous free block.

<!-- Generated source links · npm run knowledge:sync -->

[@pdos-book-riscv-rev5#page=37]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=37
[@docs-physical-memory]: https://docs.kernel.org/mm/physical_memory.html
[@github-page-alloc-c]: https://github.com/torvalds/linux/blob/master/mm/page_alloc.c
[@kernel-understand009]: https://www.kernel.org/doc/gorman/html/understand/understand009.html
[@gingerbill-memory-allocation-strategies-006]: https://www.gingerbill.org/article/2021/12/02/memory-allocation-strategies-006/
[@kernel-understand011]: https://www.kernel.org/doc/gorman/html/understand/understand011.html
[@docs-slab]: https://docs.kernel.org/mm/slab.html
[@lwn-ch08]: https://lwn.net/images/pdf/LDD3/ch08.pdf
[@docs-memory-allocation]: https://docs.kernel.org/core-api/memory-allocation.html
