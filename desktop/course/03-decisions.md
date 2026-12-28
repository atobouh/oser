# Making decisions
Make your program choose what to do with `if` and `else`.

## if runs a block only when the test is true
The test goes in parentheses, the lines to run in braces. `else` covers the other case.

```c run {"stdin":"15"}
#include <stdio.h>

int main(void) {
    int age = 0;
    scanf("%d", &age);
    if (age >= 18) {
        printf("adult\n");
    } else {
        printf("minor\n");
    }
    return 0;
}
```

## Comparing and combining
`==` equal, `!=` different, `<`, `>`, `<=`, `>=`. Join tests with `&&` (and), `||` (or), and flip one with `!` (not). In C, 0 means false and anything else means true.

One `=` **stores** a value. Two `==` **compare**. Mixing them up is the most famous C bug.

## Chains
`else if` tests another condition only when the ones above were false. The first true one wins, and the rest are skipped.

```c run {"stdin":"72"}
#include <stdio.h>

int main(void) {
    int score = 0;
    scanf("%d", &score);
    if (score >= 90) {
        printf("A\n");
    } else if (score >= 70) {
        printf("B\n");
    } else {
        printf("C\n");
    }
    return 0;
}
```

## Predict
```c
#include <stdio.h>

int main(void) {
    int x = 5;
    if (x > 3) {
        printf("big ");
    }
    if (x > 4) {
        printf("bigger ");
    } else if (x > 1) {
        printf("medium ");
    }
    printf("done\n");
    return 0;
}
```
```output
big bigger done
```
The two `if`s are separate, so both are tested. The `else if` is skipped because the test just above it was true.

## Exercise: Even or odd
Read a number and print `even` or `odd`.

```c starter
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    printf("even\n");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    if (n % 2 == 0) {
        printf("even\n");
    } else {
        printf("odd\n");
    }
    return 0;
}
```
### Test: even
```stdin
8
```
```stdout
even
```
### Test: odd
```stdin
7
```
```stdout
odd
```
### Test: negative odd
```stdin
-3
```
```stdout
odd
```
### Hint
An even number leaves no remainder when divided by 2.
### Hint
Test for `n % 2 == 0`, not for `== 1`: the remainder of a negative odd number is -1.

## Exercise: Largest of three
Read three numbers and print the largest.

```c starter
#include <stdio.h>

int main(void) {
    int a = 0, b = 0, c = 0;
    scanf("%d %d %d", &a, &b, &c);
    printf("%d\n", a);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int a = 0, b = 0, c = 0;
    scanf("%d %d %d", &a, &b, &c);
    int best = a;
    if (b > best) {
        best = b;
    }
    if (c > best) {
        best = c;
    }
    printf("%d\n", best);
    return 0;
}
```
### Test: last is largest
```stdin
1 2 3
```
```stdout
3
```
### Test: middle is largest
```stdin
4 9 2
```
```stdout
9
```
### Test: all negative
```stdin
-5 -2 -9
```
```stdout
-2
```
### Hint
Keep a variable `best` that starts as `a`.
### Hint
Compare `best` with `b`, and replace it if `b` is larger. Then do the same with `c`.

## Exercise: Leap year
A year is a leap year if it divides by 4, except centuries, which must divide by 400. Read a year and print `leap` or `common`.

```c starter
#include <stdio.h>

int main(void) {
    int year = 0;
    scanf("%d", &year);
    if (year % 4 == 0) {
        printf("leap\n");
    } else {
        printf("common\n");
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int year = 0;
    scanf("%d", &year);
    if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) {
        printf("leap\n");
    } else {
        printf("common\n");
    }
    return 0;
}
```
### Test: ordinary leap year
```stdin
2024
```
```stdout
leap
```
### Test: century
```stdin
1900
```
```stdout
common
```
### Test: fourth century
```stdin
2000
```
```stdout
leap
```
### Test: ordinary year
```stdin
2025
```
```stdout
common
```
### Hint
Say it in words first: "divides by 4 and not by 100, or divides by 400".
### Hint
`&&` is "and", `||` is "or". Put parentheses around the "and" part.

## Questions
### What is the difference between `=` and `==`?
`=` stores a value. `==` asks whether two values are equal.
### In an `if / else if / else` chain, how many blocks can run?
Exactly one: the first whose test is true, or the `else`.
### Which number does C treat as false?
0. Every other value counts as true.
