# Scan a line into tokens and byte ranges

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Recognize the [language tokens](README.md#language-rules) and the end of input. For each token print its kind and half-open byte range. Keep a checked decimal accumulator. On malformed input return the offset of the bad character or the start of an out-of-range literal.

## Expected behavior

`let x=12 in x` gives ranges `[0,3) [4,5) [5,6) [6,8) [9,11) [12,13)` followed by end at 13. `let2` is one name. `3+@` fails at byte 2.

## Concepts to learn

1. **Maximal names** <!-- use longest | tokens scan -->

   Consume the whole alphanumeric run before testing for a keyword. Draw states for the first letter, continuation characters and the first byte that belongs to something else.\
   **Read** — [Cornell · finite automata for scanning][@cornell-lex]

2. **Spans without copying** <!-- use where | tokens views checked -->

   Keep the original line alive while tokens point into it. Check the next decimal digit before updating a value near the limit.\
   **Read** — [LLVM · identifiers and numbers][@llvm-lex]

<details><summary>Review questions</summary>
<details><summary>Why keep an end token at the line length?</summary>A missing closing delimiter still needs a source position, even after the last character.</details>
<details><summary>Does a valid prefix make 65536 a valid literal?</summary>No. Check the complete digit sequence before emitting a token.</details>
</details>

**Scope** — Handle ASCII only and stop at the first error. A minus is always a separate token.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-lex]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/leximpl/
[@llvm-lex]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html
