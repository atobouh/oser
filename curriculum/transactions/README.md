# A transaction scheduler and deadlock detector

**Path** — Database Systems

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [Relational query engine](../query/README.md) · [Parallel search](../09-search/README.md)

Simulate two people moving units between counters at the same time. Determine which histories are equivalent to a serial execution, then build a scheduler that isolates each transfer and recovers from a deadlock.

## Schedule rules

Use a fixed map of existing keys to signed integer counters. Transactions have increasing numeric IDs and a list of commands. `READ k` returns a value under a shared lock. `ADD k delta` reads and changes a counter under an exclusive lock. Check arithmetic before changing memory. COMMIT and ABORT end the transaction. There are no inserts or range reads.

Process one command per requested turn. A blocked command stays at the front of its transaction. On a retry, check current owners again. There is no request queue with priority. Retain all acquired locks until commit or until rollback has restored the original values. This is the rigorous form of two-phase locking.

## Project steps

**Before you start** — Write down how two readers can both observe 10 and independently compute 9. Explain why storing both answers loses a decrement. A small array of keys is enough for the simulator.

**First pass** — Use a single thread and an explicit list of turns, then try round-robin turns among active transactions. Keep a trace of grants, waits, changes, releases and observed reads.

1. [Build a conflict graph from a history](conflicts.md)
1. [Grant shared and exclusive locks](locks.md)
1. [Undo a failed transfer before releasing locks](rollback.md)
1. [Find a cycle among waiting transactions](deadlock.md)

**[Final project · Replay concurrent transfers and verify committed history](transfer.md)**

**Read and investigate** — Compare [PostgreSQL isolation levels][@pg-isolation] and [deadlock handling][@pg-locks] with your model. Which anomalies would require inserts or predicate reads to demonstrate?

<!-- Generated source links · npm run knowledge:sync -->

[@pg-isolation]: https://www.postgresql.org/docs/current/transaction-iso.html
[@pg-locks]: https://www.postgresql.org/docs/current/explicit-locking.html
