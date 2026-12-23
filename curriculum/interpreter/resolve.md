# Resolve each name to its enclosing binding

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Walk a parsed tree with a stack of names. Resolve an initializer before pushing the new name. Annotate every use with a distance from the top where zero means nearest. Pop on leaving the body. Check all arms and diagnose the first unbound name.

## Expected behavior

In `let x=2 in let y=x in x+y`, the initializer of y sees x at depth 0. In the sum x has depth 1 and y has depth 0. `ifz(0,4,z)` reports unbound z at byte 8.

## Concepts to learn

1. **Visibility at the use site** <!-- use visibility | scope stack -->

   Bind a name only where the grammar grants it scope. A repeated name can hide an outer definition without destroying it.\
   **Read** — [Cornell · evaluating let expressions with environments][@cornell-env]

2. **Static name errors** <!-- use static | scope syntax -->

   Follow the syntax of both arms even if the test is a literal. Compare walking bindings with replacing an expression by its value on paper.\
   **Read** — [Cornell · substitution and binding][@cornell-subst]

<details><summary>Review questions</summary>
<details><summary>Can let x=x in x stand alone?</summary>No. Its initializer needs an outer binding for x.</details>
<details><summary>What changes after a nested binding ends?</summary>Its slot disappears. A use outside it resolves against the earlier stack.</details>
</details>

**Scope** — Use a linear search of the binding stack. No global variables, functions or reassignment.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-env]: https://cs3110.github.io/textbook/chapters/interp/environment.html
[@cornell-subst]: https://cs3110.github.io/textbook/chapters/interp/substitution.html
