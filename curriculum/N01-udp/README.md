# N01 · Reliable file transfer over UDP

**Path** — Networking

**Builds on** — [12](../12-tcp/README.md)

The User Datagram Protocol (UDP) sends individual messages called datagrams. They can go missing, arrive twice or arrive out of order. Build a file sender and receiver that recover from those events in a private test setup.

**First pass** — Stop at bounded reliable transfer over loopback. Leave full congestion control to an established stack.

- [N01a · Implement a UDP datagram echo service](N01a.md)
- [N01b · Encode DNS address queries and parse UDP replies](N01b.md)
- [N01c · Simulate UDP loss, delay and reordering with a relay](N01c.md)
- [N01d · Implement stop-and-wait retransmission with acknowledgements](N01d.md)
- [N01e · Simulate a sliding window with selective retransmission](N01e.md)
- **[N01 final · Transfer files over UDP with a sliding window and retransmissions](N01-final.md)**

**Read and investigate** — Use a local capture to distinguish a repeated packet from repeated delivery to the application. Follow a duplicate acknowledgment through your sender and check that it cannot reopen a completed transfer.
