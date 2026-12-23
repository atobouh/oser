# Package `libbytes` and link a text-processing client

**Platform** — macOS or Linux · C17

## Description

Move the buffer, reader and field splitter into `libbytes`. A library is a set of functions that another program can call. Write a separate program named `pick` that uses those functions to print one numbered field from every line. Then use the reader in a small `grep` command.

Hide the buffer layout from both programs. Reuse one growable array implementation for bytes and for the field views in `pick`. Change the order of the private buffer fields. Rebuild the library and relink the original client object files. Each program should give the same results as before the change.

Use the dense delimiter spans from [the sliding window exercise](02d.md) to test adjacent empty fields, including the last field on a line.

If you built the runtime client, use the same splitter signature in the public header and compare its field results against the static client.

## Example

```console
$ printf 'red,10\nblue,20\n' | ./pick 2
10
20
```

## Concepts to learn

1. **Public API contracts and implementation boundaries** <!-- use public-api-contracts-and-implementation-boundaries | functions fail -->

   The public interface is the set of functions and types other programs are meant to use. A program using that interface is sometimes called a client of the library. Here it is the local `pick` command.\
   **Book** — *C Interfaces and Implementations* · §§2.1–2.4, p. 15\
   **Also** — [Beej · multiple source files][@headers]

   <details><summary>Review questions</summary>
   <details><summary>What belongs in a buffer's public contract?</summary>Ownership, valid inputs, failure behavior and guarantees.</details>
   <details><summary>Why document whether append permits overlap?</summary>It affects safe reuse of existing buffer contents.</details>
   <details><summary>What can change behind a stable interface?</summary>Internal representation or growth policy within documented guarantees.</details>
   <p><strong>Common misconception</strong> “Callers should depend on private capacity fields.”</p>
   </details>

2. **Buffer ownership and view invalidation** <!-- use buffer-ownership-and-view-invalidation | views -->

   The caller can borrow a view into the buffer. Define which operations invalidate it and which preserve capacity.\
   **Book** — *C Interfaces and Implementations* · §§2.3–2.4, p. 21\
   **Also** — [C realloc][@en-realloc]

   <details><summary>Review questions</summary>
   <details><summary>When may a client retain a borrowed range?</summary>While its owner and backing storage remain valid and unchanged as required.</details>
   <details><summary>Which operation might relocate all ranges?</summary>A growing append.</details>
   <details><summary>How can a long-lived index retain stable text?</summary>Copy the text or keep its backing storage stable.</details>
   <p><strong>Common misconception</strong> “A read-only range survives owner destruction.”</p>
   </details>

3. **Failure guarantees for buffer growth** <!-- use failure-guarantees-for-buffer-growth | allocation fail -->

   If a request for more space fails, the calling program should still have its old pointer, length and capacity. Define the return value that tells it about the failure.\
   **Book** — [*Beej’s Guide to C* · §12.2 · §12.5][@alloc]\
   **Also** — [C realloc][@en-realloc], [glibc · changing block size][@sourceware-changing-block-size]

   <details><summary>Review questions</summary>
   <details><summary>What does a strong failure guarantee mean for append?</summary>Failure leaves prior contents and length intact.</details>
   <details><summary>When should the new capacity be published?</summary>After successful allocation.</details>
   <details><summary>How can a test verify rollback?</summary>Force failure and compare length, bytes and usability with the original.</details>
   <p><strong>Common misconception</strong> “A failed append may silently discard existing bytes.”</p>
   </details>

4. **Static library archives and linker symbols** <!-- use static-library-archives-and-linker-symbols | linkage -->

   An archive is a collection of object files. A symbol is a name, such as a function name, used during linking. The linker can copy needed pieces from `libbytes.a` into `pick`.\
   **Books** — *CS:APP* · §7.6.2, p. 684 · *The Linux Programming Interface* · §41.2, p. 834\
   **Also** — [GNU ar][@sourceware-ar]

   <details><summary>Review questions</summary>
   <details><summary>What does an archive contain?</summary>Object files available for the linker.</details>
   <details><summary>Why can library order matter on a traditional Unix link line?</summary>Archive members are selected for unresolved references seen so far.</details>
   <details><summary>What tool lists defined and unresolved symbols?</summary>nm.</details>
   <p><strong>Common misconception</strong> “An archive is a running library service.”</p>
   </details>

5. **Shared libraries and runtime loading** <!-- use shared-libraries-and-runtime-loading | linkage -->

   A shared library stays in a separate file. When `pick` starts, the loader has to find `libbytes.so` on Linux. Understand how a search path recorded in the executable can help it find the library.\
   **Book** — *The Linux Programming Interface* · §§41.10–41.12, p. 851\
   **Also** — [ld.so(8)][@man7-ld-so-8]

   <details><summary>Review questions</summary>
   <details><summary>Why can a shared client fail before main?</summary>The dynamic loader cannot locate a dependency.</details>
   <details><summary>What does an explicit loader client check before dispatch?</summary>The library handle and symbol lookup results.</details>
   <details><summary>How long must a plugin remain loaded?</summary>Through the last use of its functions and data.</details>
   <p><strong>Common misconception</strong> “Successful linking guarantees future runtime availability.”</p>
   </details>

