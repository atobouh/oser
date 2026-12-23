# Hold a consumer until a load completes

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Implement LD. When R contains a load whose destination E actually reads, complete the load, hold E and its following fetch for one cycle and send an invalid slot to the next R. Retry E with the updated registers.

## Expected behavior

`1007 4003 3403 2500 f000` yields r1 equal to 14. It takes eight cycles including one stall. Replace `2500` with `1409` and it takes seven.

## Concepts to learn

1. **Availability versus address** <!-- use late | forwarding pipeline -->

   The value arriving at R for a load identifies memory. The data itself appears too late to bypass in this design.\
   **Read** — [Brown · step 4, load-use hazard][@brown-pipe]

2. **Hold and bubble** <!-- use hold | clocked state -->

   If the consumer stays still, let the producer leave. Assert that no load retires twice and the fetch PC does not skip an instruction.\
   **Read** — [EECS 370 · stalling after a load][@eecs-pipe]

<details><summary>Review questions</summary>
<details><summary>Why does the immediate load of 9 need no stall?</summary>It overwrites r1 without reading the old value.</details>
<details><summary>What if both source fields match a pending load?</summary>One stall makes the value available to both operands.</details>
</details>

**Scope** — Use a single-cycle data memory. Observe stores in retirement order.

<!-- Generated source links · npm run knowledge:sync -->

[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
