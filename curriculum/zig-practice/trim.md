# Trim a byte slice

**Platform** — Zig · In-browser practice

## Description

Write trim(input: []const u8) []const u8. Remove spaces and tabs from the ends by returning a subslice of the same buffer. Keep spaces between words.

## Example

```text
“  red blue  ” → “red blue”
```

## Concepts to learn

1. **Slices** <!-- use slices | slices views -->

   Track the start and end indices without allocating or modifying input bytes.

   **Read** — [Zig reference · Slices][@zig#Slices]

2. **Bounds** <!-- use bounds | bounds -->

   Exercise zero bytes, all whitespace and a single letter. Guard subtraction on unsigned indices.

   **Read** — [Zig reference · Arrays][@zig#Arrays]

<details><summary>Review questions</summary>
<details><summary>Why check for an empty range before subtracting one from its end?</summary>The index is unsigned and can underflow at zero. An empty slice requires no last-byte access.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [Zig learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@zig#Slices]: https://ziglang.org/documentation/master/#Slices
[@zig#Arrays]: https://ziglang.org/documentation/master/#Arrays
