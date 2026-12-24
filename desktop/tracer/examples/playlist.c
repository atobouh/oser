#include <stdio.h>
#include <stdlib.h>

struct song {
    const char *title;
    struct song *next;
};

static struct song *push(struct song *head, const char *title) {
    struct song *s = malloc(sizeof *s);
    s->title = title;
    s->next = head;
    return s;
}

int main(void) {
    struct song *head = NULL;
    head = push(head, "outro");
    head = push(head, "bridge");
    head = push(head, "intro");

    struct song *last = head->next->next;
    head->next->next = NULL;
    last->next = head;
    head = last;

    while (head) {
        puts(head->title);
        struct song *gone = head;
        head = head->next;
        free(gone);
    }
    return 0;
}
