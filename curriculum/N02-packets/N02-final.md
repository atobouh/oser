# Reconstruct network flows and protocol timelines from packet captures

**Platform** — macOS or Linux · C++20

## Description

Build `flowview capture.pcap`. Combine the decoders to show address resolution, a DNS question, the opening TCP exchange and data ranges in time order. Add an optional route table to explain the next hop. Clearly mark gaps in the evidence.

With a separate topology file, compare the observed endpoints with the reachable hosts and candidate paths from [the reachability exercise](N02e.md) and [the shortest path exercise](N02f.md). Label model predictions separately from captured facts. Optionally compare the component count with the result from [union-find](N02g.md).

## Expected behavior

A saved exchange shows a name lookup, then the TCP opening messages `SYN`, `SYN-ACK` and `ACK`, then 80 distinct data bytes even if 20 appear twice.

## Concepts to learn

1. **Nested protocol lengths and bounds checks**

   The record length bounds the Ethernet frame, which bounds the IP packet. Each decoder must narrow the range available to the next.\
   **Books** — *Computer Networking* · §1.5.2 · *A Tour of C++* · §15.3, p. 201\
   **Also** — [pcap format](https://www.ietf.org/archive/id/draft-ietf-opsawg-pcap-05.html), [std::span](https://en.cppreference.com/w/cpp/container/span)

2. **Ethernet addresses, IP destinations and gateways**

   Relate a remote destination to the local gateway without assuming its IP and Ethernet addresses belong to the same host.\
   **Book** — *Computer Networking* · §6.4.1 · §4.2.1\
   **Also** — [RFC 1812 §5.2.4.3](https://www.rfc-editor.org/rfc/rfc1812#section-5.2.4.3), [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html)

3. **DNS and connection event correlation**

   Use a controlled fixture and explicit endpoints when associating a DNS question with a later connection. Mark ambiguous matches.\
   **Book** — *Computer Networking* · §6.7\
   **Also** — [RFC 1035 §4.1.1](https://www.rfc-editor.org/rfc/rfc1035.html), [Beej network concepts](https://beej.us/guide/bgnet0/html/split/)

4. **TCP stream reconstruction and deduplication**

   Keep direction-specific sequence intervals so a duplicate segment cannot become a duplicate application request.\
   **Book** — *Computer Networking* · §3.5.2 · §3.5.4\
   **Also** — [RFC 9293 §3.4](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4), [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/)

5. **DNS question decoding**

   Decode the first question in a known UDP payload. The DNS client from the transport section provides a source of fixtures.\
   **Book** — *Computer Networking* · §2.4.3\
   **Also** — [RFC 1035 §4.1.2](https://www.rfc-editor.org/rfc/rfc1035.html)

6. **Packet timestamps and protocol latency**

   Put records on a shared time axis before measuring the gap from name lookup to connection establishment and the first payload.\
   **Book** — *Systems Performance* · §2.10.4, p. 83\
   **Also** — [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

**Scope** — Use one known Ethernet exchange. Start with a saved capture. Reuse the DNS question format from [the DNS exercise](../N01-udp/N01b.md) and supply the route table from [IPv4 routing](N02b.md) to explain the next hop. Leave live capture, fragmented packets and encrypted content out.
