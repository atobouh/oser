# An interpreter for a small expression language

**Path** — Languages and Runtimes

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [Byte buffers](../02-text/README.md) · [Unix shell](../04-shell/README.md)

Turn one line of text into a number or a diagnostic that points to the right byte. Keep the tree evaluator as a reference when you [compile the same language](../bytecode/README.md).

## Language rules

Ignore ASCII whitespace. A name starts with an ASCII letter and continues with letters or digits. Reserve the lowercase words `let`, `in` and `ifz`. A number is a decimal integer from 0 through 65535. Parse one complete expression using this grammar. Braces here mean zero or more repetitions.

```text
expr    = "let" name "=" expr "in" expr | sum
sum     = product { ("+" | "-") product }
product = primary { ("*" | "/") primary }
primary = number | name | "(" expr ")" | "ifz" "(" expr "," expr "," expr ")"
```

Operators within a level group to the left. Evaluate operands left to right. Wrap addition, subtraction and multiplication modulo 65536. Divide unsigned values, dropping any remainder. Division by zero is a runtime error. In `ifz(test, yes, no)`, evaluate only yes when the test is zero and only no otherwise.

A binding takes effect in its body after the initializer. The nearest enclosing binding wins. Check names in the whole tree before evaluating anything. Report zero-based byte offsets for errors.

## Project steps

**Before you start** — Split `12+3*4` into five tokens by hand. Explain why evaluating the first three tokens immediately can give the wrong answer. The optional [shell tree](../04-shell/04i.md) is useful background.

**First pass** — Test one short input at a time. Store the original line and cap its size and nesting depth. Use fixed node arrays if that makes ownership simpler. The grammar here defines the exercise. Read the linked examples in other languages for the mechanism, then check your implementation against these rules.

1. [Scan a line into tokens and byte ranges](scan.md)
1. [Parse nested expressions into a syntax tree](parse.md)
1. [Resolve each name to its enclosing binding](resolve.md)
1. [Evaluate a resolved tree with explicit arithmetic rules](evaluate.md)

**[Final project · Run a line-oriented interpreter with diagnostics](run.md)**

**Read and investigate** — Compare the [LLVM parser tutorial][@llvm-parse] with [Cornell’s environment model][@cornell-env]. One builds structure. The other explains what names mean.

<!-- Generated source links · npm run knowledge:sync -->

[@llvm-parse]: https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html
[@cornell-env]: https://cs3110.github.io/textbook/chapters/interp/environment.html
