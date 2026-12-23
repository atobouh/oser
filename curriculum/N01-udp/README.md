# Reliable file transfer over UDP

**Path** — Networking

**Builds on** — [TCP server](../12-tcp/README.md)

The User Datagram Protocol (UDP) sends individual messages called datagrams. They can go missing, arrive twice or arrive out of order. Build a file sender and receiver that recover from those events in a private test setup.

**Before you start** — Compare the byte-stream contract with one datagram at a time. Draw what the sender can infer after a timeout. Start with one outstanding chunk and a bounded number of retries.

**First pass** — Stop at bounded reliable transfer over loopback. Leave full congestion control to an established stack.

1. [Implement a UDP datagram echo service](N01a.md)
1. [Encode DNS address queries and parse UDP replies](N01b.md)
1. [Simulate UDP loss, delay and reordering with a relay](N01c.md)
1. [Implement stop-and-wait retransmission with acknowledgements](N01d.md)
1. [Simulate a sliding window with selective retransmission](N01e.md)

**[Final project · Transfer files over UDP with a sliding window and retransmissions](N01-final.md)**

**Read and investigate** — Use a local capture to distinguish a repeated packet from repeated delivery to the application. Follow a duplicate acknowledgment through your sender and check that it cannot reopen a completed transfer.
