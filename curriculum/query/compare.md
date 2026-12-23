# Explain three plans for the same query

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Run the complete query with nested loops, a hash join and a lookup per order in the [customer index](../bplus/check.md). Require unique customer IDs for the index plan. Print a plan tree with input rows, output rows and relevant operation counts at each node. Vary the filter and number of customers.

## Expected behavior

At threshold 2 all plans return `(1,1) (2,3)`. The nested join compares 15 pairs. The hash plan builds three rows and probes five times. A prebuilt single-leaf customer index makes five logical page requests.

## Concepts to learn

1. **Physical choices** <!-- use choice | plans bplus -->

   Predict costs with two qualifying orders, then thousands. Distinguish building a new index from reusing one. Vary selectivity while holding the customer data constant.\
   **Read** — [SQLite · query planning and index lookup][@sqlite-planner]

2. **Check rows before timing** <!-- use explain | plans measure testing grouping -->

   Verify joined pairs as well as grouped results. Swapping two orders between segments can preserve group counts while changing both matches. State whether setup, sorting and index construction are included in any timing.\
   **Read** — [PostgreSQL · comparing row estimates and actuals][@pg-explain]

<details><summary>Review questions</summary>
<details><summary>Why can a full scan win on a tiny input?</summary>The fixed cost of building or probing an auxiliary structure may exceed the cost of a few comparisons.</details>
<details><summary>Can five page requests be reported as five disk reads?</summary>No. A cache may supply the same page repeatedly.</details>
</details>

**Scope** — Build operator trees in code. Evaluate this query shape only. Record counts even if timing is too noisy to support a conclusion.

**Boundary check** — Test empty inputs, no matches and all orders matching one customer. Require every plan to agree and reject duplicate customer IDs before using the unique index.

## Workshop tests

Use the fixed test tables. Read the inclusive minimum order ID. Check agreement across the plans. For this summary only, print the counts for segments 1 and 2 separated by a space, using zero for absent groups. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| All orders | `1` | `1 4` |
| Original query | `2` | `1 3` |
| Remove two | `3` | `1 2` |
| One segment | `4` | `0 2` |
| Missing customer | `5` | `0 1` |
| Empty result | `7` | `0 0` |

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-planner]: https://www.sqlite.org/queryplanner.html
[@pg-explain]: https://www.postgresql.org/docs/current/using-explain.html
