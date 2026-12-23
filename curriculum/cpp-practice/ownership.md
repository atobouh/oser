# Build an undoable text buffer

**Platform** — C++ · In-browser practice

## Description

Give a class ownership of a string and a history of earlier values. Append text, undo the last edit and return false when the history is empty. Copy the buffer and prove the copies can diverge.

## Example

```text
append red · append fox · undo → red
```

## Concepts to learn

1. **Value semantics** <!-- use value-semantics | raii cpp -->

   Use standard containers so their destructors release storage automatically.

   **Read** — [C++ Core Guidelines · Resource ownership][@cpp]

2. **Independent copies** <!-- use independent-copies | lifetime cpp -->

   Edit a copy and confirm that undo in the original still works. Explain what gets copied.

   **Read** — [C++ Core Guidelines · C.20][@cpp]

<details><summary>Review questions</summary>
<details><summary>Which state should an undo in the copy modify?</summary>Only the copy and its own history. An observed change in the original reveals unintended sharing.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [C++ learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@cpp]: https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines
