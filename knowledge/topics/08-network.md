# Networks and protocols

## Sockets and endpoints

**Key** sockets · **Needs** fd

A socket exposes communication through a handle. For a connection-oriented service the listening socket accepts requests and each accepted socket represents a different conversation.

**Try it** — Draw one listener with two clients. Close one accepted descriptor. Predict which handles still support communication and which can accept another client.

**Start with** — [Beej’s Guide to Network Programming][@net] · Chapters 5–6

## Local IPC and message boundaries

**Key** local · **Needs** sockets · **Part of** sockets

A local socket can use stream or record semantics. Address naming, record limits and peer lifetime are design choices independent of IP routing.

**Try it** — Send two short records. Compare which boundaries are guaranteed when the peers use a sequenced-packet socket versus a stream.

**Start with** — [Linux · unix(7)][@unix]

## Readiness and nonblocking I/O

**Key** readiness · **Needs** sockets, partial · **Part of** sockets

A readiness report suggests an operation may make progress. State can change before the call. A nonblocking operation lets an event loop defer work when it would have to wait.

**Try it** — Give two readers one available byte. Trace what the second should do if the first consumes it before the second attempts the read.

**Start with** — [Linux · poll(2)][@poll]

## Event loops and stale events

**Key** loop · **Needs** readiness, identity · **Part of** readiness

An event loop attaches interest to handles and dispatches batches of notifications. Edge-triggered interfaces require a plan to drain available data or schedule another attempt. Delayed events need a live identity check.

**Try it** — Deliver a stale completion after replacing a connection. Compare a descriptor-only lookup with a generation check. Trace a partial read under edge triggering.

**Start with** — [Linux · epoll(7)][@epoll]

## Clocks and deadlines

**Key** timers · **Needs** state

An elapsed interval needs a clock suitable for duration measurement. An absolute deadline prevents repeated interruptions from extending a relative timeout indefinitely.

**Try it** — Set a ten-second budget. Interrupt a wait after six seconds and recompute the remaining four. Explain the effect of a wall-clock adjustment.

**Start with** — [Linux · clock_gettime(2)][@clock]

## Wire formats and serialization

**Key** wire · **Needs** endian, bounds

A format defines field widths, byte order, valid values and lengths. Encode fields individually so alignment and host padding cannot silently become protocol features.

**Try it** — Encode length three followed by three bytes. Decode from an unaligned position and verify the bytes are identical across builds.

**Start with** — [Beej’s Guide to Network Programming][@beej-slightly-advanced-techniques] · §7.5

## Defensive parsing and input limits

**Key** validation · **Needs** checked, bounds · **Part of** wire

Validate the available bytes and the declared size before reading, allocating or retaining input. Separate incomplete input from invalid input and bound the cost of both.

**Try it** — Try an empty header, the largest allowed payload, one byte over the limit and a record missing its last byte. Predict four distinct outcomes before running.

**Start with** — [LLVM · Coverage-guided tests][@fuzz] · Use a deterministic in-memory parser

## Framing on a stream

**Key** framing · **Needs** wire, scan, validation · **Part of** wire

A decoder carries progress across chunks and may receive several complete messages at once. It needs an explicit end rule for a partial header or payload.

**Try it** — Feed the same two short messages whole and split at every byte. Compare emitted records and the remaining unfinished state.

**Start with** — [Beej’s Guide to Network Programming][@net] · §7.6

## Addresses, prefixes and routing

**Key** ip · **Needs** bits

An IP prefix describes a set of destinations. Routing selects a next hop, usually by longest matching prefix. A port identifies a transport endpoint within a host context.

**Try it** — On paper compare a default route, a /16 and an overlapping /24. Select the route for an address inside both subnets and one outside the /24.

