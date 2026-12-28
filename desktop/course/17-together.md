# Putting it together
Three small programs that use everything. Finish them and you are ready for the Foundation projects.

## Plan before you type
Say what comes in and what goes out. Choose how to keep the data: an array, a struct, a list. Write one function at a time, run it, then the next.

## When it goes wrong
Make the input as small as you can while it still fails. Press **Step through** and watch for the first line where memory is not what you expected. That line, or the one before, holds the bug.

## Function pointers
A pointer can also hold the address of a function, so you can choose what to run while the program runs. The command tools in the Foundation use this.

```c run
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int times(int a, int b) {
    return a * b;
}

int main(void) {
    int (*op)(int, int) = add;
    printf("%d\n", op(3, 4));
    op = times;
    printf("%d\n", op(3, 4));
    return 0;
}
```

## Predict
```c
#include <stdio.h>

int main(void) {
    int stack[8];
    int top = 0;
    stack[top++] = 5;
    stack[top++] = 6;
    int b = stack[--top];
    int a = stack[--top];
    stack[top++] = a * b;
    printf("%d %d\n", stack[0], top);
    return 0;
}
```
```output
30 1
```
A **stack**: push with `stack[top++]`, pop with `stack[--top]`. Two values went in, were replaced by one.

## Exercise: Calculator
Read an expression in postfix form, such as `3 4 + 2 *` which means (3 + 4) × 2. Operators are `+`, `-` and `*`. Print the result.

```c starter
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int stack[100];
    int top = 0;
    char word[32];
    while (scanf("%31s", word) == 1) {
        stack[top++] = atoi(word);
    }
    printf("%d\n", top ? stack[top - 1] : 0);
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int stack[100];
    int top = 0;
    char word[32];
    while (scanf("%31s", word) == 1) {
        if (strcmp(word, "+") == 0 || strcmp(word, "-") == 0 || strcmp(word, "*") == 0) {
            int b = stack[--top];
            int a = stack[--top];
            stack[top++] = word[0] == '+' ? a + b : word[0] == '-' ? a - b : a * b;
        } else {
            stack[top++] = atoi(word);
        }
    }
    printf("%d\n", top ? stack[top - 1] : 0);
    return 0;
}
```
### Test: add then multiply
```stdin
3 4 + 2 *
```
```stdout
14
```
### Test: subtraction order
```stdin
10 3 -
```
```stdout
7
```
### Test: negative numbers
```stdin
-5 2 *
```
```stdout
-10
```
### Hint
A number is pushed. An operator pops two, and pushes the answer.
### Hint
The first value popped is the **right** side: for `10 3 -` it is 3. Compare whole words with `strcmp`, so that `-5` is still a number.

## Exercise: Word frequency
Count how often each word appears, and print `word count` in the order the words first appeared. There are at most 100 different words.

```c starter
#include <stdio.h>
#include <string.h>

struct entry {
    char word[32];
    int count;
};

int main(void) {
    struct entry seen[100];
    int size = 0;
    char word[32];
    while (scanf("%31s", word) == 1) {
        printf("%s 1\n", word);
    }
    return 0;
}
```
```c solution
#include <stdio.h>
#include <string.h>

struct entry {
    char word[32];
    int count;
};

int main(void) {
    struct entry seen[100];
    int size = 0;
    char word[32];
    while (scanf("%31s", word) == 1) {
        int i = 0;
        while (i < size && strcmp(seen[i].word, word) != 0) {
            i++;
        }
        if (i == size) {
            strcpy(seen[size].word, word);
            seen[size].count = 0;
            size++;
        }
        seen[i].count++;
    }
    for (int i = 0; i < size; i++) {
        printf("%s %d\n", seen[i].word, seen[i].count);
    }
    return 0;
}
```
### Test: repeats
```stdin
to be or not to be
```
```stdout
to 2
be 2
or 1
not 1
```
### Test: one word three times
```stdin
go go go
```
```stdout
go 3
```
### Hint
For each word, look for it among the ones you have.
### Hint
If it isn't there, add it with a count of 0. Then add one to its count.

## Exercise: A tiny database
Read commands until the input ends: `set KEY VALUE` stores a number, `get KEY` prints it or `missing`, `del KEY` removes it. Keep the data in a linked list and free everything you allocate.

```c starter
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct item {
    char key[32];
    int value;
    struct item *next;
};

int main(void) {
    struct item *head = NULL;
    char command[8], key[32];
    while (scanf("%7s %31s", command, key) == 2) {
        if (strcmp(command, "get") == 0) {
            printf("missing\n");
        }
    }
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct item {
    char key[32];
    int value;
    struct item *next;
};

// Returns the link that points at the item, or the last link if there is none.
struct item **find(struct item **link, const char *key) {
    while (*link != NULL && strcmp((*link)->key, key) != 0) {
        link = &(*link)->next;
    }
    return link;
}

int main(void) {
    struct item *head = NULL;
    char command[8], key[32];
    while (scanf("%7s %31s", command, key) == 2) {
        struct item **link = find(&head, key);
        if (strcmp(command, "set") == 0) {
            int value = 0;
            scanf("%d", &value);
            if (*link == NULL) {
                struct item *n = malloc(sizeof *n);
                if (n == NULL) {
                    return 1;
                }
                strcpy(n->key, key);
                n->next = NULL;
                *link = n;
            }
            (*link)->value = value;
        } else if (strcmp(command, "get") == 0) {
            if (*link != NULL) {
                printf("%d\n", (*link)->value);
            } else {
                printf("missing\n");
            }
        } else if (*link != NULL) {
            struct item *gone = *link;
            *link = gone->next;
            free(gone);
        }
    }
    while (head != NULL) {
        struct item *gone = head;
        head = head->next;
        free(gone);
    }
    return 0;
}
```
### Test: set and get
```stdin
set apples 3
get apples
get pears
```
```stdout
3
missing
```
### Test: overwrite
```stdin
set a 1
set a 2
get a
```
```stdout
2
```
### Test: delete the middle
```stdin
set a 1
set b 2
set c 3
del b
get a
get b
get c
```
```stdout
1
missing
3
```
### Hint
Start with `set` and `get`. Remember that `set` has a third word to read.
### Hint
To delete, you need the pointer that points **at** the item: either `head` or the previous item's `next`.

## Questions
### How do you push and pop with an array and a count `top`?
Push: `a[top++] = x`. Pop: `x = a[--top]`.
### Where do you start looking when a program misbehaves?
At the smallest input that fails, stepping to the first line where memory surprises you.
### What should happen to memory you allocated before the program ends?
Its owner frees it.
