# The heap
Ask for memory while the program runs, as much as the input needs, and give it back.

## Stack and heap
Local variables live on the **stack** and vanish when their function returns. Memory from `malloc` lives on the **heap** and stays until you `free` it.

## malloc and free
`malloc(n)` gives you the address of `n` fresh bytes, or `NULL` if there is none. The bytes hold leftovers, so write before you read. `sizeof *p` is the size of one thing `p` points at.

```c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 4;
    int *squares = malloc(n * sizeof *squares);
    if (squares == NULL) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        squares[i] = i * i;
    }
    printf("%d\n", squares[n - 1]);
    free(squares);
    return 0;
}
```

## The three classic mistakes
Forgetting to `free` (a **leak**). Using memory after freeing it (**use after free**). Freeing it twice. The rule: every `malloc` has one owner, and the owner frees it exactly once.

## Growing with realloc
`realloc(p, size)` gives a block of the new size with the old contents. The block may **move**, so keep the address it returns, and check it for `NULL` before you overwrite the old pointer.

```c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *list = malloc(2 * sizeof *list);
    list[0] = 1;
    list[1] = 2;
    int *bigger = realloc(list, 4 * sizeof *list);
    if (bigger == NULL) {
        free(list);
        return 1;
    }
    list = bigger;
    list[2] = 3;
    printf("%d %d %d\n", list[0], list[1], list[2]);
    free(list);
    return 0;
}
```

## Predict
```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *a = malloc(sizeof *a);
    *a = 5;
    int *b = a;
    *b = 8;
    printf("%d\n", *a);
    free(a);
    return 0;
}
```
```output
8
```
`b = a` copies the address, not the box. Both pointers reach the same block, and after `free(a)` neither may be used.

## Exercise: As many as you say
Read `n` (it can be large), then `n` numbers, into memory from `malloc`. Print their sum, then free the memory.

```c starter
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    printf("0\n");
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 0;
    scanf("%d", &n);
    int *values = malloc(n * sizeof *values);
    if (values == NULL && n > 0) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &values[i]);
    }
    long sum = 0;
    for (int i = 0; i < n; i++) {
        sum += values[i];
    }
    printf("%ld\n", sum);
    free(values);
    return 0;
}
```
### Test: a few
```stdin
3 10 20 30
```
```stdout
60
```
### Test: none
```stdin
0
```
```stdout
0
```
### Hint
`malloc(n * sizeof *values)` makes room for `n` numbers.

## Exercise: Your own strdup
Make `duplicate` return a new copy of a string, on the heap.

```c starter
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *duplicate(const char *s) {
    return NULL;
}

int main(void) {
    char word[100] = "";
    scanf("%99s", word);
    char *copy = duplicate(word);
    if (copy == NULL) {
        printf("no copy\n");
        return 0;
    }
    word[0] = '?';
    printf("%s %s\n", word, copy);
    free(copy);
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *duplicate(const char *s) {
    char *copy = malloc(strlen(s) + 1);
    if (copy != NULL) {
        strcpy(copy, s);
    }
    return copy;
}

int main(void) {
    char word[100] = "";
    scanf("%99s", word);
    char *copy = duplicate(word);
    if (copy == NULL) {
        printf("no copy\n");
        return 0;
    }
    word[0] = '?';
    printf("%s %s\n", word, copy);
    free(copy);
    return 0;
}
```
### Test: copies
```stdin
apple
```
```stdout
?pple apple
```
### Hint
How many bytes does the copy need? Don't forget the zero.
### Hint
`malloc(strlen(s) + 1)`, then copy into it.

## Exercise: Read until the end
You don't know how many numbers are coming. Grow the array with `realloc`, then print them in reverse.

```c starter
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int values[4];
    int count = 0, x = 0;
    while (count < 4 && scanf("%d", &x) == 1) {
        values[count++] = x;
    }
    for (int i = count - 1; i >= 0; i--) {
        printf("%d\n", values[i]);
    }
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *values = NULL;
    int count = 0, room = 0, x = 0;
    while (scanf("%d", &x) == 1) {
        if (count == room) {
            room = room ? room * 2 : 4;
            int *bigger = realloc(values, room * sizeof *values);
            if (bigger == NULL) {
                free(values);
                return 1;
            }
            values = bigger;
        }
        values[count++] = x;
    }
    for (int i = count - 1; i >= 0; i--) {
        printf("%d\n", values[i]);
    }
    free(values);
    return 0;
}
```
### Test: six numbers
```stdin
1 2 3 4 5 6
```
```stdout
6
5
4
3
2
1
```
### Test: nothing
```stdin
```
```stdout
```
### Hint
Keep two numbers: how many you have, and how much room there is.
### Hint
When they are equal, double the room with `realloc`. `realloc(NULL, size)` works like `malloc`.

## Questions
### When does memory from `malloc` go away?
When you `free` it, or when the program ends.
### Why is `a` not safe to use after `free(a)`?
The block may already be given to something else.
### Why keep `realloc`'s result in a second pointer first?
If it returns `NULL`, you would otherwise lose the only address of the old block.
