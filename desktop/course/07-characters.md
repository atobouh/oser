# Characters and input
Read text one character at a time, which is how many Unix tools work.

## A char is a small number
`'A'` is the number 65, `'a'` is 97, `'0'` is 48. That is why you can compare and add characters.

```c run
#include <stdio.h>

int main(void) {
    char c = 'A';
    printf("%c is %d, next is %c\n", c, c, c + 1);
    printf("the digit '7' is worth %d\n", '7' - '0');
    return 0;
}
```

## getchar reads one character
`getchar()` returns the next character of the input. When there is nothing left it returns `EOF` ("end of file"). Store the result in an `int`, not a `char`, so `EOF` cannot be mistaken for a real character.

This loop is one of the most useful shapes in C:

```c run {"stdin":"cat"}
#include <stdio.h>

int main(void) {
    int c;
    while ((c = getchar()) != EOF) {
        printf("got '%c' (%d)\n", c, c);
    }
    return 0;
}
```

## putchar writes one
`putchar(c)` prints the single character `c`. Together with `getchar` it copies input to output, which is what the Unix tool `cat` does.

## Predict
```c
#include <stdio.h>

int main(void) {
    char word[3] = {'d', 'o', 'g'};
    for (int i = 0; i < 3; i++) {
        putchar(word[i] + 1);
    }
    putchar('\n');
    return 0;
}
```
```output
eph
```
Adding 1 to a letter gives the next letter: d to e, o to p, g to h.

## Exercise: Count the lines
Print how many `\n` characters the input has.

```c starter
#include <stdio.h>

int main(void) {
    int lines = 0;
    int c;
    while ((c = getchar()) != EOF) {
        lines++;
    }
    printf("%d\n", lines);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int lines = 0;
    int c;
    while ((c = getchar()) != EOF) {
        if (c == '\n') {
            lines++;
        }
    }
    printf("%d\n", lines);
    return 0;
}
```
### Test: two lines
```stdin
red
blue
```
```stdout
2
```
### Test: empty input
```stdin
```
```stdout
0
```
### Test: empty lines count
```stdin
a


b
```
```stdout
4
```
### Hint
The starter counts every character. Count only when `c` is `'\n'`.

## Exercise: SHOUT
Copy the input to the output with lowercase letters turned into capitals. Do not use any library except `stdio.h`.

```c starter
#include <stdio.h>

int main(void) {
    int c;
    while ((c = getchar()) != EOF) {
        putchar(c);
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int c;
    while ((c = getchar()) != EOF) {
        if (c >= 'a' && c <= 'z') {
            c = c - 'a' + 'A';
        }
        putchar(c);
    }
    return 0;
}
```
### Test: a sentence
```stdin
Hello, world 42!
```
```stdout
HELLO, WORLD 42!
```
### Hint
A letter is lowercase when `c >= 'a' && c <= 'z'`.
### Hint
`c - 'a'` is the letter's position in the alphabet. Add `'A'` to get the capital.

## Exercise: What's in there?
Count vowels (`aeiou`, small or capital), digits and spaces. Print `vowels=… digits=… spaces=…`.

```c starter
#include <stdio.h>

int main(void) {
    int vowels = 0, digits = 0, spaces = 0;
    int c;
    while ((c = getchar()) != EOF) {
    }
    printf("vowels=%d digits=%d spaces=%d\n", vowels, digits, spaces);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int vowels = 0, digits = 0, spaces = 0;
    int c;
    while ((c = getchar()) != EOF) {
        if (c >= '0' && c <= '9') {
            digits++;
        } else if (c == ' ') {
            spaces++;
        } else if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' ||
                   c == 'A' || c == 'E' || c == 'I' || c == 'O' || c == 'U') {
            vowels++;
        }
    }
    printf("vowels=%d digits=%d spaces=%d\n", vowels, digits, spaces);
    return 0;
}
```
### Test: mixed
```stdin
Apples cost 25 cents
```
```stdout
vowels=4 digits=2 spaces=3
```
### Test: nothing
```stdin
```
```stdout
vowels=0 digits=0 spaces=0
```
### Hint
Each character falls in at most one group, so an `if / else if` chain fits.

## Questions
### What does `getchar()` return when the input is finished?
`EOF`.
### Why store it in an `int` and not a `char`?
So that `EOF` stays different from every real character.
### How do you turn the character `'7'` into the number 7?
Subtract `'0'`.
