# Build a word index with arena, pool and free-list allocators

**Platform** — macOS or Linux · C17

## Description

Build a text index that counts words. Use an arena for temporary words in a line, a pool for the records that hold counts and a free list for the saved spellings. Pass three instances of [the allocator interface](05e.md) to the index.

Configure [the object pool](05c.md) for word records instead of connection records. Add an adapter that accepts exactly the size of one word record and only alignments its slots provide. Advertise those limits alongside each table and context. Keep reset and destruction with the owner of each region.

## Expected behavior

After processing `red red` and resetting the temporary arena, the saved record still says `red 2`. Removing it releases both the record and its spelling. An oversized pool request should fail without taking a slot. Force a spelling allocation to fail after reserving a record. The next valid insertion should still have that slot available and the earlier counts should be intact.

## Concepts to learn

1. **Allocator capability checks** <!-- use allocator-capability-checks | callbacks allocation -->

   Match a client’s size, alignment and release needs to the advertised capabilities before accepting its allocator. The record store needs individual release. The spelling store also needs variable sizes. Run the same input with the free list supplying both records and spellings. The counts should agree.\
   **Book** — [*Beej’s Guide to C* · §23.7][@callbacks]\
   **Also** — [C — Function pointers][@en-pointer]

   <details><summary>Review questions</summary>
   <details><summary>Which backend suits uniform word records with individual reuse?</summary>A pool sized and aligned for one record.</details>
   <details><summary>Where should temporary words go?</summary>An arena reset after the line is processed.</details>
   <details><summary>Which backend can retain varying spelling lengths?</summary>A variable-size free-list allocator.</details>
   <p><strong>Common misconception</strong> “One fixed slot size can satisfy arbitrary string lengths.”</p>
   </details>

2. **Allocation contracts for alignment, size and failure** <!-- use allocation-contracts-for-alignment-size-and | allocation layout -->

   State alignment, overflow, zero-size and failure behavior consistently across the backends. Return a reserved record to the instance that supplied it if copying the spelling fails. Publish the new entry only when both allocations have succeeded.\
   **Books** — *C Interfaces and Implementations* · §5.1, p. 69 · *CS:APP* · §9.9.3, p. 844\
   **Also** — [posix_memalign(3)][@man7-posix-memalign-3], [GCC builtins][@gcc-integer-overflow-builtins]

   <details><summary>Review questions</summary>
   <details><summary>What should the index do if a backend rejects alignment?</summary>Report failure without publishing an invalid record.</details>
   <details><summary>What must the caller validate before computing array bytes?</summary>That count times element size fits.</details>
   <details><summary>What should a failed insertion preserve?</summary>Existing words, counts and valid ownership.</details>
   <p><strong>Common misconception</strong> “A slightly misaligned object is always safe if it fits.”</p>
   </details>

3. **Arena reset and individual object lifetimes** <!-- use arena-reset-and-individual-object-lifetimes | arena -->

   A temporary token may disappear after a line. Copy the bytes needed by an entry before reset.\
   **Book** — *C Interfaces and Implementations* · §5.1, p. 69 · §6.1, p. 90\
   **Also** — [Chris Wellons — Arena allocator tips][@nullprogram-27], [Ginger Bill — Pool allocators][@gingerbill-memory-allocation-strategies-004]

   <details><summary>Review questions</summary>
   <details><summary>Which text must survive the line arena reset?</summary>Spellings referenced by the persistent index.</details>
   <details><summary>What can happen on reading the next line?</summary>Former scratch storage may be overwritten.</details>
   <details><summary>How do you test for accidental borrowing?</summary>Reuse the arena aggressively and verify earlier indexed words.</details>
   <p><strong>Common misconception</strong> “Saving a pointer to an arena word preserves its bytes through reset.”</p>
   </details>

4. **Variable-size blocks and free-list coalescing** <!-- use variable-size-blocks-and-free-list | fragment -->

   Deleted keys leave differently sized holes. Account for padding when recovering each block and coalescing neighbors.\
   **Book** — *CS:APP* · §§9.9.12–9.9.14, p. 854\
   **Also** — [Ginger Bill — Free list allocators][@gingerbill-memory-allocation-strategies-005]

   <details><summary>Review questions</summary>
   <details><summary>When can two released spelling blocks satisfy one larger request?</summary>When contiguous space can be coalesced and fits the request.</details>
   <details><summary>How do you test merging beyond ordinary reuse?</summary>Request more than either neighbor but no more than the merged payload.</details>
   <details><summary>What must remain untouched during merging?</summary>Neighboring live blocks and their contents.</details>
   <p><strong>Common misconception</strong> “Nonadjacent free regions can always be joined in place.”</p>
   </details>

**Scope** — Use one region per allocator. Check requested alignments as in [the alignment exercise](05a.md) and reject unsupported ones. Allow a whole-arena reset and individual releases for the pool and free list. Keep the program single-threaded.

**Boundary check** — Read one word on several lines, resetting the temporary arena between lines. Confirm its stored spelling and total survive. Fail a later permanent allocation and inspect the previous entries.

<!-- Generated source links · npm run knowledge:sync -->

[@callbacks]: https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html
[@en-pointer]: https://en.cppreference.com/w/c/language/pointer.html
[@man7-posix-memalign-3]: https://man7.org/linux/man-pages/man3/posix_memalign.3.html
[@gcc-integer-overflow-builtins]: https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html
[@nullprogram-27]: https://nullprogram.com/blog/2023/09/27/
[@gingerbill-memory-allocation-strategies-004]: https://www.gingerbill.org/article/2019/02/16/memory-allocation-strategies-004/
[@gingerbill-memory-allocation-strategies-005]: https://www.gingerbill.org/article/2021/11/30/memory-allocation-strategies-005/
