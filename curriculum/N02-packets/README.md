# Offline packet capture and flow analyzer

**Path** — Networking

**Builds on** — [Binary records](../08-records/README.md) · [TCP server](../12-tcp/README.md) · [UDP transfer](../N01-udp/README.md)

Read saved network traffic and reconstruct how a machine found an address and opened a TCP connection. Use your own small examples so you know what the capture should contain.

**Before you start** — Start with an offline capture you are authorized to study. Mark each layer’s declared and captured length. Distinguish observed fields from assumptions about topology or missing packets.

**First pass** — Reuse a capture from [the UDP transfer project](../N01-udp/README.md). Keep one link type and IPv4. Try the topology exercises once you can decode the capture.

1. [Decode Ethernet and ARP records from a packet capture](N02a.md)
1. [Validate IPv4 headers and select routes by longest prefix](N02b.md)
1. [Group TCP and UDP packets into flows](N02c.md)
1. [Reconstruct TCP byte ranges and retransmissions](N02d.md)
1. [Find reachable hosts and shortest paths with DFS and BFS](N02e.md)
1. [Compute least-cost routes with Dijkstra’s algorithm](N02f.md)
1. [Track host connectivity with union-find · Optional](N02g.md)

**[Final project · Reconstruct network flows and protocol timelines from packet captures](N02-final.md)**

**Read and investigate** — Replay a saved capture with [Wireshark’s display filters][@wireshark-chworkdisplayfiltersection]. Investigate the first discrepancy with your timeline. Label missing evidence separately from packet loss.

<!-- Generated source links · npm run knowledge:sync -->

[@wireshark-chworkdisplayfiltersection]: https://www.wireshark.org/docs/wsug_html_chunked/ChWorkDisplayFilterSection.html
