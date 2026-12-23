# A relational query engine

**Path** — Database Systems

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [B+ tree index](../bplus/README.md) · [LRU cache](../03-cache/README.md)

Which customer segments placed orders recently? Answer one question with several execution plans. Compare the result rows first, then measure the work needed to produce them.

## Test tables

Use unsigned 16-bit fields. `orders(id, customer)` contains `(1,7) (2,7) (3,8) (4,9) (5,10) (6,7)`. `customers(id, segment)` contains `(7,2) (8,1) (9,2)`. Both ID columns are unique within their own tables. Customer 10 is deliberately missing.

```sql
SELECT c.segment, COUNT(*)
FROM orders AS o JOIN customers AS c ON o.customer = c.id
WHERE o.id >= 2
GROUP BY c.segment
ORDER BY c.segment
```

This query keeps orders 2 through 6, pairs them with matching customers and counts surviving orders per segment. Implement those steps directly. Use SQLite locally as an optional independent comparison.

## Project steps

**Before you start** — Write the order IDs belonging to segment 2 by hand. Explain where order 5 disappears. You can start with arrays and add the B+ tree only for the last comparison.

**First pass** — Use fixed row types. Make one call return a row, end or error. Feed each operator to the next and count the rows crossing each boundary.

1. [Pull rows through a scan and a filter](scan.md)
1. [Join rows with nested loops](nested.md)
1. [Build and probe a hash join](hash.md)
1. [Count matches by group and sort the result](group.md)

**[Final project · Explain three plans for the same query](compare.md)**

**Read and investigate** — Look at [SQLite EXPLAIN QUERY PLAN][@sqlite-eqp]. Identify a scan and a search. Decide what each would count in your program.

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-eqp]: https://www.sqlite.org/eqp.html
