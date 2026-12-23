# Link two modules and run the resulting image

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Assemble a launcher with `JZ r0 work` then `HALT`. Give a second module the label `work:` followed by `LDI r2 7`, `ST r2 9` and `HALT`. Print a symbol map, each applied patch and the word array. Run that array on [the simulator](../cpu/run.md).

## Expected behavior

The image is `5002 f000 1807 4809 f000`. Execution visits 0, 2, 3 and 4. Data word 9 becomes 7. Inserting a NOP between modules moves work to 3 and changes the first word to `5003`.

## Concepts to learn

1. **Link map** <!-- use map | relocations symbols -->

   Keep the module base, local offset and final address together. Use this map to work backward from a jump in the finished image to its source.\
   **Read** — [EECS 370 · linking multiple files][@eecs-link]

2. **Placement as a test** <!-- use change | testing isa -->

   Shift the target without changing the control flow. Check the new raw bytes and the final effect independently. A passing end result can hide an accidental extra NOP.\
   **Read** — [Nand2Tetris · comparing assembled programs][@nand-assembler]

<details><summary>Review questions</summary>
<details><summary>Why compare the visited PCs as well as memory?</summary>An incorrect jump could take a detour and still write the expected value.</details>
<details><summary>Should moving work change the store operand?</summary>No. Address 9 is a literal data address in a separate memory.</details>
</details>

**Scope** — Use the first module as the entry point. Keep library search, dynamic loading and native executable formats for later.

**Boundary check** — Move work to the last valid address with a single HALT there. Check that the jump encodes 255. Add one more word and require a size error.

<!-- Generated source links · npm run knowledge:sync -->

[@eecs-link]: https://eecs370.github.io/project_2_spec/
[@nand-assembler]: https://www.nand2tetris.org/project06
