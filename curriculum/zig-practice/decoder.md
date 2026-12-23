# Decode a length-prefixed message

**Platform** — Zig · In-browser practice

## Description

Treat the first byte as the payload length and return exactly that slice. Use an error union to distinguish a missing length from a truncated payload. Ignore trailing bytes.

## Example

```text
[3, 99, 97, 116, 0] → cat
[2, 97] → Truncated
```

## Concepts to learn

1. **Error unions** <!-- use error-unions | slices fail -->

   Use try for a valid message and catch to print the name of a failing case.

   **Read** — [Zig reference · Errors][@zig#Errors]

2. **Byte counts** <!-- use byte-counts | framing validation -->

   Accept a zero-length payload. Check the remaining length before slicing.

   **Read** — [Zig reference · Slices][@zig#Slices]

<details><summary>Review questions</summary>
<details><summary>How does an empty input differ from a single zero byte?</summary>The empty input lacks its length. A single zero byte describes a valid empty payload.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [Zig learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@zig#Errors]: https://ziglang.org/documentation/master/#Errors
[@zig#Slices]: https://ziglang.org/documentation/master/#Slices
