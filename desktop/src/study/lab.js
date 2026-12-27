// Programs to open in the Lab. Each keeps its own file, so edits stay.
export const PROGRAMS = [
  { id: "lab-1", name: "Yours", code: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    return 0;
}
` },
  { id: "lab-2", name: "Pointers", code: `#include <stdio.h>

int main(void) {
    int x = 42;
    int *p = &x;
    *p = 100;
    printf("%d\\n", x);
    return 0;
}
` },
  { id: "lab-3", name: "Swap", code: `#include <stdio.h>

void swap(int *a, int *b) {
    int keep = *a;
    *a = *b;
    *b = keep;
}

int main(void) {
    int left = 1;
    int right = 2;
    swap(&left, &right);
    printf("%d %d\\n", left, right);
    return 0;
}
` },
  { id: "lab-4", name: "Arrays", code: `#include <stdio.h>

int main(void) {
    int marks[4] = {3, 1, 4, 1};
    int *p = marks;
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        sum += *p;
        p++;
    }
    printf("%d\\n", sum);
    return 0;
}
` },
  { id: "lab-5", name: "Linked list", code: `#include <stdio.h>
#include <stdlib.h>

struct node {
    int value;
    struct node *next;
};

int main(void) {
    struct node *head = NULL;
    for (int i = 1; i <= 3; i++) {
        struct node *n = malloc(sizeof *n);
        n->value = i * 10;
        n->next = head;
        head = n;
    }
    while (head) {
        struct node *gone = head;
        head = head->next;
        printf("%d\\n", gone->value);
        free(gone);
    }
    return 0;
}
` },
  { id: "lab-6", name: "Recursion", code: `#include <stdio.h>

int factorial(int n) {
    if (n <= 1) return 1;
    int rest = factorial(n - 1);
    return n * rest;
}

int main(void) {
    int answer = factorial(4);
    printf("%d\\n", answer);
    return 0;
}
` },
];
