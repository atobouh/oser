# Run an arithmetic stack machine

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Implement PUSH, the four arithmetic instructions and RET from the [instruction table](README.md#bytecode-contract). Print the current index and stack after each instruction. Report stack underflow, capacity exhaustion, a missing return and division by zero separately.

## Expected behavior

`PUSH 8, PUSH 3, SUB, PUSH 2, MUL, RET` returns 10 with peak depth 2. `PUSH 4, SUB` fails at index 1 without a partial pop.

## Concepts to learn

1. **Inputs and outputs** <!-- use effect | bytecode stack -->

   Label an operation by how many values it requires and how many it leaves. A subtraction requires two even though it reduces height by just one.\
   **Read** — [Nand2Tetris · stack commands][@nand-stack]

2. **Instruction pointer** <!-- use offset | bytecode bounds -->

   Check the current index before reading the instruction. Save the original index for a diagnostic before moving on.\
   **Read** — [JVM · §2.11, instruction summary][@jvm-frames]

<details><summary>Review questions</summary>
<details><summary>What does reversing the two pops change?</summary>It reverses subtraction and division even if addition still passes.</details>
<details><summary>Why reject a return with two results?</summary>It exposes an earlier operation that left an unexpected value on the stack.</details>
</details>

**Scope** — Use a small fixed capacity with explicit errors. Feed instructions directly as data.

## Workshop tests

Use bare decimal numbers as shorthand for PUSH in this input format. Separate words by spaces. Print the returned number or `error` if the program fails. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Operand order | `8 3 SUB 2 MUL RET` | `10` |
| Integer division | `9 2 DIV RET` | `4` |
| Wrap | `0 1 SUB RET` | `65535` |
| Missing operand | `4 SUB RET` | `error` |
| Extra result | `1 2 RET` | `error` |
| Divide by zero | `8 0 DIV RET` | `error` |
| Missing return | `4` | `error` |

<!-- Generated source links · npm run knowledge:sync -->

[@nand-stack]: https://www.nand2tetris.org/project07
[@jvm-frames]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
