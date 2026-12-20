# Transfer files over UDP with a sliding window and retransmissions

**Platform** — Linux · C17

## Description

Build `usend` and `urecv`. Send a file in numbered UDP chunks through the relay. Check the peer and transfer identifier as in the DNS exercise. Use the retry behavior from [the retransmission exercise](N01d.md) and [the sliding window](N01e.md). Reassemble the file in order and compare it byte for byte with the original.

## Expected behavior

Drop chunk 2 and the final acknowledgement once each. Let a delayed reply from a previous transfer arrive as well. Ignore that reply. Both programs should finish and `cmp` should find identical files.

## Concepts to learn

1. **Sender and receiver window state**

   The sender tracks unconfirmed chunks. The receiver can acknowledge later chunks immediately and hold them until the next missing chunk arrives. Bound the amount of buffered data on both ends.\
   **Book** — *Computer Networking* · §§3.4.2–3.4.4\
   **Also** — [RFC 7440 — Windowed TFTP §3](https://www.rfc-editor.org/rfc/rfc7440.html#section-3)

2. **Transfer completion and final acknowledgements**

   Define the final record for empty files and exact multiples of the chunk size. The receiver must be able to re-acknowledge the last packet.\
   **Book background** — *Computer Networking* · §3.4.1\
   **Also** — [RFC 1350 — TFTP acknowledgements](https://www.rfc-editor.org/rfc/rfc1350.html)

3. **Packet fields and wire encoding**

   Separate session identity, sequence number, payload length and type. Reject malformed or out-of-window input before allocating storage.\
   **Books** — *The Linux Programming Interface* · §§59.2–59.3, p. 1198 · *Computer Networking* · §3.3.1\
   **Also** — [byteorder(3)](https://man7.org/linux/man-pages/man3/byteorder.3.html), [RFC 8085 — UDP usage guidelines §3.2](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.2)

4. **Loss detection and retransmission**

   Balance waiting, retransmitting and abandoning a stalled transfer. Extra retries should never create unbounded outstanding data.\
   **Book** — *Computer Networking* · §3.4.4 · §3.5.3\
   **Also** — [RFC 6298 §5](https://www.rfc-editor.org/rfc/rfc6298.html#section-5), [RFC 8085 — UDP usage guidelines §3.3](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.3)

**Scope** — One local transfer at a time. Limit the window, sending rate and number of retries. Handle the final acknowledgement explicitly.