6. **Optional · CMake targets and dependencies** <!-- use cmake-targets-and-dependencies | macros -->

   A build target represents the program or library being built. A target for `pick` needs to know where the public header lives and which library to link. Private compiler options can stay with `libbytes`.\
   **Book** — [*Mastering CMake* · Key Concepts → Targets][@cmake-key-20concepts]\
   **Also** — [CMake tutorial][@cmake-index], [CMake — Usage requirements][@cmake-cmake-buildsystem-7]

   <details><summary>Review questions</summary>
   <details><summary>Where should a reusable include directory belong in CMake?</summary>On the target exposing the public header.</details>
   <details><summary>Which dependency scope covers only implementation use?</summary>PRIVATE.</details>
   <details><summary>How can a client inherit library usage requirements?</summary>Link against the library target with its published requirements.</details>
   <p><strong>Common misconception</strong> “Every include path must be global.”</p>
   </details>

7. **Opaque structs and information hiding** <!-- use opaque-structs-and-information-hiding | layout functions -->

   An opaque struct has a name in the public header and a definition visible only to the library. Clients can hold pointers to this incomplete type. Let the library create and destroy buffers and expose the length and a borrowed view through functions. Keep the small view itself public.\
   **Books** — *C Interfaces and Implementations* · §§2.1–2.4 · [*Beej’s Guide to C* · §35.5][@beej-incomplete-types#completing-incomplete-types]\
   **Also** — [C11 draft · §6.2.5][@cc], [Hanson · array interface][@raw-array-h]

   <details><summary>Review questions</summary>
   <details><summary>What does a forward-declared opaque struct let a caller do?</summary>Hold and pass pointers to it.</details>
   <details><summary>Where should its fields be defined?</summary>Inside the implementation.</details>
   <details><summary>How does the client destroy an instance?</summary>Use the library's documented destructor.</details>
   <p><strong>Common misconception</strong> “Clients may take sizeof an incomplete struct.”</p>
   </details>

8. **Generic storage with `void *` and `memcpy`** <!-- use generic-storage-with-void-and-memcpy | alias -->

   A `void *` can carry an object address without its specific type. Give each array a fixed element size. Check the total byte count before growth, use byte pointers for offsets and copy one complete element in or out with `memcpy`. Require the value being appended to live outside the array so growth cannot invalidate its address. A copied view still borrows the line.\
   **Books** — *C Interfaces and Implementations* · §§10.1–10.2 · [*Beej’s Guide to C* · §11.3][@beej-pointers2#void-pointers]\
   **Also** — [memcpy(3)][@man7-memcpy-3], [C11 draft · §§6.3.2.3, 7.24.2.1][@cc]

   <details><summary>Review questions</summary>
   <details><summary>What must accompany a void pointer for a generic byte copy?</summary>A valid byte count and storage contract.</details>
   <details><summary>Does memcpy duplicate a pointed-to allocation inside a struct?</summary>No, it copies the pointer representation.</details>
   <details><summary>What if source and destination overlap?</summary>Use memmove when overlap is allowed.</details>
   <p><strong>Common misconception</strong> “A void pointer records its element size.”</p>
   </details>

9. **Optional · shared library symbol visibility** <!-- use shared-library-symbol-visibility | linkage -->

   An externally linked function can still be hidden from clients of a shared library. Compare the names in the Linux shared object’s dynamic symbol table with the public header. Read how compiler visibility attributes control exports on that platform.\
   **Book background** — *The Linux Programming Interface* · §§41.10–41.12\
   **Also** — [Clang · visibility attribute][@clang-attributereference], [nm · dynamic symbols][@sourceware-nm]

   <details><summary>Review questions</summary>
   <details><summary>Why hide helper symbols in a shared library?</summary>To narrow the exported interface.</details>
   <details><summary>What should remain externally visible?</summary>Documented API entry points.</details>
   <details><summary>How do you inspect dynamic exports on Linux?</summary>Use nm -D or readelf with dynamic symbols.</details>
   <p><strong>Common misconception</strong> “Hidden helpers are a security sandbox.”</p>
   </details>

**Scope** — Build `pick` against a static library first. Number fields from one. Reuse the reader in `grep` to check that a second command can use the same library. Shared libraries on Linux and a CMake build are optional.

**Boundary check** — Use a short row followed by one that forces a resize. Split the second row across reads. Check the selected field against a single read of the same input and verify no view into the old storage is used.

<!-- Generated source links · npm run knowledge:sync -->

[@headers]: https://beej.us/guide/bgc/html/split/multifile-projects.html
[@en-realloc]: https://en.cppreference.com/w/c/memory/realloc.html
[@alloc]: https://beej.us/guide/bgc/html/split/manual-memory-allocation.html
[@sourceware-changing-block-size]: https://sourceware.org/glibc/manual/latest/html_node/Changing-Block-Size.html
[@sourceware-ar]: https://sourceware.org/binutils/docs/binutils/ar.html
[@man7-ld-so-8]: https://man7.org/linux/man-pages/man8/ld.so.8.html
[@cmake-key-20concepts]: https://cmake.org/cmake/help/book/mastering-cmake/chapter/Key%20Concepts.html
[@cmake-index]: https://cmake.org/cmake/help/latest/guide/tutorial/index.html
[@cmake-cmake-buildsystem-7]: https://cmake.org/cmake/help/latest/manual/cmake-buildsystem.7.html
[@beej-incomplete-types#completing-incomplete-types]: https://beej.us/guide/bgc/html/split/incomplete-types.html#completing-incomplete-types
[@cc]: https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf
[@raw-array-h]: https://raw.githubusercontent.com/drh/cii/master/include/array.h
[@beej-pointers2#void-pointers]: https://beej.us/guide/bgc/html/split/pointers2.html#void-pointers
[@man7-memcpy-3]: https://man7.org/linux/man-pages/man3/memcpy.3.html
[@clang-attributereference]: https://clang.llvm.org/docs/AttributeReference.html
[@sourceware-nm]: https://sourceware.org/binutils/docs/binutils/nm.html
