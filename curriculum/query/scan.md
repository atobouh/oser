# Pull rows through a scan and a filter

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Read the [test tables](README.md#test-tables) into two arrays. Use the customer table later for the join. Build a scan that returns one row on each request. Add a filter for a minimum order ID and a projection that keeps only the customer column. Reset and replay both operators.

## Expected behavior

With threshold 2 the projected values in input order are `7 8 9 10 7`. The first successful request examines two orders. Threshold 7 returns no rows.

## Concepts to learn

1. **Rows and projection** <!-- use columns | rows -->

   A projection chooses columns. Two input rows can become indistinguishable after projection and both still contribute to later counts.\
   **Read** — [SQLite · SELECT result generation and DISTINCT][@sqlite-select]

2. **Pulling from a child** <!-- use pull | iterator rows -->

   Keep pulling until one row passes or the child ends. Preserve an error as a separate outcome. Once exhausted, repeated calls should return end until reset.\
   **Read** — [Berkeley CS 186 · iterator interface][@db-plans]

<details><summary>Review questions</summary>
<details><summary>Why does customer 7 occur twice?</summary>Orders 2 and 6 both pass. Projection preserves multiplicity.</details>
<details><summary>What would happen if a filtered-out row signaled end?</summary>The first order would stop the scan before any matching row.</details>
</details>

**Scope** — Use the project’s integer columns and a single comparison predicate. Keep parsing out of the scan.

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-select]: https://www.sqlite.org/lang_select.html
[@db-plans]: https://cs186berkeley.net/notes/note10/
