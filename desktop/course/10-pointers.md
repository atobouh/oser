# Pointers
The idea that makes C what it is. Watch every example run: the arrows are the lesson.

## Every variable lives somewhere
Memory is a very long row of bytes, each with a number: its **address**. `&x` means "the address of `x`".

## A pointer is a variable that holds an address
`int *p = &x;` makes `p` hold the address of `x`. We say `p` **points at** `x`. Then `*p` means "the thing at that address": reading it reads `x`, and writing it writes `x`.

```c run
#include <stdio.h>

int main(void) {
    int x = 42;
    int *p = &x;
    printf("%d\n", *p);
    *p = 100;
    printf("%d\n", x);
    return 0;
}
```

## Why it matters: changing the caller's variable
A function only gets copies. Give it a copy of an **address**, and it can reach the original. That is why `scanf` needs `&n`.

```c run
#include <stdio.h>

void reset(int *p) {
    *p = 0;
}

int main(void) {
    int score = 50;
    reset(&score);
    printf("%d\n", score);
    return 0;
}
```

## NULL points nowhere
`NULL` is the value for "no address". Using `*p` when `p` is `NULL` crashes the program. Check before you follow a pointer that might be empty.

## Predict
```c
#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    int *p = &a;
    *p = 10;
    p = &b;
    *p = *p + a;
    printf("%d %d\n", a, b);
    return 0;
}
```
```output
10 12
```
First `p` points at `a`, so `a` becomes 10. Then `p` is aimed at `b`, and `b` becomes 2 + 10.

## Exercise: A swap that works
Finish `swap` so that it really swaps the two variables in `main`.

```c starter
#include <stdio.h>

void swap(int *a, int *b) {
    int *keep = a;
    a = b;
    b = keep;
}

int main(void) {
    int x = 0, y = 0;
    scanf("%d %d", &x, &y);
    swap(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}
```
```c solution
#include <stdio.h>

void swap(int *a, int *b) {
    int keep = *a;
    *a = *b;
    *b = keep;
}

int main(void) {
    int x = 0, y = 0;
    scanf("%d %d", &x, &y);
    swap(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}
```
### Test: swaps
```stdin
1 2
```
```stdout
2 1
```
### Test: negatives
```stdin
-7 30
```
```stdout
30 -7
```
### Hint
Step through the starter. It swaps the arrows inside `swap`, not the numbers in `main`.
### Hint
Work with `*a` and `*b`, and keep one **number** aside.

## Exercise: Two answers at once
A function returns only one value. Make `min_max` report both through pointers.

```c starter
#include <stdio.h>

void min_max(const int values[], int n, int *min, int *max) {
    *min = 0;
    *max = 0;
}

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    int low, high;
    min_max(values, n, &low, &high);
    printf("%d %d\n", low, high);
    return 0;
}
```
```c solution
#include <stdio.h>

void min_max(const int values[], int n, int *min, int *max) {
    *min = values[0];
    *max = values[0];
    for (int i = 1; i < n; i++) {
        if (values[i] < *min) {
            *min = values[i];
        }
        if (values[i] > *max) {
            *max = values[i];
        }
    }
}

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    int low, high;
    min_max(values, n, &low, &high);
    printf("%d %d\n", low, high);
    return 0;
}
```
### Test: several
```stdin
4 7 2 9 4
```
```stdout
2 9
```
### Test: one
```stdin
1 -5
```
```stdout
-5 -5
```
### Hint
Inside the function, `*min` is `low` in `main`.

## Exercise: Divide safely
Make `divide` store the quotient in `*result` and return 1. If `b` is 0, return 0 and store nothing.

```c starter
#include <stdio.h>

int divide(int a, int b, int *result) {
    return 0;
}

int main(void) {
    int a = 0, b = 0, q = 0;
    scanf("%d %d", &a, &b);
    if (divide(a, b, &q)) {
        printf("%d\n", q);
    } else {
        printf("cannot divide\n");
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int divide(int a, int b, int *result) {
    if (b == 0) {
        return 0;
    }
    *result = a / b;
    return 1;
}

int main(void) {
    int a = 0, b = 0, q = 0;
    scanf("%d %d", &a, &b);
    if (divide(a, b, &q)) {
        printf("%d\n", q);
    } else {
        printf("cannot divide\n");
    }
    return 0;
}
```
### Test: divides
```stdin
20 4
```
```stdout
5
```
### Test: by zero
```stdin
1 0
```
```stdout
cannot divide
```
### Hint
This is the usual C shape: the return value says whether it worked, a pointer carries the answer.

## Questions
### What do `&x` and `*p` mean?
`&x` is the address of `x`. `*p` is the thing at the address held in `p`.
### Why does `scanf` take `&n`?
It needs to know where to write; a copy of `n` would be useless to it.
### What happens if you follow a `NULL` pointer?
The program crashes.
