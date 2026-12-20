# K01 final · Combine buddy page allocation with slab object caches

**Platform** — macOS or Linux · C17

## Description

Build a memory manager that handles both page requests and object requests. Supply new slabs from the buddy allocator. Return empty slabs when a page request needs space. Print successful allocations, unused space from rounding and failed requests.

## Expected behavior

After returning an empty slab to the page allocator, a request for one page succeeds without taking space from any live object.

## Concepts to learn

1. **Page frame ownership**

   Each managed page must have exactly one owner at a time, including pages held in free lists and partial slabs.\
   **Book** — [*xv6* · §§3.4–3.5, p. 37](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=37)\
   **Also** — [Linux — Physical memory](https://docs.kernel.org/mm/physical_memory.html), [Linux — Page allocator source](https://github.com/torvalds/linux/blob/master/mm/page_alloc.c)

2. **Contiguous page allocation and release**

   Track the order of each granted run so release can restore the correct block and attempt merging.\
   **Book** — [*Linux Virtual Memory* · §§6.1–6.3](https://www.kernel.org/doc/gorman/html/understand/understand009.html)\
   **Also** — [Ginger Bill — Buddy allocators](https://www.gingerbill.org/article/2021/12/02/memory-allocation-strategies-006/)

3. **Slab retention and memory pressure**

   An empty cached page can satisfy a future object request or be returned to the page allocator to help a larger request.\
   **Book** — [*Linux Virtual Memory* · §§8.1.7–8.1.8](https://www.kernel.org/doc/gorman/html/understand/understand011.html)\
   **Also** — [Linux — Slab allocation](https://docs.kernel.org/mm/slab.html)

4. **Linux page allocation, `kmalloc` and `vmalloc`**

   Connect the model to kmalloc, vmalloc and page allocations. Separate physical contiguity from the question of whether an allocation may sleep.\
   **Books** — *Linux Kernel Development* · Ch. 12, pp. 238–244 · [*Linux Device Drivers* · §8.1.1](https://lwn.net/images/pdf/LDD3/ch08.pdf)\
   **Also** — [Linux — Memory allocation guide](https://docs.kernel.org/core-api/memory-allocation.html)

**Scope** — Simulate two object sizes and one physical region. Keep virtual address translation separate.
