# Rank a set of scores

**Platform** — C++ · In-browser practice

## Description

Store names and integer scores in a vector of records. Sort by descending score, breaking ties by ascending name. Print at most the top three records.

## Example

```text
Cleo 5, Ben 8, Ana 8 → Ana 8, Ben 8, Cleo 5
```

## Concepts to learn

1. **Algorithms** <!-- use algorithms | sort cpp -->

   Use std::sort with a comparison function taking const references.

   **Read** — [C++ · sort][@cpp-sort]

2. **Ordering** <!-- use ordering | sort -->

   Check fewer than three records and two identical records. Comparing a record with itself must return false.

   **Read** — [C++ · Comparison requirements][@cpp-sort]

<details><summary>Review questions</summary>
<details><summary>Can a comparison return true for equal keys in both directions?</summary>No. A strict ordering must report false when comparing an element against itself.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [C++ learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@cpp-sort]: https://en.cppreference.com/w/cpp/algorithm/sort.html
