# Split a record into string views

**Platform** — C++ · In-browser practice

## Description

Write a function that splits a std::string_view on commas and returns a vector of views. Preserve empty fields, including an empty final field. Keep the original string alive while printing the views.

## Example

```text
a,,b, → [a] [] [b] []
```

## Concepts to learn

1. **Views and lifetimes** <!-- use views-and-lifetimes | views cpp -->

   Explain why a view into a local string returned by a function can dangle.

   **Read** — [C++ · string_view][@en-basic-string-view]

2. **Boundary cases** <!-- use boundary-cases | scan testing -->

   Test an empty record and a record with no delimiter. Avoid copying the field contents.

   **Read** — [C++ · Range bounds][@en-basic-string-view]

<details><summary>Review questions</summary>
<details><summary>When can a field view become invalid even if the original string still exists?</summary>A change to the owner can relocate the underlying storage and invalidate previously returned views.</details>
</details>

**Scope** — Use the standard library. Test the boundaries above. See the [C++ learning resources](README.md).

<!-- Generated source links · npm run knowledge:sync -->

[@en-basic-string-view]: https://en.cppreference.com/w/cpp/string/basic_string_view.html
