# Compile arithmetic and scoped names

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Walk a resolved syntax tree. Emit left then right then the operation. For let, emit the initializer, BIND, the body and UNBIND. Convert a use to GET with its lexical distance. Emit one RET after the whole expression.

## Expected behavior

`let x=5 in x-2` emits `PUSH 5, BIND, GET 0, PUSH 2, SUB, UNBIND, RET`. It returns 3. An inner binding can use GET 1 to read an outer variable.

## Concepts to learn

1. **Postorder emission** <!-- use postorder | syntax bytecode tree -->

   Visit a child before emitting its consumer. Count the net effect of a complete expression. It should leave precisely one additional value.\
   **Read** — [Cornell · lowering to an intermediate representation][@cornell-ir]

2. **Two stacks** <!-- use locals | scope bytecode -->

   Bindings must survive temporary operands. Emit the initializer in the outer scope and remove the binding without removing the body result.\
   **Read** — [JVM · §2.6, local variables and operand stacks][@jvm-frames]

<details><summary>Review questions</summary>
<details><summary>What depth is an outer name under two newer bindings?</summary>Two, counting from the top at zero.</details>
<details><summary>Why attach the slash offset to DIV?</summary>A runtime error needs to point at the original operation after compilation.</details>
</details>

**Scope** — Compile straight-line trees first. Keep all source locations, even for an unused binding.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-ir]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/ir/
[@jvm-frames]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
