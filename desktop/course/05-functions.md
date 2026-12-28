# Functions
Give a piece of work a name, so you can write it once and use it anywhere.

## A function takes values and gives one back
`int twice(int x)` takes an `int`, calls it `x`, and returns an `int`. `return` ends the function and hands the value to whoever called it. Write a function **above** the code that uses it.

```c run
#include <stdio.h>

int twice(int x) {
    return x * 2;
}

int main(void) {
    int a = twice(4);
    printf("%d %d\n", a, twice(a));
    return 0;
}
```

## The function gets copies
What you pass in is copied. Changing the parameter does not change the caller's variable. Watch this one run and look at the two boxes named `n`.

```c run
#include <stdio.h>

void reset(int n) {
    n = 0;
    printf("inside: %d\n", n);
}

int main(void) {
    int n = 5;
    reset(n);
    printf("outside: %d\n", n);
    return 0;
}
```

## void means "nothing to give back"
A `void` function does something, such as printing, and returns no value.

## A function can call itself
This is **recursion**. Each call gets its own parameters, and there must be a case that stops.

```c run
#include <stdio.h>

int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

int main(void) {
    printf("%d\n", factorial(4));
    return 0;
}
```

## Predict
```c
#include <stdio.h>

int add_one(int x) {
    x = x + 1;
    return x;
}

int main(void) {
    int x = 10;
    int y = add_one(x);
    printf("%d %d\n", x, y);
    return 0;
}
```
```output
10 11
```
`add_one` changed its own copy and returned it. The `x` in `main` is a different box.

## Exercise: Primes
Finish `is_prime`, which returns 1 if `n` is prime and 0 if not. The program prints every prime up to the number it reads.

```c starter
#include <stdio.h>

int is_prime(int n) {
    return n > 0;
}

int main(void) {
    int limit = 0;
    scanf("%d", &limit);
    for (int i = 1; i <= limit; i++) {
        if (is_prime(i)) {
            printf("%d\n", i);
        }
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int is_prime(int n) {
    if (n < 2) {
        return 0;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return 0;
        }
    }
    return 1;
}

int main(void) {
    int limit = 0;
    scanf("%d", &limit);
    for (int i = 1; i <= limit; i++) {
        if (is_prime(i)) {
            printf("%d\n", i);
        }
    }
    return 0;
}
```
### Test: up to ten
```stdin
10
```
```stdout
2
3
5
7
```
### Test: squares are not prime
```stdin
25
```
```stdout
2
3
5
7
11
13
17
19
23
```
### Test: nothing below two
```stdin
1
```
```stdout
```
### Hint
A number below 2 is not prime. Otherwise, look for any `d` from 2 upward that divides it.
### Hint
As soon as `n % d == 0`, `return 0`. If the loop finishes without finding one, `return 1`.

## Exercise: Power
Write `power(base, exponent)` using a loop. The exponent is 0 or more.

```c starter
#include <stdio.h>

int power(int base, int exponent) {
    return base * exponent;
}

int main(void) {
    int b = 0, e = 0;
    scanf("%d %d", &b, &e);
    printf("%d\n", power(b, e));
    return 0;
}
```
```c solution
#include <stdio.h>

int power(int base, int exponent) {
    int result = 1;
    for (int i = 0; i < exponent; i++) {
        result *= base;
    }
    return result;
}

int main(void) {
    int b = 0, e = 0;
    scanf("%d %d", &b, &e);
    printf("%d\n", power(b, e));
    return 0;
}
```
### Test: two to the tenth
```stdin
2 10
```
```stdout
1024
```
### Test: to the zero
```stdin
7 0
```
```stdout
1
```
### Test: negative base
```stdin
-3 3
```
```stdout
-27
```
### Hint
Start with 1 and multiply by `base`, `exponent` times.

## Exercise: Greatest common divisor
Write `gcd(a, b)` with recursion: if `b` is 0 the answer is `a`; otherwise it is `gcd(b, a % b)`.

```c starter
#include <stdio.h>

int gcd(int a, int b) {
    return b;
}

int main(void) {
    int a = 0, b = 0;
    scanf("%d %d", &a, &b);
    printf("%d\n", gcd(a, b));
    return 0;
}
```
```c solution
#include <stdio.h>

int gcd(int a, int b) {
    if (b == 0) {
        return a;
    }
    return gcd(b, a % b);
}

int main(void) {
    int a = 0, b = 0;
    scanf("%d %d", &a, &b);
    printf("%d\n", gcd(a, b));
    return 0;
}
```
### Test: share a factor
```stdin
48 18
```
```stdout
6
```
### Test: no common factor
```stdin
17 5
```
```stdout
1
```
### Test: one is zero
```stdin
9 0
```
```stdout
9
```
### Hint
The rule in the task is the whole function: one `if`, two `return`s.

## Questions
### A function changes its `int` parameter. Does the caller's variable change?
No. The function received a copy.
### What does `void` mean before a function's name?
It returns no value.
### What must every recursive function have?
A case that returns without calling itself again.
