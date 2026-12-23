# Count matches by group and sort the result

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Consume the joined stream and maintain one count per segment. Drain the child before producing sorted results. Compare against a second implementation that sorts segment IDs first and then counts adjacent runs.

## Expected behavior

The project query returns `(1,1) (2,3)`. Raising the threshold to 7 produces no groups. The sum of group counts must equal the number of joined rows.

## Concepts to learn

1. **Grouping keys** <!-- use count | grouping hash -->

   Keep one counter per segment. Different customers can share a segment and the same customer can place several orders. Use a wide counter and check for overflow.\
   **Read** — [Berkeley CS 186 · GROUP BY and COUNT][@db-rows]

2. **Blocking operations** <!-- use block | iterator sort -->

   In unsorted input a later row can change any group. Distinguish the time to the first result from the time to the last. Sort the final groups explicitly.\
   **Read** — [SQLite · grouped SELECT and ORDER BY][@sqlite-select]

<details><summary>Review questions</summary>
<details><summary>Why is the count for segment 2 three?</summary>Orders 2 and 6 match customer 7. Order 4 matches customer 9. Both customers belong to segment 2.</details>
<details><summary>Should empty grouped input produce one zero row?</summary>No. There are no groups. A single ungrouped count would produce zero.</details>
</details>

**Scope** — Use COUNT of rows and one grouping column. Exclude nulls, text comparison and spill files.

<!-- Generated source links · npm run knowledge:sync -->

[@db-rows]: https://cs186berkeley.net/notes/note1/
[@sqlite-select]: https://www.sqlite.org/lang_select.html
