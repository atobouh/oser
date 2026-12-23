# Join rows with nested loops

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

For each qualifying order scan every customer and emit `(order ID, segment)` on equal keys. Maintain both positions between calls. First implement a general inner join that allows repeated keys on either input, then run it on the project tables.

## Expected behavior

The test produces `(2,2) (3,1) (4,2) (6,2)` after 15 key comparisons. In a separate fixture two left rows and three right rows sharing one key produce six pairs.

## Concepts to learn

1. **Matching pairs** <!-- use pair | join rows -->

   Combine every matching pair. A missing match emits no row for this join. A rule that keeps unmatched left rows would be a different operation.\
   **Read** — [Berkeley CS 186 · inner joins][@db-joins]

2. **Resume in the middle** <!-- use resume | iterator join -->

   After yielding one pair, keep the same outer row while searching the rest of the inner input. Reset the inner cursor only when advancing the outer one.\
   **Read** — [Berkeley CS 186 · simple nested loop join][@db-iterators]

<details><summary>Review questions</summary>
<details><summary>Can a matching customer stop the inner loop?</summary>Only when uniqueness is guaranteed for that key. The general operator must preserve additional matches.</details>
<details><summary>Why count 15 comparisons for four matches?</summary>All five outer rows are compared with all three inner rows.</details>
</details>

**Scope** — Keep both inputs in memory. Make this slow implementation the correctness reference.

<!-- Generated source links · npm run knowledge:sync -->

[@db-joins]: https://cs186berkeley.net/notes/note2/
[@db-iterators]: https://cs186berkeley.net/notes/note9/
