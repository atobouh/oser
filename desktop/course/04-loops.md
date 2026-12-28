# Loops
Do something many times without writing it many times.

## while: repeat as long as a test holds
The test is checked before every turn. Something inside must eventually make it false, or the loop never ends.

```c run
#include <stdio.h>

int main(void) {
    int n = 3;
    while (n > 0) {
        printf("%d...\n", n);
        n = n - 1;
    }
    printf("go\n");
    return 0;
}
```

## for: counting in one line
`for (start; test; step)` puts the three parts of counting together. `i++` means "add one to `i`".

```c run
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) {
        printf("%d squared is %d\n", i, i * i);
    }
    return 0;
}
```

## Building up an answer
Start a variable **before** the loop, change it on every turn, use it after. `sum += i` is short for `sum = sum + i`.

```c run
#include <stdio.h>

int main(void) {
    int product = 1;
    for (int i = 2; i <= 5; i++) {
        product *= i;
    }
    printf("%d\n", product);
    return 0;
}
```

## Predict
```c
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 0; i < 4; i++) {
        total += i;
    }
    printf("%d\n", total);
    return 0;
}
```
```output
6
```
`i < 4` starting at 0 gives 0, 1, 2, 3. Four turns, and 4 itself is never added.

## Exercise: Add up to n
Read `n` and print 1 + 2 + … + n.

```c starter
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    int sum = 0;
    // Add every number from 1 to n.
    printf("%d\n", sum);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    int sum = 0;
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    printf("%d\n", sum);
    return 0;
}
```
### Test: ten
```stdin
10
```
```stdout
55
```
### Test: one
```stdin
1
```
```stdout
1
```
### Test: zero
```stdin
0
```
```stdout
0
```
### Hint
Loop with `i` from 1 up to and including `n`.

## Exercise: FizzBuzz
Read `n`. For each number from 1 to `n`, print `Fizz` if it divides by 3, `Buzz` if by 5, `FizzBuzz` if by both, and otherwise the number.

```c starter
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        printf("%d\n", i);
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) {
            printf("FizzBuzz\n");
        } else if (i % 3 == 0) {
            printf("Fizz\n");
        } else if (i % 5 == 0) {
            printf("Buzz\n");
        } else {
            printf("%d\n", i);
        }
    }
    return 0;
}
```
### Test: up to five
```stdin
5
```
```stdout
1
2
Fizz
4
Buzz
```
### Test: reaches FizzBuzz
```stdin
15
```
```stdout
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```
### Hint
Check the "both" case first. If you check 3 first, 15 prints only `Fizz`.

## Exercise: Draw a triangle
Read `n` and draw a triangle of stars `n` rows tall. For 3:

```text
*
**
***
```

```c starter
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        printf("*\n");
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int i = 0; i < row; i++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
```
### Test: three rows
```stdin
3
```
```stdout
*
**
***
```
### Test: five rows
```stdin
5
```
```stdout
*
**
***
****
*****
```
### Hint
Row number `row` has `row` stars. That is a loop inside your loop.
### Hint
The inner loop prints one `*` without `\n`. Print the `\n` after it.

## Questions
### How many times does `for (int i = 0; i < 4; i++)` run its body?
Four times, with `i` equal to 0, 1, 2 and 3.
### What makes a `while` loop never end?
Nothing inside it ever makes the test false.
### Where do you declare a running total?
Before the loop, so it keeps its value from one turn to the next.
