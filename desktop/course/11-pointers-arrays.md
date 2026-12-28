# Pointers and arrays
An array's name is where its first element lives. Once you see that, strings and `argv` make sense.

## Arrays and pointers
In most places, the name `a` means `&a[0]`. So a function taking `int *p` can receive an array, and `p[2]` works just like `a[2]`.

## Pointer arithmetic
`p + 1` is the address of the **next element**, not the next byte. So `a[i]` and `*(a + i)` are the same thing, and `p++` moves a pointer along the array.

```c run
#include <stdio.h>

int main(void) {
    int marks[4] = {3, 1, 4, 1};
    int *p = marks;
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        sum += *p;
        p++;
    }
    printf("%d\n", sum);
    return 0;
}
```

## Walking a string
A `char *` pointing at a string can walk it until the zero. This is how much of the C library is written.

```c run
#include <stdio.h>

int main(void) {
    const char *s = "walk";
    while (*s != '\0') {
        printf("%s\n", s);
        s++;
    }
    return 0;
}
```

`argv` is an array of such pointers, which is why its type is `char *argv[]`.

## Predict
```c
#include <stdio.h>

int main(void) {
    int a[] = {10, 20, 30, 40};
    int *p = a + 1;
    printf("%d %d %d\n", *p, p[2], *p + 2);
    return 0;
}
```
```output
20 40 22
```
`p` points at the second element. `p[2]` is two further on. `*p + 2` adds 2 to the value, not to the address.

## Exercise: Sum without indexes
Write `total`, which adds the numbers from `start` up to, but not including, `end`.

```c starter
#include <stdio.h>

int total(const int *start, const int *end) {
    return *start;
}

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    printf("%d\n", total(values, values + n));
    return 0;
}
```
```c solution
#include <stdio.h>

int total(const int *start, const int *end) {
    int sum = 0;
    for (const int *p = start; p < end; p++) {
        sum += *p;
    }
    return sum;
}

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    printf("%d\n", total(values, values + n));
    return 0;
}
```
### Test: three
```stdin
3 4 5 6
```
```stdout
15
```
### Test: one
```stdin
1 9
```
```stdout
9
```
### Hint
Move a pointer from `start` while it is below `end`.

## Exercise: Your own strcpy
Finish `copy`, which copies the string at `from` into `to`, including the closing zero.

```c starter
#include <stdio.h>

void copy(char *to, const char *from) {
    *to = *from;
}

int main(void) {
    char word[100] = "", twin[100] = "xxxxxxxxxxxxxxxxxxxx";
    scanf("%99s", word);
    copy(twin, word);
    printf("%s\n", twin);
    return 0;
}
```
```c solution
#include <stdio.h>

void copy(char *to, const char *from) {
    while (*from != '\0') {
        *to = *from;
        to++;
        from++;
    }
    *to = '\0';
}

int main(void) {
    char word[100] = "", twin[100] = "xxxxxxxxxxxxxxxxxxxx";
    scanf("%99s", word);
    copy(twin, word);
    printf("%s\n", twin);
    return 0;
}
```
### Test: a word
```stdin
pointer
```
```stdout
pointer
```
### Test: short word
```stdin
a
```
```stdout
a
```
### Hint
Copy one character, move both pointers, repeat until you reach the zero.
### Hint
The zero itself must be written too, or `twin` keeps its old `x`s.

## Exercise: Reverse in place
Reverse the array inside `reverse`, without a second array.

```c starter
#include <stdio.h>

void reverse(int *values, int n) {
    int *left = values;
    int *right = values + n - 1;
}

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    reverse(values, n);
    for (int i = 0; i < n; i++) {
        printf("%d\n", values[i]);
    }
    return 0;
}
```
```c solution
#include <stdio.h>

void reverse(int *values, int n) {
    int *left = values;
    int *right = values + n - 1;
    while (left < right) {
        int keep = *left;
        *left = *right;
        *right = keep;
        left++;
        right--;
    }
}

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    reverse(values, n);
    for (int i = 0; i < n; i++) {
        printf("%d\n", values[i]);
    }
    return 0;
}
```
### Test: odd count
```stdin
3 1 2 3
```
```stdout
3
2
1
```
### Test: even count
```stdin
4 5 6 7 8
```
```stdout
8
7
6
5
```
### Hint
Swap what `left` and `right` point at, then move them toward each other.

## Questions
### What is `a[i]` in pointer form?
`*(a + i)`.
### `p` is an `int *`. How far does `p + 1` move?
One `int` further, usually 4 bytes.
### How does a function know where a string ends?
By finding the zero character.
