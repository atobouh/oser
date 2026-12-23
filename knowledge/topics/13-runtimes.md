# Languages and runtimes

## Tokens and source spans

**Key** tokens · **Needs** scan, text

A scanner turns a sequence of characters into tokens such as names and numbers. A half-open span records where each spelling came from. Classifying a keyword after reading the whole name keeps a longer name intact.

**Try it** — Scan the words in and input. Mark the first byte past each word. Where should an error after the last word point?

**Start with** — [LLVM · Kaleidoscope lexer][@llvm-lex]

## Grammars and syntax trees

**Key** syntax · **Needs** tokens, tree

A grammar describes legal combinations of tokens. A syntax tree keeps the structure needed later. Grouping can survive in its shape even when there is no separate node for a parenthesis.

**Try it** — Draw trees for the sum of two values multiplied by three and for a sum whose second term is tripled. Identify the operation at the root.

**Start with** — [Cornell · parsing and abstract syntax][@cornell-parse]

## Precedence and associativity

**Key** precedence · **Needs** syntax · **Part of** syntax

Precedence decides which operators bind more tightly. Associativity groups operators at the same level. The order in which an implementation evaluates siblings is a separate language rule.

**Try it** — Parenthesize eight minus three minus one both ways. Find the version that evaluates to four.

**Start with** — [LLVM · binary expression parsing][@llvm-parse]

## Lexical scope and environments

**Key** scope · **Needs** syntax, stack

A binding associates a name with a value. A use in a nested expression refers to the nearest enclosing definition visible at that position. A stack of bindings can model this for expressions without escaping functions.

**Try it** — Bind x to 4. Inside that body, bind x to the previous x plus one. Trace what x names inside the new body and after it ends.

**Start with** — [Cornell · environments and lexical scope][@cornell-env]

## Evaluation and selected branches

**Key** eval · **Needs** syntax, control

An evaluator turns a syntax tree into a value or an error according to language rules. A conditional evaluates its test and selects one arm. Checking the syntax of both arms need not execute them.

**Try it** — Put division by zero in one arm. Change just the condition and predict which run should fail.

**Start with** — [LLVM · conditional semantics][@llvm-branch]

## Bytecode and stack effects

**Key** bytecode · **Needs** stack, state

A compiler can represent an expression as a sequence of small operations for a virtual machine. Each operation requires some input values and leaves some number of outputs. Operand order matters even when the height change is identical.

**Try it** — Push 8, push 3 and subtract. Mark which value comes off first, which is the left operand and what remains.

**Start with** — [Nand2Tetris · stack arithmetic][@nand-stack]

## Control flow and join points

**Key** flow-graph · **Needs** graph, bytecode · **Part of** bytecode

A control-flow graph connects an instruction to each possible successor. At a join, later instructions must be meaningful on every incoming path. Branch-specific values may differ even when their storage positions agree.

**Try it** — Sketch two branches that each push one result before a common return. Remove one push and trace both incoming stack heights.

**Start with** — [LLVM · conditional branches and merging][@llvm-branch]

## Bytecode verification

**Key** verification · **Needs** flow-graph · **Part of** bytecode

A verifier can propagate abstract states, such as operand depth, through the program before execution. It rejects instructions whose requirements cannot be guaranteed on each reachable path. A structural check can still permit runtime arithmetic errors.

**Try it** — Check two pushes followed by division. Replace the divisor with zero. Which checks give exactly the same answer?

**Start with** — [JVM specification · §4.10, verification][@jvm-verify]

## Roots and reachability

**Key** roots · **Needs** graph, lifetime

Roots are references a running program can use directly. Following references from them discovers objects that might be used later. A cycle with no path from a root can be reclaimed even if every member has an incoming edge.

**Try it** — Draw a pair of objects pointing to one another. Add a root to the first and an edge from the second to a third object. Remove the root and recompute the reachable set.

**Start with** — [Cornell · reachability and garbage collection][@cornell-gc]

## Mark and sweep

**Key** sweep · **Needs** roots, bitmap · **Part of** roots

A nonmoving collector marks reachable objects and scans the heap to return the others to free storage. Recording discovery before following children keeps cycles from growing the worklist indefinitely.

**Try it** — Mark a diamond with a shared child. Count successful first visits. Drop one branch, collect again and check whether the child survives.

**Start with** — [Cornell · mark and sweep][@cornell-gc]

## Collection points and temporary roots

**Key** safepoint · **Needs** roots, allocation · **Part of** roots

At a collection point the runtime needs an accurate inventory of live references. A value held only in an unreported temporary can disappear during an allocation that triggers collection.

**Try it** — Build a pair from two newly allocated children. Allow a collection just before each allocation. At which allocations must the first child already be a root?

**Start with** — [LLVM · identifying roots on the stack][@llvm-gc]

<!-- Generated source links · npm run knowledge:sync -->

[@llvm-lex]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html
[@cornell-parse]: https://cs3110.github.io/textbook/chapters/interp/parsing.html
[@llvm-parse]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html
[@cornell-env]: https://cs3110.github.io/textbook/chapters/interp/environment.html
[@llvm-branch]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl05.html
[@nand-stack]: https://www.nand2tetris.org/project07
[@jvm-verify]: https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html
[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
[@llvm-gc]: https://llvm.org/docs/GarbageCollection.html
