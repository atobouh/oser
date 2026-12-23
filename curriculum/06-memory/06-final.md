# Simulate address translation, page faults and eviction

**Platform** — macOS or Linux · C17

## Description

Build `vmsim`. Use the ranges from [the memory range exercise](06f.md) to reject unmapped addresses before looking up pages. A mapped page without a resident frame can still be loaded. Replay reads and writes using the page tables and translation cache. Load missing valid pages into frames on demand. Use the two policies from [the page replacement exercise](06e.md) to choose a victim when memory fills. Print the cache misses, page faults and pages removed for each policy.

On the kernel path, load a fixed region set in [the red-black tree exercise](06g.md) and compare every address decision with the array before replaying page faults.

Reuse the offset trace from the instruction exercise as virtual addresses. Compare the bytes seen by the loop before and after a page moves to a new physical frame.

## Expected behavior

Map pages 1 through 3 and leave page 4 unmapped. Access to page 4 must fail without evicting a frame. With two frames, write 42 to page 1. Read pages 2 and 3, then return to page 1. Even if page 1 was evicted, the read must return 42.

## Concepts to learn

1. **Page table lookup and access validation** <!-- use page-table-lookup-and-access-validation | paging -->

   The offset survives translation. A missing leaf and a write to a read-only page need different outcomes.\
   **Book** — *CS:APP* · §§9.6.2–9.6.4, p. 817\
   **Also** — [OSTEP — Address translation][@addr], [OSTEP — Smaller page tables][@pages-vm-smalltables]

   <details><summary>Review questions</summary>
   <details><summary>What should happen before paging in a missing translation?</summary>Check that the address and requested access are valid.</details>
   <details><summary>How should a write into a read-only range be classified?</summary>A protection violation.</details>
   <details><summary>What if a permitted range lacks a resident frame?</summary>Handle a demand fault.</details>
   <p><strong>Common misconception</strong> “Every absent page deserves a new frame.”</p>
   </details>

2. **TLB consistency after eviction** <!-- use tlb-consistency-after-eviction | tlb -->

   Reusing a physical frame requires invalidating stale translations that could still reach its old contents.\
   **Books** — [*OSTEP* · §19.5][@tlb#page=9] · [*xv6* · §3.2, p. 34][@pdos-book-riscv-rev5#page=34]\
   **Also** — [Linux · TLB invalidation][@docs-cachetlb]

   <details><summary>Review questions</summary>
   <details><summary>A frame is reassigned. What must be retired?</summary>The evicted page's translation in tables and caches.</details>
   <details><summary>What bug can a stale entry cause?</summary>Access to another page's data.</details>
   <details><summary>How can a trace expose this?</summary>Evict a page, overwrite the frame and revisit the original address.</details>
   <p><strong>Common misconception</strong> “A new frame owner automatically cancels old TLB hits.”</p>
   </details>

3. **Demand paging and page faults** <!-- use demand-paging-and-page-faults | fault -->

   A valid address can require a frame before it becomes accessible. Keep protection checks separate from residency.\
   **Books** — [*xv6* · §5.4, p. 53][@pdos-book-riscv-rev5#page=53] · [*OSTEP* · §§21.2–21.5][@pagefault#page=3]\
   **Also** — [getrusage(2)][@man7-getrusage-2]

   <details><summary>Review questions</summary>
   <details><summary>When does demand paging load a valid nonresident page?</summary>On an access requiring it.</details>
   <details><summary>What if the page table already maps a resident page?</summary>Refill the translation cache without loading the page.</details>
   <details><summary>When is replacement necessary?</summary>When a new page needs a frame and no free frame remains.</details>
   <p><strong>Common misconception</strong> “A translation cache miss always implies a page fault.”</p>
   </details>

4. **Dirty page writeback and recovery** <!-- use dirty-page-writeback-and-recovery | replacement -->

   A write marks a page dirty, meaning its contents differ from the saved copy. Save dirty data before reusing its frame. A clean page can be dropped and read again from its original source.\
   **Book** — [*OSTEP* · §22.3][@policy#page=4] · [§§22.8–22.9][@policy#page=12]\
   **Also** — [OSTEP · vm-beyondphys-policy][@github-ostep-homework]

   <details><summary>Review questions</summary>
   <details><summary>What must happen before reusing a dirty victim with no current backing copy?</summary>Preserve the modified data in backing storage.</details>
   <details><summary>Can a clean page with current backing skip a write?</summary>Yes.</details>
   <details><summary>How can you test recovery?</summary>Write a pattern, force eviction and reload the page.</details>
   <p><strong>Common misconception</strong> “Discarding a dirty frame preserves its latest bytes.”</p>
   </details>

**Scope** — One process, with an array acting as disk. Use the distinction between a first access and a forbidden access from [the copy-on-write experiment](06d.md). The simulator need not create child processes.

**Boundary check** — Write to a permitted page, force eviction, then read it again. Check the stored value and frame translation. Attempt a forbidden write separately and verify it leaves the data unchanged.

<!-- Generated source links · npm run knowledge:sync -->

[@addr]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-mechanism.pdf
[@pages-vm-smalltables]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-smalltables.pdf
[@tlb#page=9]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf#page=9
[@pdos-book-riscv-rev5#page=34]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=34
[@docs-cachetlb]: https://docs.kernel.org/core-api/cachetlb.html
[@pdos-book-riscv-rev5#page=53]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=53
[@pagefault#page=3]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf#page=3
[@man7-getrusage-2]: https://man7.org/linux/man-pages/man2/getrusage.2.html
[@policy#page=4]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf#page=4
[@policy#page=12]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf#page=12
[@github-ostep-homework]: https://github.com/remzi-arpacidusseau/ostep-homework
