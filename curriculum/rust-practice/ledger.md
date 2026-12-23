# Validate a tiny ledger

**Platform** — Rust · In-browser practice

## Description

Parse a multiline string of signed integers and return the total as a Result. Skip blank lines. Stop at the first invalid amount and report its one-based line number. Handle overflow explicitly.

## Example

```text
12\n-5\n3 → 10
12\noops → error on line 2
```

## Concepts to learn

1. **Result** <!-- use result | variants fail -->

   Keep parsing separate from printing so you can test errors directly.

   **Read** — [Rust Book · Result][@rust-result]

2. **Checked arithmetic** <!-- use checked-arithmetic | checked -->

   Try two amounts whose sum exceeds i32::MAX. Make that failure distinct from a malformed number.

   **Read** — [Rust · i32 checked addition][@rust-int#method.checked_add]

<details><summary>Review questions</summary>
<details><summary>Can every amount fit in an i32 while their sum overflows?</summary>Yes. Parsing checks each value separately. Checked addition detects a total outside the range.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [Rust learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@rust-result]: https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html
[@rust-int#method.checked_add]: https://doc.rust-lang.org/std/primitive.i32.html#method.checked_add
