# Grant shared and exclusive locks

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Build a per-key holder table for the [schedule rules](README.md#schedule-rules). Grant a shared request when no other transaction holds an exclusive lock. Grant exclusive access only when no other holder remains. Support a reader upgrading its own lock. Return the full set of incompatible owners on failure.

## Expected behavior

Readers 1 and 2 can hold x. Writer 3 waits for both. An upgrade by 1 waits only for 2. After 2 releases, 1 can upgrade and 3 still waits.

## Concepts to learn

1. **Compatibility** <!-- use modes | two-phase mutex -->

   Record the strongest mode already held by each transaction. Reading while already exclusive must not weaken the lock.\
   **Read** — [Berkeley CS 186 · lock types and management][@db-locks]

2. **Ownership and retries** <!-- use holders | two-phase state -->

   A blocked upgrade keeps the original read lock. Exclude the requester from its own blockers. Repeating an identical successful request must not duplicate ownership.\
   **Read** — [PostgreSQL · conflicting lock modes][@pg-locks]

<details><summary>Review questions</summary>
<details><summary>Can a writer proceed when it is also the only reader?</summary>Yes. The compatible upgrade replaces its own shared lock.</details>
<details><summary>Does a failed request release prior locks?</summary>No. All acquired locks remain until the transaction ends.</details>
</details>

**Scope** — Use exact keys and two lock modes. Make the caller responsible for retrying a blocked command.

<!-- Generated source links · npm run knowledge:sync -->

[@db-locks]: https://cs186berkeley.net/notes/note12/
[@pg-locks]: https://www.postgresql.org/docs/current/explicit-locking.html
