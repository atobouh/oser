# Run a line-oriented interpreter with diagnostics

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Connect the scanner, parser, resolver and evaluator. For each line print a value or the failing phase, byte offset and explanation. Continue on the next line with fresh bindings and storage. Save inputs, expected values and error offsets for [the compiler](../bytecode/compare.md).

## Expected behavior

`let x=4 in (let x=x+1 in x)*x` returns 20. The next line `x` fails resolution at 0. `2/(3-3)` fails evaluation at 1. A fourth line `6*7` returns 42.

## Concepts to learn

1. **Order of diagnostics** <!-- use phases | tokens syntax scope eval precedence -->

   Scan the entire input first. Stop after the first failing phase. Preserve the offset through all four phases. Include a grouping check such as `8-3-1*2` alongside failures so a precedence change cannot hide behind matching error cases.\
   **Read** — [Cornell · from source to evaluation][@cornell-parse]

2. **One input lifetime** <!-- use reset | lifetime testing -->

   Release token and node storage only after formatting the result. Exercise every exit path by alternating valid lines and short failures.\
   **Read** — [Clang · detecting lifetime errors locally][@asanc]

<details><summary>Review questions</summary>
<details><summary>Why keep a failing input after fixing the interpreter?</summary>The next implementation should agree about the failing phase and location as well as successful results.</details>
<details><summary>Where does an unclosed parenthesis fail?</summary>In parsing, when the expected closing token is missing.</details>
</details>

**Scope** — Accept one complete expression per line. Keep the grammar fixed and document your resource limits.

**Boundary check** — Run a previously good line immediately after a depth-limit error, a bad token and a failed initializer. Each replay must give exactly its original result.

## Workshop tests

Evaluate one expression. Print its decimal result. On failure print the phase (`scan`, `parse`, `resolve` or `evaluate`), a space and the byte offset. Exclude the line terminator from the offsets. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Grouping | `8-3-1*2` | `3` |
| Wrap | `65535*65535` | `1` |
| Shadow | `let x=4 in (let x=x+1 in x)*x` | `20` |
| Skip arm | `ifz(0,7,9/0)` | `7` |
| Static name | `ifz(0,4,z)` | `resolve 8` |
| Bad byte | `3+@` | `scan 2` |
| End token | `(1` | `parse 2` |
| Zero divisor | `2/(3-3)` | `evaluate 1` |

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-parse]: https://cs3110.github.io/textbook/chapters/interp/parsing.html
[@asanc]: https://clang.llvm.org/docs/AddressSanitizer.html
