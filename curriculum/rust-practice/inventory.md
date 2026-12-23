# Count items in an inventory

**Platform** — Rust · In-browser practice

## Description

Use a HashMap to count whitespace-separated item names. Borrow each name from the input. Print names in alphabetical order, one per line, with their counts.

## Example

```text
pear apple pear → apple 1
                  pear 2
```

## Concepts to learn

1. **Map entries** <!-- use map-entries | hash borrowing -->

   Use entry to update a count without looking up the same key twice.

   **Read** — [Rust Book · Hash maps][@rust-map]

2. **Deterministic output** <!-- use deterministic-output | sort -->

   Collect the keys and sort them. Verify that changing the order of the items leaves the result unchanged.

   **Read** — [Rust Book · Map iteration][@rust-map]

<details><summary>Review questions</summary>
<details><summary>Why sort the keys before printing the inventory?</summary>Map iteration has no promised alphabetical order. Sorting provides a repeatable output contract.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [Rust learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@rust-map]: https://doc.rust-lang.org/book/ch08-03-hash-maps.html
