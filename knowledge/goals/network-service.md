# Network software engineer

Build software that exchanges data over TCP and UDP, diagnose failures from packet captures and operate an HTTP server under load. Use a slow client to test whether other clients keep making progress.

**Starting point** — You can write C and C++ functions, manage object lifetimes and use file descriptors. Run the networking and tracing work on Linux or in a Linux VM.

1. [Resizable array](../../curriculum/02-text/02a.md) — Preserve bytes and ownership across growth and allocation failure.
1. [Line reader](../../curriculum/02-text/02b.md) — Keep incomplete input across calls. This pattern returns in HTTP headers.
1. [Circular queue](../../curriculum/09-search/09c.md) — Give a job buffer an explicit capacity and define its full and empty states.
1. [Shared counters](../../curriculum/09-search/09d.md) — Identify a race and establish a working mutex baseline. Leave the hardware comparisons for later.
1. [Work queue](../../curriculum/09-search/09e.md) — Put the wait and close rules under test before worker threads touch files.
1. [Loopback](../../curriculum/12-tcp/12a.md) — Separate the listener from each connected socket.
1. [Echo](../../curriculum/12-tcp/12b.md) — Track unsent bytes across partial writes.
1. [Frame encoder](../../curriculum/12-tcp/12c.md) — Give a small test protocol an explicit boundary.
1. [Frame decoder](../../curriculum/12-tcp/12d.md) — Check every split and enforce a limit before allocating.
1. [Half-close](../../curriculum/12-tcp/12e.md) — Retain the ability to reply after the sender finishes.
1. [Relay](../../curriculum/12-tcp/12f.md) — Pause intake and resume when the pending queue recovers.
1. [TCP server](../../curriculum/12-tcp/12-final.md) — Isolate per-client state and test progress for a second connection.
1. [Implement a UDP datagram echo service](../../curriculum/N01-udp/N01a.md) — Contrast datagrams with the byte stream in the TCP server.
1. [Encode DNS address queries and parse UDP replies](../../curriculum/N01-udp/N01b.md) — Apply a wire format with variable-length fields.
1. [Simulate UDP loss, delay and reordering with a relay](../../curriculum/N01-udp/N01c.md) — Reproduce an unreliable network locally.
1. [Implement stop-and-wait retransmission with acknowledgements](../../curriculum/N01-udp/N01d.md) — Separate a lost acknowledgment from a lost request.
1. [Simulate a sliding window with selective retransmission](../../curriculum/N01-udp/N01e.md) — Limit outstanding data while tolerating reordering.
1. [Transfer files over UDP with a sliding window and retransmissions](../../curriculum/N01-udp/N01-final.md) — Verify file contents after a transfer with dropped packets.
1. [Decode Ethernet and ARP records from a packet capture](../../curriculum/N02-packets/N02a.md) — Identify frame boundaries in a capture.
1. [Validate IPv4 headers and select routes by longest prefix](../../curriculum/N02-packets/N02b.md) — Relate destination addresses to routing choices.
1. [Group TCP and UDP packets into flows](../../curriculum/N02-packets/N02c.md) — Match recorded packets to individual connections.
1. [Reconstruct TCP byte ranges and retransmissions](../../curriculum/N02-packets/N02d.md) — Distinguish repeated data from new bytes.
1. [Reconstruct network flows and protocol timelines from packet captures](../../curriculum/N02-packets/N02-final.md) — Compare a capture timeline with the behavior of the programs you built.
1. [HTTP parser](../../curriculum/N03-http/N03a.md) — Replace binary framing with HTTP rules while keeping the split-input tests.
1. [Responses](../../curriculum/N03-http/N03b.md) — Constrain the files the server may return and check HEAD.
1. [Readiness](../../curriculum/N03-http/N03c.md) — Keep event registrations valid across descriptor reuse.
1. [Timers](../../curriculum/N03-http/N03d.md) — Expire idle clients without extending the deadline accidentally.
1. [Notifications](../../curriculum/N03-http/N03e.md) — Bring completed jobs back without blocking the event loop.
1. [Verify an HTTPS server certificate and hostname · Optional](../../curriculum/N03-http/N03f.md) — Check how certificate errors appear to a client.
1. [File server](../../curriculum/N03-http/N03-final.md) — Test a delayed job, disconnect and unrelated client together.
1. [TCP queues](../../curriculum/13-monitor/13b.md) — Identify data still waiting to move and record queue depth during the delay.
1. [Scheduler latency](../../curriculum/13-monitor/13c.md) — Distinguish time ready for CPU from time waiting for input. Repeat the slow-client check with one cause changed.
