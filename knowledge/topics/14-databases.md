# Database internals

## Database pages and fanout

**Key** db-page · **Needs** layout, checked

A page groups records into a fixed-size unit. Its header, keys, values and child references all compete for bytes. Fanout is how many children an internal page can address.

**Try it** — Reserve four bytes of a 20-byte page for the header and four per remaining entry. If the header already names one child, how many child pointers can the full page hold?

**Start with** — [Berkeley CS 186 · files, records and pages][@db-files]

## B+ trees and separator keys

**Key** bplus · **Needs** index, db-page · **Part of** index

A B+ tree keeps records in leaves at a common depth. Internal pages route searches using separators. If a separator is the minimum of its right subtree, an equal key must follow the right pointer.

**Try it** — Place 2 and 4 in the left leaf and 6 and 8 in the right. Probe 5 and 6. Which two searches take different paths at the same separator?

**Start with** — [Berkeley CS 186 · B+ tree properties][@db-tree]

## Bulk loading an index

**Key** bulk-load · **Needs** bplus · **Part of** bplus

A bulk builder can group sorted records into leaves and use their boundaries to build the level above. Group sizes matter because the last page may otherwise have too few entries.

**Try it** — Spread nine entries across three pages of capacity four with at least two per page. Compare the last page with the result of filling each page greedily.

**Start with** — [Berkeley CS 186 · bulk loading][@db-tree]

## Index range scans

**Key** ranges · **Needs** bplus, binary-search · **Part of** bplus

A range scan seeks the first qualifying key and advances in sorted order until the bound is reached. Linked leaves carry the scan across pages without another descent from the root.

**Try it** — Trace a half-open interval starting before the last key of one leaf and ending exactly on a key in the next. Which keys and pages are visited?

**Start with** — [SQLite · searching and sorting using an index][@sqlite-planner]

## Rows, keys and multiplicity

**Key** rows · **Needs** arrays

A relation has named attributes. A key identifies a row. When a query keeps only some columns, distinct input rows may yield identical output values. SQL normally keeps these copies unless asked to remove them.

**Try it** — Give two orders different IDs but the same customer. Project only the customer column. Compare counting rows with counting distinct customers.

**Start with** — [SQLite · SELECT result rows and DISTINCT][@sqlite-select]

## Iterator execution

**Key** iterator · **Needs** rows, state

An operator can expose one row at a time, keeping the position needed for the next request. A parent pulls from its children until it can return a row, an error or end of input.

**Try it** — Filter a stream whose only match is its third row. How many input rows must the first request inspect? What does the next request do?

**Start with** — [Berkeley CS 186 · iterator interface][@db-plans]

## Joins and matching pairs

**Key** join · **Needs** rows · **Part of** rows

An inner join emits one row for each matching pair across two inputs. A hash table can narrow the candidates for equality, but a matching bucket still needs a key comparison and may contain several matching rows.

**Try it** — Join two rows with the same key to three rows with that key. Enumerate all six pairs. What could a table storing only one row per key lose?

**Start with** — [Berkeley CS 186 · inner joins][@db-joins]

## Grouping and aggregation

**Key** grouping · **Needs** rows, hash · **Part of** rows

An aggregate maintains state across rows. A grouped count needs one counter per distinct grouping key and a rule for deciding when a result is complete.

**Try it** — Group the values 4, 7, 4 by value and record counts. Repeat with empty input and compare the number of groups with a single ungrouped count.

**Start with** — [Berkeley CS 186 · GROUP BY and aggregates][@db-rows]

## Physical query plans

**Key** plans · **Needs** iterator, join, cost · **Part of** iterator

The same requested result can be computed by different scans and joins. Estimated row counts inform plan selection. Actual rows, comparisons and page visits tell you when an estimate misleads.

**Try it** — Compare probing an index once for each left row with scanning the right side once to build a lookup table. Change the left input from two rows to two thousand.

**Start with** — [PostgreSQL · reading EXPLAIN output][@pg-explain]

## Conflict serializability

**Key** serial · **Needs** graph, order

Operations from different transactions conflict when they touch the same item and at least one writes. An edge records which transaction acted first. An acyclic graph gives a serial order preserving all those conflicts.

**Try it** — Let A read x, B write x, B read y and A write y. Label each edge by its key. Can one serial order satisfy both?

**Start with** — [Berkeley CS 186 · conflict dependency graph][@db-conflicts]

## Two-phase locking

**Key** two-phase · **Needs** serial, mutex · **Part of** serial

A transaction first acquires locks and then releases them without acquiring more. Holding every shared and exclusive lock until commit or rollback gives a particularly simple, stronger rule. Conflicting operations then wait.

**Try it** — Give two readers shared access to one item. Have a third transaction request exclusive access. At what point can it proceed?

**Start with** — [Berkeley CS 186 · two-phase locking][@db-locks]

## Waits-for graphs

**Key** wait-graph · **Needs** two-phase, deadlock · **Part of** two-phase

A directed edge from a waiting transaction to a blocker describes a current dependency. A cycle of incompatible lock requests can leave every participant unable to proceed. Rebuild the edges when a lock changes hands.

**Try it** — Let A hold x and ask for y while B holds y and asks for x. Remove B and its locks, then redraw the graph.

**Start with** — [Berkeley CS 186 · deadlock detection][@db-locks]

## Rollback with before-images

**Key** undo · **Needs** two-phase, state · **Part of** two-phase

Keeping the original value before the first write to each item can undo a transaction in a simple in-memory system. Retaining locks during restoration hides partial rollback from other transactions.

**Try it** — Start at 8. A transaction writes 6 then 3 to one key. What must remain in the undo record to restore 8?

**Start with** — [PostgreSQL · transactions and rollback][@pg-transactions]

<!-- Generated source links · npm run knowledge:sync -->

[@db-files]: https://cs186berkeley.net/notes/note3/
[@db-tree]: https://cs186berkeley.net/notes/note4/
[@sqlite-planner]: https://www.sqlite.org/queryplanner.html
[@sqlite-select]: https://www.sqlite.org/lang_select.html
[@db-plans]: https://cs186berkeley.net/notes/note10/
[@db-joins]: https://cs186berkeley.net/notes/note2/
[@db-rows]: https://cs186berkeley.net/notes/note1/
[@pg-explain]: https://www.postgresql.org/docs/current/using-explain.html
[@db-conflicts]: https://cs186berkeley.net/notes/note11/
[@db-locks]: https://cs186berkeley.net/notes/note12/
[@pg-transactions]: https://www.postgresql.org/docs/current/tutorial-transactions.html
