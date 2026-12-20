# 12 · Multi-client TCP echo server with message framing

**Path** — Foundation

**Environment** — Linux · C17

**Builds on** — [02](../02-text/README.md) · [07](../07-broker/README.md)

Move from the local sockets in 07c to a TCP connection on the same computer. Build a server that listens for connections and a client that initiates one. First send a greeting, then handle multiple clients without letting a slow one block the others.

**First pass** — Reuse the buffer from 02 and the queue limits from 07. Practice backpressure by pausing reads when replies pile up. Save partial transfer tests for future servers.

- [12a · Connect a TCP client and server over loopback](12a.md)
- [12b · Implement a single-client TCP echo server](12b.md)
- [12c · Encode length-prefixed messages in network byte order](12c.md)
- [12d · Decode partial and consecutive length-prefixed frames](12d.md)
- [12e · Upload a file over TCP and receive a reply after half-close](12e.md)
- [12f · Implement a nonblocking TCP relay with `poll` and backpressure](12f.md)
- **[12 final · Multiplex framed TCP echo clients with `poll`](12-final.md)**

**Read and investigate** — Follow a partial read in [Redis · networking.c](https://github.com/redis/redis/blob/unstable/src/networking.c). Split a header at every byte boundary. Compare the resulting message sequence with one complete write and save the smallest failing split.
