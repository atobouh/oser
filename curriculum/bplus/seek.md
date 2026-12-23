# Route point lookups through separators

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Add an internal page encoder and reader. For a target key, choose the child after all separators less than or equal to it. At a leaf, find the first key at least as large and require equality for a hit. Count visited pages.

## Expected behavior

Leaves `[2,4] [6,8] [11,13]` sit under separators `[6,11]`. Key 6 is the first entry of the middle leaf. Key 5 misses in the left leaf. Both probes read two pages.

## Concepts to learn

1. **Equality at a separator** <!-- use edge | bplus index -->

   Internal entries direct the search. Even when a separator equals the key, visit the leaf to fetch its value.\
   **Read** — [Berkeley CS 186 · B+ tree properties and lookup][@db-tree]

2. **Two binary searches** <!-- use bounds | binary-search bplus -->

   Find the first strictly greater separator internally and the first greater or equal key in a leaf. Show the insertion position for a missing key before dereferencing it.\
   **Read** — [SQLite · binary search in indexes][@sqlite-planner]

<details><summary>Review questions</summary>
<details><summary>How many children do four separators describe?</summary>Five, including the first child stored in the header.</details>
<details><summary>What happens to a key larger than every separator?</summary>It follows the rightmost child. A match still has to exist in the leaf.</details>
</details>

**Scope** — Use a small hand-built tree. Stop on an invalid ID or a descent longer than the number of pages.

<!-- Generated source links · npm run knowledge:sync -->

[@db-tree]: https://cs186berkeley.net/notes/note4/
[@sqlite-planner]: https://www.sqlite.org/queryplanner.html
