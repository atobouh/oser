# Serve HTTP files with an event loop and worker threads

**Platform** — Linux · C++20

## Description

Build `tinyhttp`. Reuse the partial-write bookkeeping and queue limits from [the TCP server](../12-tcp/README.md). Keep the HTTP parser separate from the length-prefixed decoder. Use the event loop for socket reads, writes and timeouts. Send file work to the workers. Let a client issue more requests on the same connection. If a client leaves, ensure its delayed result cannot reach the next user of that socket number.

If you built the HTTPS client, replay a request through a local TLS terminator and directly over loopback. Record where plaintext begins and which component checks the peer.

## Expected behavior

A slow file request is pending when a second client asks for a missing page. The second client can receive `404` while the first waits.

## Concepts to learn

1. **Persistent HTTP connections**

   Both sides need an unambiguous response boundary. A HEAD response carries no body even with a nonzero representation length.\
   **Book** — *Computer Networking* · §§2.2.2–2.2.3\
   **Also** — [RFC 9112 — HTTP/1.1 framing §9.3](https://www.rfc-editor.org/rfc/rfc9112.html#section-9.3), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)

2. **File job ownership and lifetime**

   A worker cannot retain a borrowed slice into a parser buffer that the event loop will reuse. Define who owns each request.\
   **Books** — *A Tour of C++* · §15.3, p. 201 · *C++ Concurrency in Action* · §2.2\
   **Also** — [std::span](https://en.cppreference.com/w/cpp/container/span), [C++ linkage](https://en.cppreference.com/w/cpp/language/language_linkage)

3. **Late results and connection identity**

   The operating system can reuse a descriptor number after a connection closes. Give each new connection its own identity. Return a worker’s result only if that identity still matches the live connection.\
   **Book** — *The Linux Programming Interface* · §63.4.4, p. 1363\
   **Also** — [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html), [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)

4. **Ordered result delivery**

   An eventfd wakeup tells the loop to inspect completed work. The result queue carries the payloads and preserves ownership.\
   **Books** — *C++ Concurrency in Action* · §4.1.2 · *The Linux Programming Interface* · §63.4.3, p. 1358\
   **Also** — [eventfd(2)](https://man7.org/linux/man-pages/man2/eventfd.2.html), [std::mutex](https://en.cppreference.com/w/cpp/thread/mutex)

5. **Event loop timeout integration**

   A single next-expiration event can service many clients. Discard expired heap entries for cancelled requests.\
   **Books** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html) · *The Linux Programming Interface* · §23.7, p. 507\
   **Also** — [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue), [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html)

6. **Slow clients and backpressure**

   Track the unsent headers and file extent separately. Limit memory and outstanding jobs when the socket cannot drain.\
   **Books** — *Computer Networking* · §3.5.5 · [*Site Reliability Engineering* · Ch. 22 · Queue Management](https://sre.google/sre-book/addressing-cascading-failures/)\
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

7. **Optional · alternative event loop backends**

   After [the kqueue exercise](../M01-darwin/M01d.md), isolate registration, waiting and removal behind the event interface. Replace Linux timer and notification descriptors with macOS timer filters and a wakeup pipe. Replay one pipelined request and one disconnected client on both platforms. Keep the rest of the server unchanged.\
   **Book background** — *Advanced Mac OS X Programming* · Ch. 16\
   **Also** — [Apple · kqueue and kevent](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man2/kqueue.2.html), [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

**Scope** — Loopback HTTP/1.1, GET and HEAD, a fixed route table and one active response per connection. Keep unread bytes for the next request. Close on ambiguous framing.
