# Multi-client TCP echo server with message framing

**Path** — Foundation

**Environment** — Linux · C17

**Builds on** — [Byte buffers](../02-text/README.md) · [Message broker](../07-broker/README.md)

Move from [local Unix sockets](../07-broker/07c.md) to a TCP connection on the same computer. Build a server that listens for connections and a client that initiates one. First send a greeting, then handle multiple clients without letting a slow one block the others.

**Before you start** — Review [short transfers](../01-unix-tools/01g.md) and [bounded delivery](../07-broker/07-final.md). Trace five bytes through two successful sends separated by a pause. Keep the unsent offset attached to that connection.

**First pass** — Reuse the buffer from [the byte buffer project](../02-text/README.md) and the queue limits from [the message broker](../07-broker/README.md). Practice backpressure by pausing reads when replies pile up. Save partial transfer tests for future servers.

1. [Connect a TCP client and server over loopback](12a.md)
1. [Implement a single-client TCP echo server](12b.md)
1. [Encode length-prefixed messages in network byte order](12c.md)
1. [Decode partial and consecutive length-prefixed frames](12d.md)
1. [Upload a file over TCP and receive a reply after half-close](12e.md)
1. [Implement a nonblocking TCP relay with `poll` and backpressure](12f.md)

**[Final project · Multiplex framed TCP echo clients with `poll`](12-final.md)**

**Read and investigate** — Follow a partial read in [Redis · networking.c][@github-networking-c]. Split a header at every byte boundary. Compare the resulting message sequence with one complete write and save the smallest failing split.

<!-- Generated source links · npm run knowledge:sync -->

[@github-networking-c]: https://github.com/redis/redis/blob/unstable/src/networking.c
