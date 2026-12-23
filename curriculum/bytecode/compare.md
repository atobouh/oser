# Compare the compiler and interpreter on the same inputs

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Run each expression through one shared front end, then a tree evaluator and a verified VM. Compare values or runtime error kind and source offset. Generate bounded trees with nested lets and conditionals. Save the smallest disagreement you can find together with disassembly and a stack trace.

## Expected behavior

`ifz(1,99,9/0)` fails at slash byte 10. `let x=3 in ifz(x-3,x*x,1/0)` returns 9. `8-3-1` returns 4. Both paths must agree.

## Concepts to learn

1. **Differential testing** <!-- use evidence | testing eval bytecode -->

   Two back ends can share a parser mistake. Keep separate hand-computed cases for grouping and name resolution as well as the comparisons.\
   **Read** — [Cornell · substitution as a reference model][@cornell-subst]

2. **Predicted and observed space** <!-- use peak | verification measure -->

   Record the verifier’s predicted maximum and the runtime high-water mark. Execution can take the shallower arm but must stay within the predicted bound.\
   **Read** — [JVM · §2.6.2, operand stack depth][@jvm-frames]

<details><summary>Review questions</summary>
<details><summary>Does agreement prove the front end is correct?</summary>No. Both back ends consume the same resolved tree.</details>
<details><summary>What if one implementation reports an error from the unused arm?</summary>Inspect the branch targets, test pop and source offsets. That arm should never execute.</details>
</details>

**Scope** — Keep an in-memory instruction format and a reproducible generator seed. No native code emission is needed.

**Boundary check** — Change only a zero test to a nonzero test. The alternate arm must now run, with the original source position for any error. Verify that both stacks start fresh on the next run.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-subst]: https://cs3110.github.io/textbook/chapters/interp/substitution.html
[@jvm-frames]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html
