# Keep temporary values alive across allocation

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Add a small root stack for intermediate values. Force a collection immediately before each allocation. Evaluate a left child, then a right child, then a parent. Keep both children discoverable until the parent is published. Restore the root depth on failure.

## Expected behavior

With capacity three, build `((1,2),(3,4))`. All three pairs survive while the parent is rooted. With capacity two, report exhaustion on the parent and leave the original root depth unchanged.

## Concepts to learn

1. **Collection points** <!-- use point | safepoint roots -->

   Write down every call that might allocate. A child held only in a host-language local is invisible to this collector unless registered.\
   **Read** — [LLVM · identifying GC roots on the stack][@llvm-gc]

2. **Unwind protection** <!-- use failure | safepoint fail -->

   Save the entry depth. When allocation fails, remove only roots added by this operation. Verify an older unrelated root still works.\
   **Read** — [Cornell · identifying the root set][@cornell-gc]

<details><summary>Review questions</summary>
<details><summary>When is the first child first at risk?</summary>At the next allocation if the runtime has no registered path to it.</details>
<details><summary>Can you remove both temporary roots as soon as the parent is allocated?</summary>Only after the parent is itself protected or there is no possible collection before publication.</details>
</details>

**Scope** — Keep collection synchronous. Give the collector its own preallocated worklist so tracing cannot trigger another collection.

<!-- Generated source links · npm run knowledge:sync -->

[@llvm-gc]: https://llvm.org/docs/GarbageCollection.html
[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
