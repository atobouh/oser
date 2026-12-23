# Bytes, objects and memory

## Bits, bytes and masks

**Key** bits

A bit represents two states. On the systems here a byte has eight bits. An unsigned mask selects or changes particular positions without disturbing the rest.

**Try it** — Write 0x35 as eight bits. Mask with 0x0f and predict five. Check both the highest and lowest selected bits.

**Start with** — [Beej’s Guide to C · Bitwise operations][@bits]

## Integer range and conversion

**Key** integers · **Needs** bits · **Part of** bits

Types determine which values fit. Promotions can change the type of an expression before the calculation. Unsigned arithmetic wraps in its result type. Signed overflow has undefined behavior in C.

**Try it** — On an ordinary 32-bit int platform add two unsigned eight-bit values of 200. Compare the expression result with the value stored back into an eight-bit object.

**Start with** — [Beej’s Guide to C · Integer promotions][@promote#integer-promotions]

## Checked sizes and limits

**Key** checked · **Needs** integers · **Part of** integers

A wrapped allocation size can leave less space than the following copy assumes. Check that both operands are valid and that the result will fit before computing it.

**Try it** — With a 100-byte budget and a four-byte header, check counts of 24 and 25 four-byte items using division. Explain the boundary without overflowing a sum.

**Start with** — [Clang · UndefinedBehaviorSanitizer][@ubsan] · Compare signed and unsigned checks

## Floating-point precision

**Key** floats · **Needs** bits · **Part of** bits

A floating-point format spends bits on scale and significant digits. The gap between neighboring representable values grows with magnitude across the normal range.

**Try it** — For IEEE binary32 with round-to-nearest-even, store 16777216 plus one as a float. Compare the stored value with the exact integer result.

**Start with** — [CS:APP · Labs][@cmu] · Data Lab

## Byte order

**Key** endian · **Needs** bits · **Part of** bits

A multi-byte integer has a significance order. A file or wire format chooses which byte appears first, independently of the machine reading it.

**Try it** — Encode 0x1234 in both orders on paper. Decode the same two bytes both ways and compare the numbers.

**Start with** — [Beej’s Guide to Network Programming][@net] · Chapter 3

## Arrays and indexing

**Key** arrays · **Needs** control

An array stores a fixed sequence of elements of one type. A count of n permits indices from zero through n minus one. Capacity and the number of initialized elements can differ.

**Try it** — Store two values in four slots. Print the valid indices and explain why scanning all four slots would answer a different question.

**Start with** — [Beej’s Guide to C · Arrays][@arrays]

## C strings and sentinels

**Key** strings · **Needs** arrays · **Part of** arrays

A C string ends at the first zero byte. A byte sequence with a known length can contain zeros. Storage for a string must include room for its terminator.

**Try it** — Write A, zero, B, zero into four bytes. Compare the string length with the array size and the count returned by a four-byte write.

**Start with** — [Beej’s Guide to C · Strings][@strings]

## Text, characters and encodings

**Key** text · **Needs** strings, bits · **Part of** strings

Bytes, Unicode scalar values and displayed characters count different things. UTF-8 uses between one and four bytes for one scalar value. Character classification can depend on locale.

**Try it** — Compare an ASCII e, a precomposed é and e followed by a combining acute accent. Record UTF-8 byte counts of one, two and three.

**Start with** — [RFC 3629 · UTF-8][@utf] · §3

## Pointers and indirection

**Key** pointers · **Needs** functions

A pointer can designate an object. Copying it copies the address value. Dereferencing a valid pointer accesses the object. A null pointer designates no object.

**Try it** — Pass the address of an integer to a function. Change the integer through that pointer, then change only the local pointer. Predict which change the caller sees.

**Start with** — [Beej’s Guide to C · Pointers][@pointers]

## Ranges and pointer arithmetic

**Key** bounds · **Needs** pointers, arrays · **Part of** pointers

A pointer offset counts elements of its pointed-to type. In C, a pointer just past the last array element can serve as an endpoint. Access requires an actual live element.

**Try it** — Draw a three-element array and the four possible positions from its beginning through its end. Mark the positions you may read.

**Start with** — [Beej’s Guide to C · Arrays][@arrays] · Arrays and pointers

## Object lifetime and ownership

**Key** lifetime · **Needs** pointers · **Part of** pointers

An address can outlive the object that occupied it. Ownership specifies who keeps a resource alive and who releases it. A borrower must finish before that release.

**Try it** — Sketch the lifetime of a local array. Explain why returning its address fails and move storage into the caller instead.

**Start with** — [Beej’s Guide to C · Dynamic storage][@alloc]

## Borrowed views and invalidation

**Key** views · **Needs** lifetime, bounds · **Part of** lifetime

A view describes an existing range without taking ownership. A resize, move or destruction can invalidate a view even if the logical data survives.

**Try it** — Keep offsets into a growing buffer. Reconstruct a view from the new base after a successful resize and check the same bytes are selected.

**Start with** — [Beej’s Guide to C · Dynamic storage][@alloc] · Reallocation

## Aliasing and typed access

**Key** alias · **Needs** pointers, lifetime · **Part of** pointers

Two access paths can refer to the same storage. Type rules, alignment and promises such as restrict limit which accesses are legal. A cast alone cannot establish those conditions.

**Try it** — Trace what a write through one of two equal pointers changes. Replace a typed read of arbitrary bytes with a copy into a suitably typed integer and decode the byte order.

**Start with** — [C11 committee draft N1570][@cc] · §§6.5 and 6.7.3.1

## Record layout and alignment

**Key** layout · **Needs** bits, arrays

Fields can require alignment, leaving padding between fields or after the last one. A compiler’s in-memory layout is unsuitable as an implicit wire contract.

**Try it** — Compare offsets and sizes for a byte, an int and another byte in two field orders. Explain any difference in the stride of an array of these records.

**Start with** — [Beej’s Guide to C · Padding][@layout#struct-padding-bytes]

## Tags and variants

**Key** variants · **Needs** layout, control · **Part of** layout

A tag records which alternative is present. Keep the payload and the tag consistent and branch on the tag before using alternative-specific data.

**Try it** — Represent either a command or a pipe symbol. Write down which fields are valid in each case and test a missing command.

**Start with** — [Beej’s Guide to C][@beej] · Unions and enumerations

## Callbacks and dispatch

**Key** callbacks · **Needs** pointers, functions

A function pointer lets a caller choose an operation at runtime. A separate context argument can carry state. Both the call signature and the lifetime of the context matter.

**Try it** — Select between two int-to-int functions using an array. Test an out-of-range selector before the call and compare both valid results.

**Start with** — [Beej’s Guide to C · Function pointers][@callbacks#pointers-to-functions]

## Dynamic allocation and failure

**Key** allocation · **Needs** lifetime, checked, fail

Allocation gives a caller responsibility for a region. A nonzero resize may move it. On failure the original allocation survives, so keep its address until success.

**Try it** — Wrap a grow operation with a test allocator that fails once. Verify the old pointer, content and length are unchanged and still releasable.

**Start with** — [Beej’s Guide to C · Dynamic storage][@alloc]

## Free space and fragmentation

**Key** fragment · **Needs** allocation, layout · **Part of** allocation

Unused bytes inside a reserved block are internal waste. Free space split into small holes may be too scattered for a large contiguous request. Splitting and merging change the shape of those holes.

**Try it** — Draw three adjacent eight-byte blocks. Free the outer two, try a twelve-byte request, then free the middle and merge. Compare total and largest free space.

**Start with** — [OSTEP · Free-space management][@free]

## Regions and bulk lifetimes

**Key** arena · **Needs** allocation, layout · **Part of** allocation

A region allocates successive aligned slices from one reservation. A reset invalidates all later slices together. Choose this scheme when their useful lifetimes end together.

**Try it** — Place a byte then an aligned integer in an empty region. Compute the padding, save a checkpoint and explain which slices survive rewinding to it.

**Start with** — [OSTEP · Free-space management][@free] · Allocation policies

## Pools, slots and free lists

**Key** pool · **Needs** allocation, layout · **Part of** allocation

A fixed-size pool reuses slots. A free slot can hold the link to the next available one. Reuse of an address does not preserve object identity.

**Try it** — With two slots, allocate both, release the first and allocate again. Compare the old and new identities at the same address.

**Start with** — [OSTEP · Free-space management][@free] · Free lists

## Stable identity across reuse

**Key** identity · **Needs** control

An index, name or descriptor can be recycled. Pair a location with a generation or independent identity when old work can arrive late.

**Try it** — Simulate a delayed reply for slot 3 after it has been reused. Check that matching both slot and generation rejects the old reply.

**Start with** — [Linux · epoll(7)][@epoll] · Questions and answers on removed descriptors

<!-- Generated source links · npm run knowledge:sync -->

[@bits]: https://beej.us/guide/bgc/html/split/bitwise-operations.html
[@promote#integer-promotions]: https://beej.us/guide/bgc/html/split/types-iii-conversions.html#integer-promotions
[@ubsan]: https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html
[@cmu]: https://csapp.cs.cmu.edu/3e/labs.html
[@net]: https://beej.us/guide/bgnet/html/split/
[@arrays]: https://beej.us/guide/bgc/html/split/arrays.html
[@strings]: https://beej.us/guide/bgc/html/split/strings.html
[@utf]: https://www.rfc-editor.org/rfc/rfc3629.html
[@pointers]: https://beej.us/guide/bgc/html/split/pointers.html
[@alloc]: https://beej.us/guide/bgc/html/split/manual-memory-allocation.html
[@cc]: https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf
[@layout#struct-padding-bytes]: https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#struct-padding-bytes
[@beej]: https://beej.us/guide/bgc/html/split/
[@callbacks#pointers-to-functions]: https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions
[@free]: https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf
[@epoll]: https://man7.org/linux/man-pages/man7/epoll.7.html
