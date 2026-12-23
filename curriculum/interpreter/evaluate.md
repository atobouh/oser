# Evaluate a resolved tree with explicit arithmetic rules

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Evaluate literals and operators, then add a value stack for bindings. Read names using the annotated distance. Select one conditional arm at runtime. On division by zero report the slash offset. Clean up any bindings when an error returns.

## Expected behavior

`let x=3 in ifz(x-3,7,9/0)` gives 7. `65535+2` gives 1. `0-1` gives 65535. `9/0` fails at byte 1.

## Concepts to learn

1. **Selected execution** <!-- use choose | eval scope -->

   The condition runs exactly once. Draw the operations visited at runtime beside the nodes visited by name resolution. The two walks intentionally differ.\
   **Read** — [LLVM · if expressions and conditional execution][@llvm-branch]

2. **Guest arithmetic** <!-- use math | integers checked -->

   Choose an unsigned intermediate wide enough for 65535 squared. C can promote two 16-bit values to signed int before multiplication. Control the intermediate type before the operation.\
   **Read** — [Beej · integer types and conversions][@beej]

<details><summary>Review questions</summary>
<details><summary>Why can a skipped division succeed while a skipped unknown name fails?</summary>Name resolution checks the whole tree first. Division happens only when its node executes.</details>
<details><summary>What should 65535 times 65535 produce?</summary>One. Each operand is congruent to minus one modulo 65536.</details>
</details>

**Scope** — Keep arithmetic unsigned. Bound tree-walk depth even for long flat chains that become deeply nested trees.

<!-- Generated source links · npm run knowledge:sync -->

[@llvm-branch]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl05.html
[@beej]: https://beej.us/guide/bgc/html/split/
