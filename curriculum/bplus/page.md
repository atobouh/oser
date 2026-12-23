# Encode and validate a leaf page

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Pack sorted pairs using the [page format](README.md#page-format). Decode into a separate structure. Validate length, kind, count, strictly increasing keys and the next-leaf ID before returning records. Accept an end marker even when the last data key is 65535.

## Expected behavior

A root leaf containing `(1,20)` and `(257,7)` begins `01 02 ff ff 01 00 14 00 01 01 07 00` and has eight zero bytes left. Count 5 must fail.

## Concepts to learn

1. **Page budget** <!-- use space | db-page layout -->

   Subtract the header before dividing by record width. Test the last legal slot and the first impossible one. A compiler’s struct padding must not determine the byte layout.\
   **Read** — [Berkeley CS 186 · fixed-length records and pages][@db-files]

2. **Parsing a page** <!-- use wire | endian validation -->

   Read each field at its defined offset and test the next link against the supplied page count. Keep the sentinel local to the link field.\
   **Read** — [SQLite · §1.6, page headers][@sqlite-fileformat]

<details><summary>Review questions</summary>
<details><summary>Can 65535 be a key?</summary>Yes. Only page links reserve that value.</details>
<details><summary>Can two equal keys be stored side by side?</summary>This index requires a unique key. Reject the duplicate even if both values are identical.</details>
</details>

**Scope** — Check one page at a time. Cross-page ordering and child ownership belong to the full-image check.

<!-- Generated source links · npm run knowledge:sync -->

[@db-files]: https://cs186berkeley.net/notes/note3/
[@sqlite-fileformat]: https://www.sqlite.org/fileformat.html
