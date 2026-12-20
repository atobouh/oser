# 03 · Least recently used (LRU) cache in C

**Path** — Foundation\
**Builds on** — [02](../02-text/README.md)

Build a small store that remembers only a fixed number of key-value pairs. When it fills up, remove the entry that went unused the longest. This is least recently used (LRU) eviction.

**First pass** — Show that every eviction preserves both indexes and that capacity stays bounded.

- [03a · Reorder a playlist with an intrusive linked list](03a.md)
- [03b · Count word frequencies with a hash table](03b.md)
- [03c · Allocate and reuse record slots with a bitmap](03c.md)
- [03d · Index cache entries with linear probing](03d.md)
- **[03 final · Combine a hash table and a recency list for LRU eviction](03-final.md)**

**Read and investigate** — Trace a deletion through [Linux list helpers](https://github.com/torvalds/linux/blob/master/include/linux/list.h). Use a watchpoint on a recycled slot to identify its last writer. Explain why eviction must update both indexes.
