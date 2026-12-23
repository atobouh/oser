# Execute one instruction and report its effects

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Combine the decoder and registers. Fetch at the old PC, read operands and compute one complete change. Include a register write, memory write or branch decision in the trace when applicable. Return a distinct status for progress, halt and fault.

## Expected behavior

Run `1007 4003 3403 f000`. After three steps memory word 3 and r1 both hold 7. A fourth step halts at PC 3. With `5002 1001 f000`, r0 stays zero.

## Concepts to learn

1. **Next instruction** <!-- use pc | isa instructions -->

   Compute normal fall-through once. Override it for a taken branch or halt. A jump uses an instruction index even if a data word has the same number.\
   **Read** — [Nand2Tetris · connecting CPU and memory][@nand-computer]

2. **Commit after validation** <!-- use effects | clocked validation -->

   Decode before making any changes. For a fault, compare both memories and every register with the saved input state.\
   **Read** — [EECS 370 · instruction-level simulation][@eecs-machine]

<details><summary>Review questions</summary>
<details><summary>What does 4003 change?</summary>It stores r0 in data word 3 and advances the PC. It leaves instruction 3 untouched.</details>
<details><summary>What happens after a taken jump beyond the loaded image?</summary>The branch completes. The next fetch faults at the target.</details>
</details>

**Scope** — Execute one word per call. Keep the instruction array read-only.

<!-- Generated source links · npm run knowledge:sync -->

[@nand-computer]: https://www.nand2tetris.org/project05
[@eecs-machine]: https://eecs370.github.io/project_1_spec/
