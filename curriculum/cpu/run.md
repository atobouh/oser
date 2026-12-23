# Run and trace a complete machine program

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Build a runner over your step function. Record each retired instruction’s original PC, word and effect. Stop on HALT, a fault or a caller-supplied instruction limit. Report the final state and the reason for stopping. Keep this trace as a reference for [the pipeline](../pipeline/README.md).

## Expected behavior

`1003 1404 2100 4009 f000` retires PCs 0 through 4, stores 7 at address 9 and halts after five instructions. `5000` with a limit of three retires PC 0 three times and reports the limit.

## Concepts to learn

1. **Architectural state** <!-- use trace | isa testing -->

   Record visible effects in program order. Internal operations such as individual carry calculations disappear at this boundary. Verify the trace against a hand calculation.\
   **Read** — [EECS 370 · simulator output and tests][@eecs-machine]

2. **Bounded execution** <!-- use stop | state bounds -->

   Check the budget before fetching. Charge one unit for each successful instruction, including HALT. Faults retire nothing. A halt on the last permitted step succeeds.\
   **Read** — [Nand2Tetris · testing the complete computer][@nand-computer]

<details><summary>Review questions</summary>
<details><summary>How many instructions retire on a bad first word?</summary>Zero. Decoding failed before a state change.</details>
<details><summary>Why keep the original PC in the trace?</summary>Different branches can arrive at the same target. The original PC identifies the instruction responsible.</details>
</details>

**Scope** — Support exactly the seven listed operations. Use memory snapshots or a trace callback in place of a graphical debugger.

**Boundary check** — Run a full 256-word image of NOPs with a budget of 257. It must fault at PC 256 after 256 successful steps. Replacing the last word with HALT must succeed.

<!-- Generated source links · npm run knowledge:sync -->

[@eecs-machine]: https://eecs370.github.io/project_1_spec/
[@nand-computer]: https://www.nand2tetris.org/project05
