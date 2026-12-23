# Package `librecords` and call C code from C++

**Platform** — macOS or Linux · C++20 and one C17 object file

## Description

Package the source, owners and reader as `librecords`. Build `records` to count records and print their lengths. Add a second client that prints the first payload in hex using the byte formatter extracted from [hexdump](../01-unix-tools/01e.md). Compile that formatter as C.

Test the source replacement contract against each backend. If you compared visitor implementations, run the same fixture through both. Record which objects must outlive every borrowed range.

## Expected behavior

Both clients accept the same file and memory fixtures. A truncated final record reports its offset. Running the failing case repeatedly leaves no descriptors or mappings behind.

## Concepts to learn

1. **C language linkage and ownership across APIs** <!-- use c-language-linkage-and-ownership-across | linkage lifetime -->

   A C++ declaration with C language linkage lets the linker match the C symbol. Use a header both compilers can read. Agree on byte ownership and length. Catch exceptions in C++ before returning control through a C interface.\
   **Book** — *A Tour of C++* · §§3.2, 4.2\
   **Also** — [Language linkage][@en-language-linkage]

   <details><summary>Review questions</summary>
   <details><summary>What does extern "C" specify for a function declaration in C++?</summary>C language linkage.</details>
   <details><summary>How can a buffer cross this interface?</summary>Pass a pointer, a length and explicit lifetime rules.</details>
   <details><summary>Where should a C++ exception be handled?</summary>Before it escapes across the C boundary.</details>
   <p><strong>Common misconception</strong> “C linkage makes arbitrary C++ objects portable to C.”</p>
   </details>

2. **Compile-time templates and virtual call overhead** <!-- use compile-time-templates-and-virtual-call | templates dispatch -->

   Choose a template where the integer width is known at compilation and a virtual call where the input choice arrives at run time. Count source selections and bytes processed. Avoid a virtual call for each byte.\
   **Book** — *A Tour of C++* · §§5.4, 7.2–7.3\
   **Also** — [Virtual calls][@en-virtual]

   <details><summary>Review questions</summary>
   <details><summary>Which design readily permits different source implementations at runtime?</summary>Virtual dispatch through an interface.</details>
   <details><summary>Why might templates generate more code?</summary>Distinct instantiations can produce separate implementations.</details>
   <details><summary>What should a comparison hold constant?</summary>Inputs, work, optimization settings and verified results.</details>
   <p><strong>Common misconception</strong> “Every virtual call is necessarily slower than every template call.”</p>
   </details>

3. **Optional · batch allocation with `std::pmr`** <!-- use batch-allocation-with-std-pmr | arena cpp -->

   Use a `std::pmr` container for a batch of record offsets and a monotonic resource that reclaims space together. Destroy containers before the resource. Compare a growing vector, a vector with reserved capacity and a PMR vector on the same workload. Count upstream allocations and retained bytes. A memory resource chooses the allocation strategy at runtime.\
   **Book background** — *A Tour of C++* · §12.7 · *C++ High Performance* · Ch. 7 · Memory Management\
   **Also** — [Monotonic resource][@en-monotonic-buffer-resource]

   <details><summary>Review questions</summary>
   <details><summary>What must outlive a pmr container's resource use?</summary>Its memory resource.</details>
   <details><summary>Why reserve capacity in a monotonic resource?</summary>Old growth allocations may persist until bulk release.</details>
   <details><summary>What should precede releasing the batch?</summary>Destroy or retire dependent containers and views.</details>
   <p><strong>Common misconception</strong> “A polymorphic allocator automatically owns the resource it references.”</p>
   </details>

**Scope** — One library with two small clients. Keep the C boundary limited to a pointer, length and status. Leave asynchronous work to [parallel search](../09-search/README.md).

**Boundary check** — Feed the same truncated record through the memory and file sources. Match the failure position, verify no partial payload reaches the C client and count each handle release.

<!-- Generated source links · npm run knowledge:sync -->

[@en-language-linkage]: https://en.cppreference.com/w/cpp/language/language_linkage.html
[@en-virtual]: https://en.cppreference.com/w/cpp/language/virtual.html
[@en-monotonic-buffer-resource]: https://en.cppreference.com/w/cpp/memory/monotonic_buffer_resource.html
