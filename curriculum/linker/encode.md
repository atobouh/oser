# Translate assembly with numeric operands

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Read one instruction per line. Split on ASCII whitespace and check operand count, register spelling and numeric range before calling your [encoder](../cpu/decode.md). Preserve the first failing line and a reason.

## Expected behavior

`LDI r2 255` gives `18ff`. `ADD r2 r1` gives `2900`. Reject `LDI r2 256`, `ADD r4 r1`, `HALT 0` and `LD r0 2x`.

## Concepts to learn

1. **Token boundaries** <!-- use syntax | scan validation -->

   Check that the complete operand matches the syntax. Retain the source token long enough to quote it in an error.\
   **Read** — [Nand2Tetris · assembler contract and test inputs][@nand-assembler]

2. **Fit before encoding** <!-- use width | isa checked -->

   Convert a decimal literal with a checked accumulator. A low-byte mask can turn an invalid 256 into a legal and unintended zero.\
   **Read** — [EECS 370 · assembly errors and translation][@eecs-machine]

<details><summary>Review questions</summary>
<details><summary>How many words does a blank line add?</summary>None. The source line number can advance without moving the instruction address.</details>
<details><summary>Why reject a minus sign for a byte operand?</summary>This assembly syntax accepts only unsigned decimal digits. A more permissive host conversion could silently change the meaning.</details>
</details>

**Scope** — Work with numeric instructions only. Report one error at a time.

## Workshop tests

Accept one numeric instruction. Print its four lowercase hexadecimal digits, or the word `error` for invalid input. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Maximum literal | `LDI r2 255` | `18ff` |
| Two registers | `ADD r2 r1` | `2900` |
| Branch to zero | `JZ r3 0` | `5c00` |
| No operands | `HALT` | `f000` |
| Truncation | `LDI r1 256` | `error` |
| Bad register | `ST r4 0` | `error` |

<!-- Generated source links · npm run knowledge:sync -->

[@nand-assembler]: https://www.nand2tetris.org/project06
[@eecs-machine]: https://eecs370.github.io/project_1_spec/
