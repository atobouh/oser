# Build and probe a hash join

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Build a hash table from the customer input. Store all rows for each key. Probe it once per qualifying order and compare full keys before emitting pairs. Compare the resulting multiset, including repeated pairs, with [nested loops](nested.md).

## Expected behavior

The sample needs three build rows and five probes. Force all keys into a single bucket. The output still contains exactly four pairs and no match for customer 10.

## Concepts to learn

1. **Candidates and equality** <!-- use bucket | join hash -->

   A bucket narrows the search. A collision must not add a row or overwrite a different key. Use a deliberately poor hash for one run.\
   **Read** — [Berkeley CS 186 · naive hash join][@db-iterators]

2. **Comparable counters** <!-- use work | cost measure plans -->

   Count build rows, probes, actual key comparisons and emitted pairs separately. One probe can involve several comparisons. Predict which plan would inspect fewer rows for a single order, then repeat after adding a thousand orders.\
   **Read** — [PostgreSQL · EXPLAIN and join nodes][@pg-explain]

<details><summary>Review questions</summary>
<details><summary>What breaks if each key stores only its last row?</summary>Repeated matches vanish when the right input is nonunique.</details>
<details><summary>Why compare multisets instead of sets?</summary>A set discards duplicate counts and can hide an incorrect join.</details>
</details>

**Scope** — Require the build side to fit in memory. Use the same duplicate-key fixture as before.

<!-- Generated source links · npm run knowledge:sync -->

[@db-iterators]: https://cs186berkeley.net/notes/note9/
[@pg-explain]: https://www.postgresql.org/docs/current/using-explain.html