**Start with** — [RFC 791 · IPv4][@ip#section-3.1] · Destination addresses and fragmentation

## Packet layers and link addresses

**Key** packet · **Needs** ip, wire · **Part of** ip

An outer frame carries an IP packet, which can carry a transport segment. Each layer has its own addresses and length rules. A link address identifies a neighbor on the current link.

**Try it** — Draw a packet leaving a host for a remote subnet. Label the gateway’s link address and the remote IP address. Check what changes at the next hop.

**Start with** — [RFC 826 · Ethernet address resolution][@arp]

## TCP streams and shutdown

**Key** tcp · **Needs** sockets, ip, partial · **Part of** sockets

TCP exposes ordered bytes while a connection survives. Reads need not match writes. A peer can end its sending direction and still receive a response.

**Try it** — Send two pieces, close the sending direction and keep reading. List three legal ways a receiver could split the bytes before end of input.

**Start with** — [RFC 9293 · TCP][@tcp] · §3.6

## Flow control and windows

**Key** window · **Needs** tcp, bounded · **Part of** tcp

A window bounds outstanding data. TCP receiver flow control protects the receiver. Congestion control responds to path capacity. Neither bounds an application’s separate pending queue automatically.

**Try it** — Stop a receiver in a model. Track pending application bytes and outstanding transport bytes separately. Identify which limit stops each producer.

**Start with** — [RFC 9293 · TCP][@tcp] · §3.8

## Datagrams and MTU

**Key** udp · **Needs** sockets, ip · **Part of** sockets

UDP preserves datagram boundaries but provides no delivery or ordering guarantee. A receive buffer can truncate a datagram. A large datagram also risks IP fragmentation.

**Try it** — Send one datagram larger than a scratch receive buffer. Check for truncation. Explain why another receive cannot collect the discarded suffix.

**Start with** — [RFC 8085 · UDP usage guidelines][@udpguide] · §3.2

## Acknowledgements and retransmission

**Key** retrans · **Needs** udp, timers · **Part of** udp

A missing acknowledgement can mean lost data, a delayed receiver or a lost reply. Sequence numbers distinguish new data from duplicates. A resend policy needs limits and timing.

**Try it** — Drop just the final acknowledgement in a simulation. Verify the duplicate final packet triggers a reply without adding its payload twice.

**Start with** — [RFC 8085 · UDP usage guidelines][@udpguide] · §3.3

## Round trips and timer estimates

**Key** rtt · **Needs** retrans · **Part of** retrans

A round-trip sample includes travel and waiting time. Variation matters when choosing a resend timer. A reply after retransmission can be ambiguous about the transmission it acknowledges.

**Try it** — Compare a steady sequence of ten-millisecond samples with a sequence containing a single long delay. Predict how the timeout margin should react.

**Start with** — [RFC 6298 · Retransmission timer][@timeout#section-2]

## Name resolution and DNS records

**Key** dns · **Needs** ip, wire · **Part of** ip

A resolver can return multiple candidate addresses. DNS messages associate questions with answers. Name compression introduces offsets into the message that need separate validation.

**Try it** — Draw the labels for a short name. Match a response to its question and transaction. Repeat with a mismatched name and check that it is rejected.

**Start with** — [RFC 1035 · DNS message format][@dns] · §4

## HTTP semantics and message boundaries

**Key** http · **Needs** tcp, framing · **Part of** tcp

Request method, status and framing rules determine whether a body is present and how long it is. Persistent connections require an unambiguous boundary before parsing the next message.

**Try it** — Place a HEAD response with a nonzero Content-Length before a second response. Identify the first byte the parser must treat as the next status line.

**Start with** — [RFC 9112 · HTTP/1.1][@framing] · §6.3

## Service identity and TLS

**Key** tls · **Needs** tcp, dns · **Part of** tcp

A TLS client needs a trusted validation path and a match to the service it meant to reach. Keep the reference name separate from the address used for transport.

**Try it** — Use a local fixture with a known test identity. Confirm a trusted matching name succeeds and a different name fails with validation enabled.

**Start with** — [RFC 9525 · Service identity in TLS][@tls] · §§6–7

<!-- Generated source links · npm run knowledge:sync -->

[@net]: https://beej.us/guide/bgnet/html/split/
[@unix]: https://man7.org/linux/man-pages/man7/unix.7.html
[@poll]: https://man7.org/linux/man-pages/man2/poll.2.html
[@epoll]: https://man7.org/linux/man-pages/man7/epoll.7.html
[@clock]: https://man7.org/linux/man-pages/man2/clock_gettime.2.html
[@beej-slightly-advanced-techniques]: https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html
[@fuzz]: https://llvm.org/docs/LibFuzzer.html
[@ip#section-3.1]: https://www.rfc-editor.org/rfc/rfc791.html#section-3.1
[@arp]: https://www.rfc-editor.org/rfc/rfc826.html
[@tcp]: https://www.rfc-editor.org/rfc/rfc9293.html
[@udpguide]: https://www.rfc-editor.org/rfc/rfc8085.html
[@timeout#section-2]: https://www.rfc-editor.org/rfc/rfc6298.html#section-2
[@dns]: https://www.rfc-editor.org/rfc/rfc1035.html
[@framing]: https://www.rfc-editor.org/rfc/rfc9112.html
[@tls]: https://www.rfc-editor.org/rfc/rfc9525.html
