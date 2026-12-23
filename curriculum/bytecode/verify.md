# Reject inconsistent stack states before execution

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Validate opcodes, operands and jump bounds first. Starting at index zero with two empty stacks, propagate the pair of depths to each successor. Require matching incoming pairs at a join, a valid depth for GET, enough inputs, legal return state and no fall-through off the end. Reject unreachable instructions for this format.

## Expected behavior

`PUSH 0, JZ 3, PUSH 1, PUSH 2, RET` reaches index 3 with heights zero and one. Reject it even though the literal test would select just one path. Accept the [patched example](branches.md) at peak value depth 2.

## Concepts to learn

1. **One state per join** <!-- use facts | verification flow-graph -->

   All jumps go forward. Process indices in increasing order so predecessor states arrive before you check a join. Track the maximum of each depth for sizing.\
   **Read** — [JVM · §4.10, verification of class files][@jvm-verify]

2. **Structural guarantees** <!-- use limits | verification bounds -->

   Validate binding distances against the current binding depth. An error caused by the actual divisor remains the VM’s responsibility.\
   **Read** — [JVM · §4.9, static and structural constraints][@jvm-verify]

<details><summary>Review questions</summary>
<details><summary>Can equal value heights hide a broken merge?</summary>Yes. The incoming binding depths can still differ.</details>
<details><summary>Why is one forward pass sufficient here?</summary>Every predecessor has a lower index. Supporting loops would require a different analysis.</details>
</details>

**Scope** — Check depth and instruction shape for one value type. This is a teaching verifier for locally generated programs.

<!-- Generated source links · npm run knowledge:sync -->

[@jvm-verify]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html
