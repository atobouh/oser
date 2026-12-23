# Combine a hash table and a recency list for LRU eviction

**Platform** — macOS or Linux · C17

## Description

Build `lru` with `put`, `get` and `delete`. Use the hash table to find a record, the slots to limit storage and the linked list to track use. Move a record to the front on a successful read, insert or update. At capacity, a new key replaces the record at the back. Print hits, misses and evictions. Embed the recency link in each slot record. Have the hash table refer to that same record. Fill a two-slot cache and verify that promoting one key changes which key the next insertion evicts.

Replay one eviction trace against both the chained and probing indexes. Check that deleted keys cannot reveal recycled slot contents.

## Expected behavior

At capacity two, `put a 1`, `put b 2`, `get a`, `put c 3` evicts `b`. A later `get b` misses.

## Concepts to learn

1. **Hash indexing for cache lookup** <!-- use hash-indexing-for-cache-lookup | hash lru -->

   Map a key to the live record so promotion does not require walking a list.\
   **Book** — *C Interfaces and Implementations* · §8.3, p. 125\
   **Also** — [Open Data Structures — Hash tables][@hash]

   <details><summary>Review questions</summary>
   <details><summary>What should the cache hash lookup return?</summary>The live entry or a stable reference to it.</details>
   <details><summary>Why avoid searching the list again on a hit?</summary>It would turn a typical hit into a linear scan.</details>
   <details><summary>Which index locates an entry by key?</summary>The hash table.</details>
   <p><strong>Common misconception</strong> “A hash alone identifies the least recent item.”</p>
   </details>

2. **Recency updates and LRU eviction** <!-- use recency-updates-and-lru-eviction | lru -->

   An item can be unlinked and reinserted at the front using its links while the key index continues to identify it.\
   **Book** — [*Open Data Structures* · §3.2][@list]\
   **Also** — [Linux — Intrusive linked lists][@docs-list]

   <details><summary>Review questions</summary>
   <details><summary>Which item leaves a full LRU cache?</summary>The least recently accessed resident entry.</details>
   <details><summary>With capacity two, access A,B,A,C. Which is evicted?</summary>B.</details>
   <details><summary>Where should a hit move its node?</summary>To the most-recent end.</details>
   <p><strong>Common misconception</strong> “LRU always evicts the oldest insertion.”</p>
   </details>

3. **Cache slot reuse and stale handles** <!-- use cache-slot-reuse-and-stale-handles | identity -->

   Eviction must remove every reference to an old record before the backing slot can be reassigned.\
   **Book** — *C Interfaces and Implementations* · §13.2, p. 202 · §5.3, p. 76\
   **Also** — [Linux — Bitmap operations][@docs-kernel-api], [C object model][@en-object]

   <details><summary>Review questions</summary>
   <details><summary>A cache slot is recycled. Which external references remain valid?</summary>Only references permitted by the reuse contract.</details>
   <details><summary>What must happen to the old key mapping?</summary>Remove it before exposing the replacement.</details>
   <details><summary>How can a test expose stale handles?</summary>Save a handle, force eviction and try it again.</details>
   <p><strong>Common misconception</strong> “A reused address preserves the old entry's identity.”</p>
   </details>

4. **Cache consistency after failed updates** <!-- use cache-consistency-after-failed-updates | fail lru -->

   Specify whether a failed insertion may evict an existing key and how the list and index stay consistent.\
   **Book** — [*Beej’s Guide to C* · §12.5][@alloc]\
   **Also** — [C realloc][@en-realloc]

   <details><summary>Review questions</summary>
   <details><summary>What must agree after a failed cache insertion?</summary>The hash index, recency list and size.</details>
   <details><summary>How can you avoid losing a valid victim on allocation failure?</summary>Prepare replacement storage before committing eviction.</details>
   <details><summary>What should an invariant check compare?</summary>The live entries reachable from both indexes and the recorded count.</details>
   <p><strong>Common misconception</strong> “A failed update can leave a half-linked entry.”</p>
   </details>

**Scope** — String keys, integer values and one thread. Aim for average constant time for lookup and promotion. Detach an evicted entry from both indexes before reusing its storage.

**Boundary check** — At capacity two insert A and B, update A, then insert C. Check B is gone, A keeps its new value, and deleting B cannot remove C through a stale slot.

<!-- Generated source links · npm run knowledge:sync -->

[@hash]: https://opendatastructures.org/ods-cpp/5_Hash_Tables.html
[@list]: https://opendatastructures.org/ods-cpp/3_Linked_Lists.html
[@docs-list]: https://docs.kernel.org/core-api/list.html
[@docs-kernel-api]: https://docs.kernel.org/core-api/kernel-api.html
[@en-object]: https://en.cppreference.com/w/c/language/object.html
[@alloc]: https://beej.us/guide/bgc/html/split/manual-memory-allocation.html
[@en-realloc]: https://en.cppreference.com/w/c/memory/realloc.html
