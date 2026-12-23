# Bulk-load sorted keys into balanced levels

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Partition input into the fewest legal leaves. Distribute records evenly, giving earlier groups one extra until the remainder is exhausted. Link the leaves. Apply the same rule to each level of children with capacity five until one root remains. Propagate each subtree minimum separately from the page contents.

## Expected behavior

Keys 1 through 9 give leaf sizes 3, 3, 3 and root separators 4 and 7. For 21 keys, six leaves feed two three-child pages and a root. Search for key 21 visits three pages.

## Concepts to learn

1. **Balanced partitions** <!-- use groups | bulk-load cost db-page -->

   Greedy filling would leave one record in the last leaf for nine inputs. Derive leaf capacity and internal fanout from the payload bytes. Compute the number of groups first. Compare the smallest group with the occupancy rule.\
   **Read** — [Berkeley CS 186 · bulk loading and fill factor][@db-tree]

2. **Subtree minima** <!-- use levels | bplus tree -->

   An internal page’s first separator describes its second child. Its own minimum comes from its first child. Carry both ID and minimum to the next level.\
   **Read** — [Berkeley CS 186 · internal and leaf entries][@db-tree]

<details><summary>Review questions</summary>
<details><summary>What image represents zero records?</summary>One empty root leaf with an end marker.</details>
<details><summary>Why could copying the first internal separator upward lose keys?</summary>It omits the smallest child range of that subtree and routes some keys to its left neighbor.</details>
</details>

**Scope** — Require sorted unique input. Reject page ID exhaustion before using the sentinel as a real ID. Use balanced grouping throughout this exercise.

## Workshop tests

Read a record count from 0 to 1000. Build keys 1 through that count. Print the total number of pages and number of levels, counting the root as a level. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Empty | `0` | `1 1` |
| One leaf | `4` | `1 1` |
| First split | `5` | `3 2` |
| Three leaves | `9` | `4 2` |
| Full root | `20` | `6 2` |
| Add a level | `21` | `9 3` |
| Four levels | `101` | `35 4` |

<!-- Generated source links · npm run knowledge:sync -->

[@db-tree]: https://cs186berkeley.net/notes/note4/
