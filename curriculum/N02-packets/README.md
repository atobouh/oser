# N02 · Offline packet capture and flow analyzer

**Path** — Networking

**Builds on** — [08](../08-records/README.md) · [12](../12-tcp/README.md) · [N01](../N01-udp/README.md)

Read saved network traffic and reconstruct how a machine found an address and opened a TCP connection. Use your own small examples so you know what the capture should contain.

**First pass** — Reuse a capture from N01. Keep one link type and IPv4. Try the topology exercises once you can decode the capture.

- [N02a · Decode Ethernet and ARP records from a packet capture](N02a.md)
- [N02b · Validate IPv4 headers and select routes by longest prefix](N02b.md)
- [N02c · Group TCP and UDP packets into flows](N02c.md)
- [N02d · Reconstruct TCP byte ranges and retransmissions](N02d.md)
- [N02e · Find reachable hosts and shortest paths with DFS and BFS](N02e.md)
- [N02f · Compute least-cost routes with Dijkstra’s algorithm](N02f.md)
- [N02g · Track host connectivity with union-find · Optional](N02g.md)
- **[N02 final · Reconstruct network flows and protocol timelines from packet captures](N02-final.md)**

**Read and investigate** — Replay a saved capture with [Wireshark’s display filters](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkDisplayFilterSection.html). Investigate the first discrepancy with your timeline. Label missing evidence separately from packet loss.
