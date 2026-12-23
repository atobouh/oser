# Allocate tagged pairs in a fixed heap

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Implement pair allocation, field access and a test-only release function. On slot reuse issue a new generation. Reject a reference when its slot is free, outside the heap or has a different generation. Verify the tag before any dereference.

## Expected behavior

Allocate `(7,nil)` in slot 0, retain its handle, release and reuse the slot for `(9,nil)`. The old handle fails. Integer zero still means the number zero.

## Concepts to learn

1. **Value tags** <!-- use tag | variants identity -->

   Separate the meaning of a payload from its bit pattern. An integer that happens to equal a slot number must never keep an object alive.\
   **Read** — [Cornell · distinguishing pointers in garbage collection][@cornell-gc]

2. **Repeated slot numbers** <!-- use reuse | pool lifetime -->

   Reusing storage changes which object lives there. Compare both parts of the reference before reading either child.\
   **Read** — [Beej · structures and object lifetime][@beej]

<details><summary>Review questions</summary>
<details><summary>Why can a valid slot index still be stale?</summary>It may name a different occupant after reuse.</details>
<details><summary>Can nil be represented by an ordinary integer zero here?</summary>Only if a separate tag still distinguishes those values.</details>
</details>

**Scope** — Use bounded test runs and fail explicitly before a generation counter wraps. Keep references as simulated values.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
[@beej]: https://beej.us/guide/bgc/html/split/
