# Variables and maths
Keep values in named boxes, calculate with them, and print the results.

## A variable is a named box
`int age = 30;` makes a box that holds a whole number, calls it `age`, and puts 30 in it. Using `=` again replaces what is inside. In `printf`, `%d` marks where a whole number goes.

```c run
#include <stdio.h>

int main(void) {
    int apples = 5;
    apples = apples + 3;
    printf("I have %d apples.\n", apples);
    return 0;
}
```

## Whole-number division throws the rest away
Between two `int`s, `/` keeps only the whole part and `%` gives the remainder. So `17 / 5` is 3 and `17 % 5` is 2.

```c run
#include <stdio.h>

int main(void) {
    printf("%d pages, %d lines left\n", 130 / 40, 130 % 40);
    return 0;
}
```

## Numbers with a decimal point
`double` holds numbers like 2.5. Print one with `%f`, or `%.2f` for two decimals. A `char` holds one character, printed with `%c`.

```c run
#include <stdio.h>

int main(void) {
    double price = 7.5;
    char currency = '$';
    printf("%c%.2f each, %c%.2f for three\n", currency, price, currency, price * 3);
    return 0;
}
```

## Reading a number
`scanf("%d", &n);` waits for a whole number and stores it in `n`. The `&` means "here is where to put it"; you'll see exactly why in the lesson on pointers. Type the number in the **Input** box.

## Predict
```c
#include <stdio.h>

int main(void) {
    int a = 7;
    int b = a;
    a = 10;
    printf("%d %d %d\n", a, b, a / b);
    return 0;
}
```
```output
10 7 1
```
`b` got a **copy** of 7. Changing `a` later leaves `b` alone. And `10 / 7` keeps only the whole part.

## Exercise: Split the seconds
Read a number of seconds and print it as hours, minutes and seconds, like `1h 2m 5s`.

```c starter
#include <stdio.h>

int main(void) {
    int total = 0;
    scanf("%d", &total);
    // Work out hours, minutes and seconds.
    printf("%ds\n", total);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int total = 0;
    scanf("%d", &total);
    printf("%dh %dm %ds\n", total / 3600, total % 3600 / 60, total % 60);
    return 0;
}
```
### Test: over an hour
```stdin
3725
```
```stdout
1h 2m 5s
```
### Test: under a minute
```stdin
59
```
```stdout
0h 0m 59s
```
### Test: exactly two hours
```stdin
7200
```
```stdout
2h 0m 0s
```
### Hint
There are 3600 seconds in an hour. `total / 3600` is the number of whole hours.
### Hint
`total % 3600` is what's left after the hours. Divide that by 60 for the minutes.

## Exercise: Average of three
Read three whole numbers and print their average with two decimals.

```c starter
#include <stdio.h>

int main(void) {
    int a = 0, b = 0, c = 0;
    scanf("%d %d %d", &a, &b, &c);
    int average = (a + b + c) / 3;
    printf("%d\n", average);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int a = 0, b = 0, c = 0;
    scanf("%d %d %d", &a, &b, &c);
    double average = (a + b + c) / 3.0;
    printf("%.2f\n", average);
    return 0;
}
```
### Test: not a whole number
```stdin
1 2 2
```
```stdout
1.67
```
### Test: whole
```stdin
3 4 5
```
```stdout
4.00
```
### Hint
Dividing by `3` is whole-number division. Dividing by `3.0` keeps the decimals.
### Hint
Store the result in a `double` and print it with `%.2f`.

## Exercise: Swap two boxes
Read two numbers, swap the contents of `a` and `b`, and print them. The `printf` line must stay as it is.

```c starter
#include <stdio.h>

int main(void) {
    int a = 0, b = 0;
    scanf("%d %d", &a, &b);
    // Swap a and b here.
    printf("a=%d b=%d\n", a, b);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int a = 0, b = 0;
    scanf("%d %d", &a, &b);
    int keep = a;
    a = b;
    b = keep;
    printf("a=%d b=%d\n", a, b);
    return 0;
}
```
### Test: swaps
```stdin
3 9
```
```stdout
a=9 b=3
```
### Test: negatives
```stdin
-1 0
```
```stdout
a=0 b=-1
```
### Hint
`a = b;` destroys what was in `a`. Where could you keep it first?

## Questions
### What is `17 / 5` when both are `int`, and what is `17 % 5`?
3 and 2: the whole part and the remainder.
### After `b = a; a = 10;`, does `b` change?
No. `b` holds its own copy of the old value.
### Why print a `double` with `%.2f` and not `%d`?
`%d` is for whole numbers; using it on a `double` prints garbage.
