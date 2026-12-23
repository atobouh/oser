# Sweep unmarked slots and reset survivors

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

After a successful mark, scan all occupied slots. Return each unmarked object to free storage, clear the marks on survivors and report occupied, reclaimed and free counts. Run a second collection immediately.

## Expected behavior

In a four-slot heap with [the previous graph](mark.md) and root A, reclaim D and leave three live objects. An identical second run frees zero. Dropping the root frees all three.

## Concepts to learn

1. **Sweep the whole heap** <!-- use sweep | sweep pool -->

   An unreachable component is absent from the traversal. Inspect all occupied slots to find it. Rebuild or update the free set exactly once per slot.\
   **Read** — [Cornell · sweep phase and pause costs][@cornell-gc]

2. **Collection invariants** <!-- use reuse | sweep testing -->

   Record survivor handles and both fields. No object moves. Compare those values after a second collection and after allocating in the reclaimed slot.\
   **Read** — [Cornell · nonmoving and moving collection][@cornell-gc]

<details><summary>Review questions</summary>
<details><summary>What if marks are never cleared?</summary>A former survivor can remain falsely live or hide a newly attached child on a later traversal.</details>
<details><summary>Which counter should equal heap capacity after each collection?</summary>The sum of occupied slots and free slots.</details>
</details>

**Scope** — Use a nonmoving heap. Count slots inspected separately from objects discovered.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
