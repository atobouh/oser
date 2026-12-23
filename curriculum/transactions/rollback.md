# Undo a failed transfer before releasing locks

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Run READ, ADD, COMMIT and ABORT. Record the original value on the first successful change to each key in a transaction. Restore these before releasing locks on abort. On overflow abort the entire transaction. Return a trace of accepted operations and blocked attempts.

## Expected behavior

Start `x=10, y=4`. Transaction 1 adds -3 then -2 to x. A read of x by 2 waits. Abort 1. The retried read returns 10. A committed transfer of three from x to y instead ends at 7 and 7.

## Concepts to learn

1. **First before-image** <!-- use before | undo checked -->

   Save the value that existed before the transaction changed the key. Later writes must not overwrite the only copy needed for rollback.\
   **Read** — [SQLite · original page contents in the rollback journal][@wal]

2. **Visibility boundary** <!-- use visible | two-phase undo -->

   Undo while still holding the locks. Trace the first moment another reader can proceed. Compare with a successful commit, which keeps the changes.\
   **Read** — [PostgreSQL · COMMIT and ROLLBACK][@pg-transactions]

<details><summary>Review questions</summary>
<details><summary>Why does saving only the most recent old value fail?</summary>The second write saw 7. Restoring 7 would leave the first decrement visible.</details>
<details><summary>Does an in-memory undo table survive a machine crash?</summary>No. Crash recovery also requires a suitable persistence protocol.</details>
</details>

**Scope** — Use a single in-memory copy of each counter. Model rollback in a running process. Compare with [journal recovery](../S02-storage/S02b.md) for persistence.

<!-- Generated source links · npm run knowledge:sync -->

[@wal]: https://www.sqlite.org/atomiccommit.html
[@pg-transactions]: https://www.postgresql.org/docs/current/tutorial-transactions.html
