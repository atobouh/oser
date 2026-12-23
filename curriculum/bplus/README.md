# A page-based B+ tree index

**Path** — Database Systems

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [Binary records](../08-records/README.md) · [LRU cache](../03-cache/README.md)

Find one customer or a range of customers without scanning the entire file. Build an immutable index from sorted, unique pairs of unsigned 16-bit keys and values. Reopen the image using only its root page ID and its bytes. Use it later to [join two tables](../query/compare.md).

## Page format

Pages are 20 bytes so you can draw a whole tree on paper. Number them from zero in write order. Reserve 65535 as the end marker. Within each page, byte 0 is the kind, byte 1 counts entries and bytes 2–3 hold one link. Four 4-byte entry slots follow. Store every two-byte field little-endian and zero unused slots.

| Kind | Link | Entry | Valid occupancy outside the root |
| --- | --- | --- | --- |
| 1, leaf | Next leaf or end | Key and value | 2 to 4 records |
| 2, internal | First child | Separator and right child ID | 3 to 5 children |

A separator is the smallest key in its right subtree. All leaves have the same depth. A root leaf can hold zero to four records. An internal root has two to five children. The root ID travels separately from the page array.

## Project steps

**Before you start** — Sketch a sorted array of nine keys. Group them into three leaves. Circle the two keys you could copy into the root to select the correct leaf.

**First pass** — Use a byte vector as a disk. Make read_page the only way for a lookup to fetch data. Count logical fetches, including repeated visits. A real file can come later.

1. [Encode and validate a leaf page](page.md)
1. [Route point lookups through separators](seek.md)
1. [Bulk-load sorted keys into balanced levels](build.md)
1. [Scan across linked leaves](range.md)

**[Final project · Reopen and audit a searchable index image](check.md)**

**Read and investigate** — Find the rightmost pointer and cell offsets in [SQLite’s B-tree page layout, §1.6][@sqlite-fileformat]. Compare those choices with this fixed-width format. The formats are incompatible.

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-fileformat]: https://www.sqlite.org/fileformat.html
