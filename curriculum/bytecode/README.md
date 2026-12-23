# A bytecode compiler and virtual machine

**Path** — Languages and Runtimes

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [Expression interpreter](../interpreter/README.md)

Run the [same language](../interpreter/README.md#language-rules) on an instruction loop. Compile its resolved tree, check the generated program, then compare with your earlier evaluator. The input to this project can also be a hand-built tree with source offsets and resolved name distances.

## Bytecode contract

Use one instruction record per index, with an opcode, an optional unsigned operand and the original source offset. Keep separate stacks for values and bindings. Both start empty. Default to the following instruction. Jumps go to absolute, strictly later instruction indices in the same program.

| Operation | Effect |
| --- | --- |
| `PUSH n` | Push a 16-bit value |
| `ADD SUB MUL DIV` | Pop right then left and push the result using the interpreter rules |
| `BIND` | Move the top value onto the binding stack |
| `GET d` | Copy binding d from the top, starting at zero, onto the value stack |
| `UNBIND` | Pop the newest binding while leaving the result alone |
| `JZ t` | Pop the test and jump to t only if zero |
| `JMP t` | Always jump to t |
| `RET` | Finish with exactly one value and no bindings |

## Project steps

**Before you start** — Evaluate `8-3` by hand on a stack. Trace each operand before deciding the order of the pops.

**First pass** — Use an array of structs and a switch. Hand-assemble five instructions before writing the emitter. Keep the implementation independent of the CPU simulator.

1. [Run an arithmetic stack machine](stack.md)
1. [Compile arithmetic and scoped names](emit.md)
1. [Patch forward jumps for conditionals](branches.md)
1. [Reject inconsistent stack states before execution](verify.md)

**[Final project · Compare the compiler and interpreter on the same inputs](compare.md)**

**Read and investigate** — Compare the two stacks with [JVM frames, §2.6][@jvm-frames]. Look for the difference between a local variable and an operand waiting to be consumed.

<!-- Generated source links · npm run knowledge:sync -->

[@jvm-frames]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
