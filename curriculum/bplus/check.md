# Reopen and audit a searchable index image

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Build an image, drop the builder’s data structures and reopen it from its root and bytes. Validate every page, occupancy, child ranges, separator minima and equal leaf depth. Verify that each page belongs to the root tree once and that leaf links match its in-order traversal. Compare point and range results against the original sorted records.

## Expected behavior

For 21 consecutive keys starting at 1 with value twice the key, there are nine pages. The root separator is 13. Lookup 13 returns 26. Range `[19,22)` yields three records.

## Concepts to learn

1. **Tree and chain invariants** <!-- use audit | bplus graph bulk-load -->

   Walk child links with a visited set. Separately record leaf order. A valid tree can still have a skipped or cyclic sibling link that breaks scans.\
   **Read** — [Berkeley CS 186 · structural invariants][@db-tree]

2. **Independent reference** <!-- use oracle | ranges testing -->

   Test every record count from 0 to 100, especially the points where bulk loading adds a level. Keep a plain linear scan for the test harness. Probe just before, at and after each separator. Record the failing image, query and page path.\
   **Read** — [SQLite · index search compared with a full scan][@sqlite-planner]

<details><summary>Review questions</summary>
<details><summary>Can point lookups pass with a broken leaf link?</summary>Yes. A descent uses only internal children.</details>
<details><summary>Why discard the builder’s state?</summary>Pointers or cached minima could hide missing information in the encoded pages.</details>
</details>

**Scope** — Build once and read many times. In-place splits, concurrency and crash recovery are separate problems.

**Boundary check** — Test 0, 1, 4, 5, 20 and 21 records. Corrupt a separator by one and a leaf link independently. Reject each bad image before serving queries.

<!-- Generated source links · npm run knowledge:sync -->

[@db-tree]: https://cs186berkeley.net/notes/note4/
[@sqlite-planner]: https://www.sqlite.org/queryplanner.html
