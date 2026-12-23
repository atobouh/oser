# Replay concurrent transfers and verify committed history

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Start x and y at 10. Transaction 1 moves three from x to y. Transaction 2 moves four from y to x. Each debits first, credits second, then commits. Alternate turns starting with 1. Compare with serial execution and with both transactions acquiring keys in x then y order. In the ordered run, transaction 2 credits x before debiting y. Neither change becomes visible until commit. Include only successful operations of committed transactions in the conflict graph. Expand each ADD into an adjacent read and write.

## Expected behavior

The alternating run aborts 2 after the fourth attempt. Transaction 1 retries its credit and commits, leaving `x=7, y=13`. With a shared key order both commit and leave `x=11, y=9`. Both runs preserve a total of 20.

## Concepts to learn

1. **Check the committed outcome** <!-- use replay | serial two-phase testing -->

   Replay just the committed transactions in the computed serial order. Compare every reported committed read and the final counters. Also check the transfer total. Conservation alone can hide duplicated work.\
   **Read** — [Berkeley CS 186 · serial schedules and conflicts][@db-conflicts]

2. **Diagnose progress** <!-- use progress | wait-graph undo -->

   Record a new event for every grant, wait, abort and retry. Stop at an explicit turn limit and report the remaining requests. Distinguish a true wait cycle from a driver that never schedules an owner.\
   **Read** — [Berkeley CS 186 · lock management and deadlock][@db-locks]

<details><summary>Review questions</summary>
<details><summary>Why omit the aborted debit from the serial replay?</summary>It was rolled back while its lock was held. No committed transaction should have seen it.</details>
<details><summary>Why does common key order help these transfers?</summary>Both request exclusive access to x first. The loser waits without holding y, so a circular wait cannot form.</details>
</details>

**Scope** — Use deterministic interleaving, fixed keys and single-key commands. No network, crash recovery or full SQL transaction support is required.

**Boundary check** — Repeat with two readers upgrading the same key, then with a third transaction waiting outside the cycle. The outside waiter must survive and each actual debit must apply once.

<!-- Generated source links · npm run knowledge:sync -->

[@db-conflicts]: https://cs186berkeley.net/notes/note11/
[@db-locks]: https://cs186berkeley.net/notes/note12/
