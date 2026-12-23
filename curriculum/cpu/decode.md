# Decode and validate an instruction word

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Use the [machine contract](README.md#machine-contract) to turn a word into an operation with named operands. Write the reverse encoder too. For each of the 65,536 words, either reject it or show that re-encoding the decoded operation gives back that word.

## Expected behavior

`1407` loads 7 into r1. `2100` adds r1 to r0. Reject `2101` because ADD leaves its low byte unused. Accept exactly 4,114 words.

## Concepts to learn

1. **Field boundaries** <!-- use layout | isa bits -->

   Use a shift and a mask for each field. An identical bit pattern can denote an address, a register or a reserved field depending on the operation.\
   **Read** — [EECS 370 · instruction formats][@eecs-machine]

2. **Independent count** <!-- use legal | validation testing -->

   There are four byte-operand operations with four register choices, sixteen register pairs for ADD and two operations with no operands. Check this count independently of round trips.\
   **Read** — [RV32I · base formats and reserved instructions][@rv32i]

<details><summary>Review questions</summary>
<details><summary>Could an encoder and decoder agree while both are wrong?</summary>Yes. Swapping both register fields in both functions can preserve a round trip. Keep hand-calculated words.</details>
<details><summary>Why reject f001?</summary>HALT has no operands. All twelve unused bits must be clear.</details>
</details>

**Scope** — Decode an integer already in memory. Byte order only matters when loading a byte stream.

<!-- Generated source links · npm run knowledge:sync -->

[@eecs-machine]: https://eecs370.github.io/project_1_spec/
[@rv32i]: https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html
