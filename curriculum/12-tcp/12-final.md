# 12 final · Multiplex framed TCP echo clients with `poll`

**Platform** — Linux · C17

## Description

Extract the buffer and decoder as reusable components. Build a server that reads and echoes complete frames on several connections. Track partially received messages and unsent replies separately for each client. Test with a fast sender, a sender splitting a header across writes and a client that stops reading. Give the decoder callback the connection as its context. Transfer each complete frame to that connection’s output queue. Reclaim it after the last byte is sent or the connection is discarded.

Swap saved traces with another implementation or check out a previous revision. Reproduce a partial-write regression from a fixed input, isolate the failing boundary and prepare a small diff with one new regression test. If no defect reproduces, document the invariant and add the missing test.

## Expected behavior

While one client stalls, another still receives its `Hi` frame. When a sender closes its sending side, finish replies already accepted.

## Concepts to learn

1. **Per-connection frame decoder state**

   Each client has independent partial headers and bodies. A readable event may yield several messages or less than one header.\
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254 · §59.3, p. 1199\
   **Also** — [RFC 9293 §3.7](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7), [Beej — Network programming, chapter 7](https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html)

   <details><summary>Review questions</summary>
   <details><summary>Where does partial frame state belong?</summary>In the individual connection's decoder.</details>
   <details><summary>How do you expose accidental state sharing?</summary>Interleave partial headers from different clients.</details>
   <details><summary>What must reset when a descriptor is reused?</summary>All parser state from its previous connection.</details>
   <p><strong>Common misconception</strong> “A single shared header cursor works for interleaved clients.”</p>
   </details>

2. **Partial writes and output queue progress**

   Track the unsent suffix of each response and monitor write readiness only while data remains.\
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254 · §63.2.3, p. 1341\
   **Also** — [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html)

   <details><summary>Review questions</summary>
   <details><summary>What should happen after sending the last byte of a queued reply?</summary>Release it and advance to the next pending reply.</details>
   <details><summary>How do you preserve reply order?</summary>Finish the current frame before sending the next.</details>
   <details><summary>What should a failed send do to retained buffers?</summary>Clean them up if the error terminates the connection.</details>
   <p><strong>Common misconception</strong> “Successful readiness notification means the queue is empty.”</p>
   </details>

3. **Client fairness and backpressure**

   Bound individual queues and total buffered data. A deadline protects capacity when a peer makes no progress.\
   **Books** — *Computer Networking* · §3.5.5 · [*Site Reliability Engineering* · Ch. 22 · Queue Management](https://sre.google/sre-book/addressing-cascading-failures/)\
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html), [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

   <details><summary>Review questions</summary>
   <details><summary>How can a fast sender monopolize a single event loop?</summary>By consuming unlimited work per readiness turn.</details>
   <details><summary>What bounds service per turn?</summary>A byte, frame or operation budget.</details>
   <details><summary>How do you test slow-reader isolation?</summary>Stall one reader while measuring another client's replies and queue sizes.</details>
   <p><strong>Common misconception</strong> “Nonblocking mode alone guarantees fairness.”</p>
   </details>

4. **Connection shutdown and pending output**

   An inbound EOF can coexist with outbound work. Compare stream bytes and queued responses before releasing the connection.\
   **Book** — *The Linux Programming Interface* · §§61.6.5–61.6.7, p. 1272\
   **Also** — [shutdown(2)](https://man7.org/linux/man-pages/man2/shutdown.2.html), [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/)

   <details><summary>Review questions</summary>
   <details><summary>What should a server do after input EOF with valid replies pending?</summary>Drain permitted replies before closing if the connection remains writable.</details>
   <details><summary>How should an incomplete final request be treated?</summary>As truncation according to the protocol.</details>
   <details><summary>What prevents an indefinitely stalled shutdown?</summary>A bounded drain deadline and explicit cleanup policy.</details>
   <p><strong>Common misconception</strong> “Input EOF always requires immediate destruction of pending replies.”</p>
   </details>

**Scope** — Loopback, one thread, `poll` and fixed queue limits. Include a test client and treat message contents as arbitrary bytes.
