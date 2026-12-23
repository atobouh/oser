# Parse nested expressions into a syntax tree

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Start with numbers, names and parentheses. Add the two operator levels, then let and ifz from the [grammar](README.md#language-rules). Print the tree in prefix order. Require end of input after the root and preserve the offsets of operators and names.

## Expected behavior

`8-3-1*2` prints `(- (- 8 3) (* 1 2))`. `8-(3-1)*2` prints `(- 8 (* (- 3 1) 2))`. Reject `1 2` at byte 2 and `(1` at byte 2.

## Concepts to learn

1. **Tree shape** <!-- use shape | syntax tree -->

   A binary node holds the operator and two children. Give a conditional three children. Use the node kind to decide which fields a tree walk may read.\
   **Read** — [Cornell · abstract syntax][@cornell-parse]

2. **Operator levels** <!-- use binding | precedence stack -->

   One parser function per grammar level can request a tighter operand before combining another operator at its own level. Track recursion separately from the number of tokens.\
   **Read** — [LLVM · parsing primary and binary expressions][@llvm-parse]

<details><summary>Review questions</summary>
<details><summary>Which operation is the root of 2+3*4?</summary>Addition. The product is its right child.</details>
<details><summary>Why can a parser that returns a valid root still be wrong?</summary>A valid prefix can leave unexpected tokens unconsumed.</details>
</details>

**Scope** — Use a consistent format of your own for let and ifz. Stop before computing any results.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-parse]: https://cs3110.github.io/textbook/chapters/interp/parsing.html
[@llvm-parse]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html
