# Build a bounded byte queue

**Platform** — Zig · In-browser practice

## Description

Create a struct with an eight-byte array, a head index and a count. Implement push and pop. Signal Full on overflow and return null on an empty pop. Reuse the slots at the front after wrapping around.

## Example

```text
push A, B · pop · push C · pop twice → A B C
```

## Concepts to learn

1. **Struct methods** <!-- use struct-methods | queue pointers -->

   Pass a mutable pointer to the queue so methods update the same storage.

   **Read** — [Zig reference · Structs][@zig#struct]

2. **Wraparound** <!-- use wraparound | bounded state -->

   Fill eight slots, remove five bytes and add five more. Verify the complete output sequence.

   **Read** — [Open Data Structures · Array queues][@arraylist]

<details><summary>Review questions</summary>
<details><summary>Head and tail both name slot zero. Is the queue empty?</summary>It could also be full. The count distinguishes the two states without sacrificing a slot.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [Zig learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@zig#struct]: https://ziglang.org/documentation/master/#struct
[@arraylist]: https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html
