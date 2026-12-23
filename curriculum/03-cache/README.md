# Least recently used (LRU) cache in C

**Path** — Foundation\
**Builds on** — [Byte buffers](../02-text/README.md)

Build a small store that remembers only a fixed number of key-value pairs. When it fills up, remove the entry that went unused the longest. This is least recently used (LRU) eviction.

**Before you start** — Sketch the same two keys in a lookup table and a recency list. On every operation check that each live key appears once in both structures. Revisit [buffer ownership](../02-text/02c.md) for key storage.

**First pass** — Show that every eviction preserves both indexes and that capacity stays bounded.

1. [Reorder a playlist with an intrusive linked list](03a.md)
1. [Count word frequencies with a hash table](03b.md)
1. [Allocate and reuse record slots with a bitmap](03c.md)
1. [Index cache entries with linear probing](03d.md)

**[Final project · Combine a hash table and a recency list for LRU eviction](03-final.md)**

**Read and investigate** — Trace a deletion through [Linux list helpers][@github-list-h]. Use a watchpoint on a recycled slot to identify its last writer. Explain why eviction must update both indexes.

<!-- Generated source links · npm run knowledge:sync -->

[@github-list-h]: https://github.com/torvalds/linux/blob/master/include/linux/list.h
