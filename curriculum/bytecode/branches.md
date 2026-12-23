# Patch forward jumps for conditionals

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Compile ifz by emitting the test, JZ to the zero arm, the nonzero arm, JMP past the zero arm and finally the zero arm. Fill the target fields when their destinations become known. Draw each possible successor.

## Expected behavior

`ifz(0,7,9/0)` becomes `0 PUSH 0, 1 JZ 6, 2 PUSH 9, 3 PUSH 0, 4 DIV, 5 JMP 7, 6 PUSH 7, 7 RET`. Only 0, 1, 6 and 7 execute.

## Concepts to learn

1. **Branch destinations** <!-- use patch | flow-graph graph -->

   Save the instruction index of each unfinished jump. Once the target is emitted, resolve that particular site. Nested conditionals need independent patch locations.\
   **Read** — [Nand2Tetris · program control][@nand-flow]

2. **Common continuation** <!-- use join | flow-graph eval -->

   Both arms replace the popped test with one result. Link both to the same next operation even when the arm lengths differ.\
   **Read** — [LLVM · control flow and merge blocks][@llvm-branch]

<details><summary>Review questions</summary>
<details><summary>Why does the nonzero arm need a jump?</summary>Otherwise it would fall through and run the other arm too.</details>
<details><summary>Should a division in the skipped arm be evaluated during emission?</summary>No. Executing it would introduce an error the language never reaches.</details>
</details>

**Scope** — Support nested expressions and forward branches only. Keep jumps in instruction units.

<!-- Generated source links · npm run knowledge:sync -->

[@nand-flow]: https://www.nand2tetris.org/project08
[@llvm-branch]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl05.html
