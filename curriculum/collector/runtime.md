# Collect garbage while a stack machine constructs values

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Use a small driver with PUSH, PAIR, FIRST, SECOND, DROP and COLLECT. PAIR takes two operands, left below right, and pushes one new pair. Field access replaces the top pair with the selected value. Scan all active operand and binding slots. Compare collection only on exhaustion with collection before every allocation.

## Expected behavior

`PUSH 1, PUSH 2, PAIR, PUSH 3, PUSH 4, PAIR, PAIR, SECOND, FIRST, COLLECT` leaves integer 3 and no live pairs. Three slots suffice with either policy.

## Concepts to learn

1. **Root inventory** <!-- use bridge | bytecode safepoint -->

   Keep both operands visible across allocation. They can stay on the VM stack until the new pair exists. Include active bindings even if no operand currently refers to them.\
   **Read** — [LLVM · stack roots][@llvm-gc]

2. **Stress collection** <!-- use compare | sweep measure -->

   Compare printable values and errors across policies. Different allocation orders can change handles. Record peak occupancy, collections and slots scanned separately.\
   **Read** — [Cornell · garbage collection costs][@cornell-gc]

<details><summary>Review questions</summary>
<details><summary>Why scan only active stack entries?</summary>Values beyond the logical top are no longer roots. Scanning stale entries can retain dead objects.</details>
<details><summary>Why can handles differ across successful runs?</summary>The timing of reclamation changes which free slots are available for reuse.</details>
</details>

**Scope** — Use hand-built instructions or a separate driver. Keep the arithmetic language unchanged. Only integers, nil and pairs are required.

**Boundary check** — Run the cycle fixture beside a live pair stored only in a binding. Collect twice, read the binding, then clear it. The next collection must free the last pair.

<!-- Generated source links · npm run knowledge:sync -->

[@llvm-gc]: https://llvm.org/docs/GarbageCollection.html
[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
