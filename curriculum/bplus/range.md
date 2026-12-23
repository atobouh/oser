# Scan across linked leaves

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Implement a half-open query `[lo,hi)`. Seek once, then follow leaf links until reaching the upper bound or the end marker. Account for a lower bound that lands past the last slot in its leaf. Accept 65536 as an exclusive upper bound in a wider host type.

## Expected behavior

For keys 1 through 9 in three equal leaves, `[3,7)` returns 3, 4, 5 and 6. A scan that stops upon seeing 7 reads the root and three leaves. `[7,7)` is empty.

## Concepts to learn

1. **Cursor position** <!-- use cursor | ranges binary-search -->

   Carry the current page and slot between results. If a leaf ends, move to slot zero in its successor. Stop on the first key outside the upper bound.\
   **Read** — [Berkeley CS 186 · range search costs][@db-tree]

2. **Logical versus physical reads** <!-- use fetch | ranges cost lru -->

   Count calls to `read_page` without double-counting the first leaf. Try the same four-page scan twice through an initially empty [LRU cache](../03-cache/03-final.md). With four slots the second pass hits every time. With three slots a repeated scan in the same order misses every time. Trace the evictions.\
   **Read** — [Berkeley CS 186 · buffer pool requests][@db-buffer]

<details><summary>Review questions</summary>
<details><summary>Why visit the third leaf if none of its keys qualify?</summary>The simple cursor first discovers key 7 there. A cursor retaining additional range metadata could stop earlier.</details>
<details><summary>What if the low bound falls between two leaves?</summary>The first leaf can yield no candidate. Continue to its successor.</details>
</details>

**Scope** — Reject reversed bounds. Limit visits so a corrupt leaf cycle terminates.

<!-- Generated source links · npm run knowledge:sync -->

[@db-tree]: https://cs186berkeley.net/notes/note4/
[@db-buffer]: https://cs186berkeley.net/notes/note5/
