# Bits and bytes
See the ones and zeros under every value. The allocator, virtual memory and records projects need this.

## Bytes are eight bits
A bit is 0 or 1. Eight bits make a byte, which holds 0 to 255. **Hexadecimal** writes a byte with two digits from `0`-`9` and `a`-`f`, so `0xff` is 255.

```c run
#include <stdio.h>

int main(void) {
    unsigned char byte = 0x2a;
    printf("%d %x %02x\n", byte, byte, 10);
    return 0;
}
```

## unsigned
An `unsigned` number is never negative and wraps around: an `unsigned char` holding 255 becomes 0 when you add 1. Use unsigned types for bit work.

## The bit operators
`a & b` keeps bits set in both. `a | b` keeps bits set in either. `a ^ b` keeps bits that differ. `~a` flips all. `x << n` shifts left, `x >> n` shifts right.

```c run
#include <stdio.h>

int main(void) {
    unsigned flags = 0;
    flags |= 1u << 2;
    flags |= 1u << 0;
    printf("%u\n", flags);
    printf("bit 2 is %s\n", (flags & (1u << 2)) ? "on" : "off");
    flags &= ~(1u << 2);
    printf("%u\n", flags);
    return 0;
}
```

## Predict
```c
#include <stdio.h>

int main(void) {
    unsigned x = 12;
    printf("%u %u %u %u\n", x & 10, x | 1, x >> 2, x << 1);
    return 0;
}
```
```output
8 13 3 24
```
12 is `1100` and 10 is `1010`. Shifting right by 2 divides by 4; shifting left by 1 doubles.

## Exercise: Show the bits
Read a number from 0 to 255 and print its eight bits, highest first.

```c starter
#include <stdio.h>

int main(void) {
    unsigned x = 0;
    scanf("%u", &x);
    printf("%u\n", x);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    unsigned x = 0;
    scanf("%u", &x);
    for (int i = 7; i >= 0; i--) {
        putchar((x >> i) & 1u ? '1' : '0');
    }
    putchar('\n');
    return 0;
}
```
### Test: five
```stdin
5
```
```stdout
00000101
```
### Test: all on
```stdin
255
```
```stdout
11111111
```
### Test: zero
```stdin
0
```
```stdout
00000000
```
### Hint
`(x >> i) & 1u` is bit number `i`.
### Hint
Go from `i = 7` down to 0.

## Exercise: Count the ones
Finish `ones`, which counts the bits that are set.

```c starter
#include <stdio.h>

int ones(unsigned x) {
    return 0;
}

int main(void) {
    unsigned x = 0;
    scanf("%u", &x);
    printf("%d\n", ones(x));
    return 0;
}
```
```c solution
#include <stdio.h>

int ones(unsigned x) {
    int count = 0;
    while (x != 0) {
        count += x & 1u;
        x >>= 1;
    }
    return count;
}

int main(void) {
    unsigned x = 0;
    scanf("%u", &x);
    printf("%d\n", ones(x));
    return 0;
}
```
### Test: seven
```stdin
7
```
```stdout
3
```
### Test: large
```stdin
4294967295
```
```stdout
32
```
### Test: zero
```stdin
0
```
```stdout
0
```
### Hint
Look at the lowest bit, then shift right, until nothing is left.

## Exercise: Permissions
Unix stores who may do what in bits: read is 4, write is 2, execute is 1. Read a number from 0 to 7 and print it as `rwx`, with `-` for each missing right.

```c starter
#include <stdio.h>

int main(void) {
    unsigned p = 0;
    scanf("%u", &p);
    printf("---\n");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    unsigned p = 0;
    scanf("%u", &p);
    putchar(p & 4u ? 'r' : '-');
    putchar(p & 2u ? 'w' : '-');
    putchar(p & 1u ? 'x' : '-');
    putchar('\n');
    return 0;
}
```
### Test: everything
```stdin
7
```
```stdout
rwx
```
### Test: read and write
```stdin
6
```
```stdout
rw-
```
### Test: execute only
```stdin
1
```
```stdout
--x
```
### Hint
`p & 4u` is not zero when the read bit is set.

## Questions
### How many different values fit in a byte?
256, from 0 to 255.
### How do you turn on bit 3 of `x`?
`x |= 1u << 3;`
### How do you test whether bit 3 is on?
`x & (1u << 3)` is not zero.
