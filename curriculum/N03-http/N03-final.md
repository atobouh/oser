# Serve HTTP files with an event loop and worker threads

**Platform** — Linux · C++20

## Description

Build `tinyhttp`. Reuse the partial-write bookkeeping and queue limits from [the TCP server](../12-tcp/README.md). Keep the HTTP parser separate from the length-prefixed decoder. Use the event loop for socket reads, writes and timeouts. Send file work to the workers. Let a client issue more requests on the same connection. If a client leaves, ensure its delayed result cannot reach the next user of that socket number.

If you built the HTTPS client, replay a request through a local TLS terminator and directly over loopback. Record where plaintext begins and which component checks the peer.

## Expected behavior

A slow file request is pending when a second client asks for a missing page. The second client can receive `404` while the first waits.

## Concepts to learn

1. **Persistent HTTP connections** <!-- use persistent-http-connections | http -->

   Both sides need an unambiguous response boundary. A HEAD response carries no body even with a nonzero representation length.\
   **Book** — *Computer Networking* · §§2.2.2–2.2.3\
   **Also** — [RFC 9112 — HTTP/1.1 framing §9.3][@framing#section-9.3], [RFC 9110][@http]

2. **File job ownership and lifetime** <!-- use file-job-ownership-and-lifetime | lifetime threads -->

   A worker cannot retain a borrowed slice into a parser buffer that the event loop will reuse. Define who owns each request.\
   **Books** — *A Tour of C++* · §15.3, p. 201 · *C++ Concurrency in Action* · §2.2\
   **Also** — [std::span][@en-cpp-container-span], [C++ linkage][@en-cpp-language-language-linkage]

3. **Late results and connection identity** <!-- use late-results-and-connection-identity | identity loop -->

   The operating system can reuse a descriptor number after a connection closes. Give each new connection its own identity. Return a worker’s result only if that identity still matches the live connection.\
   **Book** — *The Linux Programming Interface* · §63.4.4, p. 1363\
   **Also** — [epoll_ctl(2)][@man7-epoll-ctl-2], [epoll_wait(2)][@man7-epoll-wait-2]

4. **Ordered result delivery** <!-- use ordered-result-delivery | queue state -->

   An eventfd wakeup tells the loop to inspect completed work. The result queue carries the payloads and preserves ownership.\
   **Books** — *C++ Concurrency in Action* · §4.1.2 · *The Linux Programming Interface* · §63.4.3, p. 1358\
   **Also** — [eventfd(2)][@man7-eventfd-2], [std::mutex][@en-cpp-thread-mutex]

5. **Event loop timeout integration** <!-- use event-loop-timeout-integration | loop timers -->

   A single next-expiration event can service many clients. Discard expired heap entries for cancelled requests.\
   **Books** — [*Open Data Structures* · §10.1][@heap] · *The Linux Programming Interface* · §23.7, p. 507\
   **Also** — [std::priority_queue][@en-priority-queue], [timerfd_create(2)][@man7-timerfd-create-2]

6. **Slow clients and backpressure** <!-- use slow-clients-and-backpressure | pressure bounded -->

   Track the unsent headers and file extent separately. Limit memory and outstanding jobs when the socket cannot drain.\
   **Books** — *Computer Networking* · §3.5.5 · [*Site Reliability Engineering* · Ch. 22 · Queue Management][@sre]\
   **Also** — [tcp(7)][@man7-tcp-7], [send(2)][@man7-send-2]

7. **Optional · alternative event loop backends** <!-- use alternative-event-loop-backends | loop -->

   After [the kqueue exercise](../M01-darwin/M01d.md), isolate registration, waiting and removal behind the event interface. Replace Linux timer and notification descriptors with macOS timer filters and a wakeup pipe. Replay one pipelined request and one disconnected client on both platforms. Keep the rest of the server unchanged.\
   **Book background** — *Advanced Mac OS X Programming* · Ch. 16\
   **Also** — [Apple · kqueue and kevent][@developer-kqueue-2], [epoll(7)][@epoll]

<details><summary>Review questions</summary>
<details><summary>A worker completes after its client closes. Why check more than the descriptor number?</summary>The OS can recycle that number for another client. Match the connection generation before attaching the reply.</details>
</details>

**Scope** — Loopback HTTP/1.1, GET and HEAD, a fixed route table and one active response per connection. Keep unread bytes for the next request. Close on ambiguous framing.

**Boundary check** — Use a delayed file job, a disconnected client and an unrelated new connection. Check that no old reply reaches the new client, the queue stays bounded and a HEAD response leaves the next message aligned.

<!-- Generated source links · npm run knowledge:sync -->

[@framing#section-9.3]: https://www.rfc-editor.org/rfc/rfc9112.html#section-9.3
[@http]: https://www.rfc-editor.org/rfc/rfc9110.html
[@en-cpp-container-span]: https://en.cppreference.com/w/cpp/container/span
[@en-cpp-language-language-linkage]: https://en.cppreference.com/w/cpp/language/language_linkage
[@man7-epoll-ctl-2]: https://man7.org/linux/man-pages/man2/epoll_ctl.2.html
[@man7-epoll-wait-2]: https://man7.org/linux/man-pages/man2/epoll_wait.2.html
[@man7-eventfd-2]: https://man7.org/linux/man-pages/man2/eventfd.2.html
[@en-cpp-thread-mutex]: https://en.cppreference.com/w/cpp/thread/mutex
[@heap]: https://opendatastructures.org/ods-cpp/10_Heaps.html
[@en-priority-queue]: https://en.cppreference.com/w/cpp/container/priority_queue
[@man7-timerfd-create-2]: https://man7.org/linux/man-pages/man2/timerfd_create.2.html
[@sre]: https://sre.google/sre-book/addressing-cascading-failures/
[@man7-tcp-7]: https://man7.org/linux/man-pages/man7/tcp.7.html
[@man7-send-2]: https://man7.org/linux/man-pages/man2/send.2.html
[@developer-kqueue-2]: https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man2/kqueue.2.html
[@epoll]: https://man7.org/linux/man-pages/man7/epoll.7.html
