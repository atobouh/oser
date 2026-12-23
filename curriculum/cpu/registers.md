# Commit a register update on a clock edge

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Represent four registers and the PC. Give one tick two source indices, a destination, a write-enable bit and a choice of addition or copying the second operand. Read only the old state, then publish all changes together. Advance the PC each tick.

## Expected behavior

Starting at `r1=3, r2=5`, add r1 and r2 into r1. The reads return 3 and 5. The next tick sees 8 and 5. Disable the next write and only the PC changes.

## Concepts to learn

1. **Sampling at one instant** <!-- use edge | clocked state -->

   A tick separates the inputs to the calculation from the values it publishes. Compare a destination that is also an input with a destination that is independent.\
   **Read** — [Nand2Tetris · Bit, Register and PC][@nand-memory]

2. **Write enable** <!-- use enable | logic clocked alu -->

   Use the [adder](adder.md) to compute the sum. Choose between the old value and the new data for each destination. Assert that every unselected register stays unchanged.\
   **Read** — [Nand2Tetris · memory addressing][@nand-memory]

<details><summary>Review questions</summary>
<details><summary>Why can a register appear on both sides of an addition?</summary>Reads see the old value until the edge commits the result.</details>
<details><summary>Does a disabled register write freeze the PC?</summary>No. Its next value is controlled separately.</details>
</details>

**Scope** — Keep the register file small. Use an explicit input struct until there is a decoder.

<!-- Generated source links · npm run knowledge:sync -->

[@nand-memory]: https://www.nand2tetris.org/project03
