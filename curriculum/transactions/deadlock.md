# Find a cycle among waiting transactions

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Recompute blockers for every pending command. Draw an edge from each waiter to every incompatible holder. After a blocked request find a directed cycle, abort the largest ID on that cycle and recompute. Retry surviving commands on later turns.

## Expected behavior

Transaction 1 changes x, then 2 changes y. Transaction 1 requests y and waits. Transaction 2 requests x. The cycle is 1 to 2 to 1. Abort 2, restore y and let 1 retry.

## Concepts to learn

1. **Current dependencies** <!-- use wait | wait-graph deadlock -->

   Unlike the graph of completed operations, a wait edge disappears when a blocker releases its lock. Recompute from owners, including a failed upgrade’s remaining shared lock.\
   **Read** — [Berkeley CS 186 · deadlock detection][@db-locks]

2. **Victim selection** <!-- use choice | graph undo -->

   Visit transactions and neighbors by increasing ID and use the first cycle found by depth-first search. Pick its largest ID. A transaction merely waiting behind the cycle need not be aborted.\
   **Read** — [PostgreSQL · deadlocks and acquisition order][@pg-locks]

<details><summary>Review questions</summary>
<details><summary>Is a single waiting writer proof of deadlock?</summary>No. The owner may still be able to finish.</details>
<details><summary>Can two shared owners deadlock?</summary>Yes. If both request an exclusive upgrade, each still blocks the other.</details>
</details>

**Scope** — Use deterministic victim selection for repeatable traces. Do not restart aborted transactions automatically.

<!-- Generated source links · npm run knowledge:sync -->

[@db-locks]: https://cs186berkeley.net/notes/note12/
[@pg-locks]: https://www.postgresql.org/docs/current/explicit-locking.html
