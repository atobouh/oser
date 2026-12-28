# Linked lists
Chain blocks together with pointers. It is the first real data structure, and the Foundation projects use it.

## A node points at the next
Each **node** holds a value and the address of the next node. The last one holds `NULL`. A pointer called `head` remembers the first.

```c run
#include <stdio.h>

struct node {
    int value;
    struct node *next;
};

int main(void) {
    struct node c = {3, NULL};
    struct node b = {2, &c};
    struct node a = {1, &b};
    for (struct node *p = &a; p != NULL; p = p->next) {
        printf("%d\n", p->value);
    }
    return 0;
}
```

## Adding at the front
Make a node on the heap, aim its `next` at the old first node, then move `head` to it. Watch the arrows change one at a time.

```c run
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

int main(void) {
    struct node *head = NULL;
    for (int i = 1; i <= 3; i++) {
        struct node *n = malloc(sizeof *n);
        n->value = i;
        n->next = head;
        head = n;
    }
    while (head != NULL) {
        struct node *gone = head;
        head = head->next;
        printf("%d\n", gone->value);
        free(gone);
    }
    return 0;
}
```

## Freeing a list
Save `next` **before** you free a node. After `free`, you may not read from it.

## Predict
```c
#include <stdio.h>

struct node {
    int value;
    struct node *next;
};

int main(void) {
    struct node c = {30, NULL};
    struct node b = {20, &c};
    struct node a = {10, &b};
    a.next = a.next->next;
    for (struct node *p = &a; p; p = p->next) {
        printf("%d ", p->value);
    }
    printf("\n");
    return 0;
}
```
```output
10 30 
```
`a` now skips over `b`. Removing a node from a list is just aiming one pointer past it.

## Exercise: Keep the order
Numbers arrive one at a time. Append each to the **end** of the list, so printing gives them in the order they came.

```c starter
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

int main(void) {
    struct node *head = NULL;
    int x = 0;
    while (scanf("%d", &x) == 1) {
        struct node *n = malloc(sizeof *n);
        n->value = x;
        n->next = head;
        head = n;
    }
    for (struct node *p = head; p != NULL; p = p->next) {
        printf("%d\n", p->value);
    }
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

int main(void) {
    struct node *head = NULL, *tail = NULL;
    int x = 0;
    while (scanf("%d", &x) == 1) {
        struct node *n = malloc(sizeof *n);
        if (n == NULL) {
            return 1;
        }
        n->value = x;
        n->next = NULL;
        if (tail == NULL) {
            head = n;
        } else {
            tail->next = n;
        }
        tail = n;
    }
    while (head != NULL) {
        struct node *gone = head;
        printf("%d\n", head->value);
        head = head->next;
        free(gone);
    }
    return 0;
}
```
### Test: in order
```stdin
4 8 15
```
```stdout
4
8
15
```
### Test: one
```stdin
16
```
```stdout
16
```
### Hint
Keep a second pointer, `tail`, at the last node.
### Hint
The first node is special: it is both the head and the tail.

## Exercise: Measure the list
Finish `length` and `sum`.

```c starter
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

int length(const struct node *head) {
    return 0;
}

int sum(const struct node *head) {
    return 0;
}

int main(void) {
    struct node *head = NULL;
    int x = 0;
    while (scanf("%d", &x) == 1) {
        struct node *n = malloc(sizeof *n);
        n->value = x;
        n->next = head;
        head = n;
    }
    printf("%d %d\n", length(head), sum(head));
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

int length(const struct node *head) {
    int n = 0;
    for (const struct node *p = head; p != NULL; p = p->next) {
        n++;
    }
    return n;
}

int sum(const struct node *head) {
    int total = 0;
    for (const struct node *p = head; p != NULL; p = p->next) {
        total += p->value;
    }
    return total;
}

int main(void) {
    struct node *head = NULL;
    int x = 0;
    while (scanf("%d", &x) == 1) {
        struct node *n = malloc(sizeof *n);
        n->value = x;
        n->next = head;
        head = n;
    }
    printf("%d %d\n", length(head), sum(head));
    while (head != NULL) {
        struct node *gone = head;
        head = head->next;
        free(gone);
    }
    return 0;
}
```
### Test: three
```stdin
5 6 7
```
```stdout
3 18
```
### Test: empty list
```stdin
```
```stdout
0 0
```
### Hint
Follow `next` until you reach `NULL`.

## Exercise: Reverse the arrows
Make `reverse` turn every arrow around and return the new head. No new nodes, no arrays.

```c starter
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

struct node *reverse(struct node *head) {
    return head;
}

int main(void) {
    struct node *head = NULL;
    int x = 0;
    while (scanf("%d", &x) == 1) {
        struct node *n = malloc(sizeof *n);
        n->value = x;
        n->next = head;
        head = n;
    }
    head = reverse(head);
    for (struct node *p = head; p != NULL; p = p->next) {
        printf("%d\n", p->value);
    }
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

struct node *reverse(struct node *head) {
    struct node *done = NULL;
    while (head != NULL) {
        struct node *rest = head->next;
        head->next = done;
        done = head;
        head = rest;
    }
    return done;
}

int main(void) {
    struct node *head = NULL;
    int x = 0;
    while (scanf("%d", &x) == 1) {
        struct node *n = malloc(sizeof *n);
        n->value = x;
        n->next = head;
        head = n;
    }
    head = reverse(head);
    while (head != NULL) {
        struct node *gone = head;
        printf("%d\n", head->value);
        head = head->next;
        free(gone);
    }
    return 0;
}
```
### Test: three
```stdin
1 2 3
```
```stdout
1
2
3
```
### Test: one
```stdin
9
```
```stdout
9
```
### Hint
Take nodes off the old list one by one and put each at the front of a new one.
### Hint
Save `head->next` before you change it.

## Questions
### What marks the end of a linked list?
A `next` that is `NULL`.
### Why save `next` before freeing a node?
After `free` you may not read the node.
### What can a list do cheaply that an array cannot?
Insert or remove in the middle by changing pointers, without moving everything.
