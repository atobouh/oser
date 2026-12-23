# Find the longest word

**Platform** — Rust · In-browser practice

## Description

Write a function that takes a borrowed string and returns the first longest word as an Option<&amp;str>. Split on whitespace. Return None if there are no words. Print the result in main without copying the word.

## Example

```text
red gold blue → gold
```

## Concepts to learn

1. **Borrowed slices** <!-- use borrowed-slices | borrowing views -->

   Why is the returned word valid as long as its input is alive?

   **Read** — [Rust Book · Slices][@rust-slices]

2. **Option** <!-- use option | variants text -->

   Test an empty string, ties and repeated spaces. Count Unicode characters, not bytes.

   **Read** — [Rust · Option][@rust-option]

<details><summary>Review questions</summary>
<details><summary>Why must the longest word borrow from the input rather than from a temporary local string?</summary>The temporary would be destroyed on return. A slice into the original input can remain valid for its borrow.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [Rust learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@rust-slices]: https://doc.rust-lang.org/book/ch04-03-slices.html
[@rust-option]: https://doc.rust-lang.org/std/option/
