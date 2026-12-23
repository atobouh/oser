# Language design and resource ownership

## C++ values and references

**Key** cpp · **Needs** functions, lifetime

A value parameter initializes a separate object. A reference gives another name to an existing object. Standard strings and vectors manage storage while references into them can still become invalid.

**Try it** — Pass the same vector by value and by mutable reference to two append functions. Predict the caller’s size after each call.

**Start with** — [C++ Core Guidelines][@cpp] · F.16–F.17

## RAII and cleanup guarantees

**Key** raii · **Needs** cpp, fail · **Part of** cpp

A resource owner acquires a handle and releases it during destruction. Scope exit provides a cleanup point even on many early returns. A rollback guarantee also requires keeping uncommitted state separate.

**Try it** — Log construction and destruction around a failing second acquisition. Verify the first handle closes once. Then check whether the original data changed.

**Start with** — [C++ Core Guidelines][@cpp] · R.1 and E.6

## Move semantics and ownership transfer

**Key** move · **Needs** raii · **Part of** cpp

A move operation can transfer a resource to a new owner. The std::move expression permits selecting such an operation. The type defines what happens to the source.

**Try it** — Move a unique pointer into a second variable. Check that the source is empty and the target owns the original object. Contrast with moving a string whose remaining value is unspecified.

**Start with** — [C++ Core Guidelines][@cpp] · C.64 and F.18

## Templates and constraints

**Key** templates · **Needs** cpp · **Part of** cpp

A template describes a family of operations or types. A constraint states what a supplied type must support. Compile-time selection can replace some runtime decisions.

**Try it** — Write a generic maximum with an ordering requirement. Compare compilation with an ordered type and with one that provides no comparison.

**Start with** — [C++ Core Guidelines][@cpp] · T.10 and T.20

## Runtime polymorphism and captures

**Key** dispatch · **Needs** cpp, callbacks · **Part of** cpp

Virtual calls, erased callables and captured lambdas carry an operation and sometimes state across an interface. The caller may outlive a reference captured by the callback.

**Try it** — Store a deferred action with a copied value. Change the original and predict what the action observes. Draw how long a reference capture would need to stay valid.

**Start with** — [C++ Core Guidelines][@cpp] · F.52–F.53

## Ownership and borrowing in Rust

**Key** borrowing · **Needs** lifetime, bounds

A borrow lets code use a value without transferring ownership. The returned slice of a string cannot be used beyond the owner’s lifetime. UTF-8 slices require character boundaries.

**Try it** — Return the first word as a borrowed slice. Try clearing the original before the last use of that slice and explain the compiler’s response.

**Start with** — [The Rust Book · Ownership][@rust] · Chapter 4

## Slices and error unions in Zig

**Key** slices · **Needs** arrays, fail

A slice carries a pointer and length. The backing storage still needs a lifetime. An error union makes failure a possible outcome of a call, which the caller handles or propagates.

**Try it** — Trim a slice without allocating. Then parse it as an integer and distinguish an empty value from an out-of-range value.

**Start with** — [Zig language reference][@zig] · Slices, errors and defer

<!-- Generated source links · npm run knowledge:sync -->

[@cpp]: https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines
[@rust]: https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html
[@zig]: https://ziglang.org/documentation/master/
