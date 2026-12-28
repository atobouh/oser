# Arrays
Keep many values of the same kind side by side, and go through them with a loop.

## A row of boxes
`int scores[4] = {90, 72, 85, 60};` makes four `int`s in a row. They are numbered from **0**, so the last is `scores[3]`.

```c run
#include <stdio.h>

int main(void) {
    int scores[4] = {90, 72, 85, 60};
    scores[1] = 100;
    for (int i = 0; i < 4; i++) {
        printf("%d: %d\n", i, scores[i]);
    }
    return 0;
}
```

## C does not check the edges
`scores[4]` compiles, but it reaches past the array into whatever is next to it. The program may print nonsense, crash, or appear to work. Keeping the index inside is **your** job.

## Filling an array from input
Read how many numbers there are, then read each one. Make the array big enough for the most you accept.

```c run {"stdin":"3 8 1 9"}
#include <stdio.h>

int main(void) {
    int n = 0, values[8] = {0};
    scanf("%d", &n);
    for (int i = 0; i < n && i < 8; i++) {
        scanf("%d", &values[i]);
    }
    printf("first is %d, last is %d\n", values[0], values[n - 1]);
    return 0;
}
```

## Passing an array to a function
The function is not given a copy of the whole row, only where it starts. So it needs the length as a second parameter, and if it changes an element, the caller sees it.

## Predict
```c
#include <stdio.h>

void bump(int a[], int n) {
    for (int i = 0; i < n; i++) {
        a[i]++;
    }
}

int main(void) {
    int v[3] = {1, 2, 3};
    bump(v, 2);
    printf("%d %d %d\n", v[0], v[1], v[2]);
    return 0;
}
```
```output
2 3 3
```
The function changed the caller's array, but only the first two elements, because it was told `n` is 2.

## Exercise: Backwards
Read a count `n` (at most 100), then `n` numbers. Print them in reverse order, one per line.

```c starter
#include <stdio.h>

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    for (int i = 0; i < n; i++) {
        printf("%d\n", values[i]);
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    for (int i = n - 1; i >= 0; i--) {
        printf("%d\n", values[i]);
    }
    return 0;
}
```
### Test: four numbers
```stdin
4 1 2 3 4
```
```stdout
4
3
2
1
```
### Test: one number
```stdin
1 7
```
```stdout
7
```
### Hint
The last element is at `n - 1`. Count down to 0, including 0.

## Exercise: Smallest and largest
Read `n`, then `n` numbers (at least one). Print `min=… max=…`.

```c starter
#include <stdio.h>

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    int min = 0, max = 0;
    for (int i = 0; i < n; i++) {
        if (values[i] < min) {
            min = values[i];
        }
        if (values[i] > max) {
            max = values[i];
        }
    }
    printf("min=%d max=%d\n", min, max);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    int min = values[0], max = values[0];
    for (int i = 1; i < n; i++) {
        if (values[i] < min) {
            min = values[i];
        }
        if (values[i] > max) {
            max = values[i];
        }
    }
    printf("min=%d max=%d\n", min, max);
    return 0;
}
```
### Test: all positive
```stdin
3 5 2 9
```
```stdout
min=2 max=9
```
### Test: all negative
```stdin
3 -5 -2 -9
```
```stdout
min=-9 max=-2
```
### Hint
The starter has a bug: it fails when every number is positive, or every number is negative. Why?
### Hint
Start `min` and `max` from a number that is really in the list.

## Exercise: Above average
Read `n`, then `n` numbers. Print how many are greater than the average.

```c starter
#include <stdio.h>

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    printf("0\n");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int n = 0, values[100];
    scanf("%d", &n);
    int sum = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
        sum += values[i];
    }
    double average = (double)sum / n;
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (values[i] > average) {
            count++;
        }
    }
    printf("%d\n", count);
    return 0;
}
```
### Test: two above
```stdin
4 1 2 8 9
```
```stdout
2
```
### Test: average is not whole
```stdin
2 1 2
```
```stdout
1
```
### Test: all equal
```stdin
3 5 5 5
```
```stdout
0
```
### Hint
You need two passes: one to find the average, one to count.
### Hint
`(double)sum / n` keeps the decimals.

## Questions
### What is the index of the last element of `int a[10]`?
9. Indexes start at 0.
### What happens if you read `a[10]` in that array?
It reaches past the end. C does not stop you, and anything can happen.
### Why does a function that takes an array also need its length?
It only receives where the array starts, not how long it is.
