# Build an adder one bit at a time

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Write a function taking two input bits and a carry. Return a sum bit and a carry bit. Chain sixteen copies from low to high. Add a selector that returns either the computed sum or the second operand so the same output can serve addition and loading.

## Expected behavior

All eight one-bit cases match ordinary addition. With carry-in zero, `ffff + 0001` gives `0000` with a carry. Selecting the second operand gives `0001`.

## Concepts to learn

1. **Carry propagation** <!-- use carry | alu logic -->

   Draw the truth table first. A column with two or three set inputs sends one into the next column. Check every intermediate carry when the low byte wraps.\
   **Read** — [Nand2Tetris · full adder and Add16][@nand-alu]

2. **Control and data** <!-- use select | logic bits -->

   Hold the operands fixed and change one control bit. The selector decides which result reaches the register input. Use unsigned arithmetic for the reference calculation.\
   **Read** — [Nand2Tetris · Mux and Mux16][@nand-logic]

<details><summary>Review questions</summary>
<details><summary>What differs between 1 + 1 + 0 and 1 + 1 + 1?</summary>Both send a carry. Only the latter sets the sum bit.</details>
<details><summary>Does a carry out mean signed overflow?</summary>No. In sixteen bits, 0xffff plus one carries while minus one plus one is representable.</details>
</details>

**Scope** — Use host addition for checking the combined result. Build the simulated path from individual bits.

## Workshop tests

Use the addition path with carry-in zero. Read two hexadecimal words. Print the low 16 bits as four lowercase hex digits, then the carry as 0 or 1. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Zero | `0000 0000` | `0000 0` |
| Carry across bytes | `00ff 0001` | `0100 0` |
| Sign bit changes | `7fff 0001` | `8000 0` |
| Full wrap | `ffff 0001` | `0000 1` |
| Two high bits | `8001 8002` | `0003 1` |
| Two maxima | `ffff ffff` | `fffe 1` |

<!-- Generated source links · npm run knowledge:sync -->

[@nand-alu]: https://www.nand2tetris.org/project02
[@nand-logic]: https://www.nand2tetris.org/project01
