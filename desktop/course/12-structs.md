# Structs
Group values that belong together into one new kind of thing.

## Your own type
A `struct` is a box with named compartments, called **fields**. Reach a field with a dot.

```c run
#include <stdio.h>

struct player {
    char name[20];
    int score;
};

int main(void) {
    struct player p = {"Gabe", 10};
    p.score += 5;
    printf("%s: %d\n", p.name, p.score);
    return 0;
}
```

## Copies, and pointers to structs
Assigning or passing a struct copies the whole thing. To change the original, pass a pointer. `p->score` means `(*p).score`: follow the pointer, then take the field.

```c run
#include <stdio.h>

struct counter {
    int hits;
};

void hit(struct counter *c) {
    c->hits++;
}

int main(void) {
    struct counter home = {0};
    hit(&home);
    hit(&home);
    printf("%d\n", home.hits);
    return 0;
}
```

## Arrays of structs
`struct player team[10];` is ten players in a row, and `team[i].score` is one field of one of them. Most real data looks like this.

## Predict
```c
#include <stdio.h>

struct point {
    int x, y;
};

int main(void) {
    struct point a = {1, 2};
    struct point b = a;
    struct point *p = &a;
    b.x = 9;
    p->y = 7;
    printf("%d %d %d %d\n", a.x, a.y, b.x, b.y);
    return 0;
}
```
```output
1 7 9 2
```
`b` is a separate copy, taken before `p->y` changed `a`.

## Exercise: Rectangle
Finish `area`. Each rectangle is given by its width and height.

```c starter
#include <stdio.h>

struct rect {
    int width, height;
};

int area(const struct rect *r) {
    return 0;
}

int main(void) {
    struct rect r = {0, 0};
    scanf("%d %d", &r.width, &r.height);
    printf("%d\n", area(&r));
    return 0;
}
```
```c solution
#include <stdio.h>

struct rect {
    int width, height;
};

int area(const struct rect *r) {
    return r->width * r->height;
}

int main(void) {
    struct rect r = {0, 0};
    scanf("%d %d", &r.width, &r.height);
    printf("%d\n", area(&r));
    return 0;
}
```
### Test: area
```stdin
3 4
```
```stdout
12
```
### Test: flat
```stdin
5 0
```
```stdout
0
```
### Hint
`r` is a pointer, so use `->`.

## Exercise: Best student
Read `n`, then `n` lines of `name score`. Print the name with the highest score. On a tie, the first one wins.

```c starter
#include <stdio.h>

struct student {
    char name[32];
    int score;
};

int main(void) {
    int n = 0;
    struct student all[50];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%31s %d", all[i].name, &all[i].score);
    }
    printf("%s\n", all[0].name);
    return 0;
}
```
```c solution
#include <stdio.h>

struct student {
    char name[32];
    int score;
};

int main(void) {
    int n = 0;
    struct student all[50];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%31s %d", all[i].name, &all[i].score);
    }
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (all[i].score > all[best].score) {
            best = i;
        }
    }
    printf("%s\n", all[best].name);
    return 0;
}
```
### Test: in the middle
```stdin
3
ana 70
ben 95
cal 80
```
```stdout
ben
```
### Test: a tie
```stdin
2
zoe 50
adam 50
```
```stdout
zoe
```
### Hint
Remember the **index** of the best so far.
### Hint
Replace it only when a score is strictly greater, so the first keeps a tie.

## Exercise: Take damage
`hurt` should lower a hero's health, never below 0.

```c starter
#include <stdio.h>

struct hero {
    int health;
};

void hurt(struct hero h, int damage) {
    h.health -= damage;
}

int main(void) {
    struct hero h = {100};
    int damage = 0;
    while (scanf("%d", &damage) == 1) {
        hurt(h, damage);
        printf("%d\n", h.health);
    }
    return 0;
}
```
```c solution
#include <stdio.h>

struct hero {
    int health;
};

void hurt(struct hero *h, int damage) {
    h->health -= damage;
    if (h->health < 0) {
        h->health = 0;
    }
}

int main(void) {
    struct hero h = {100};
    int damage = 0;
    while (scanf("%d", &damage) == 1) {
        hurt(&h, damage);
        printf("%d\n", h.health);
    }
    return 0;
}
```
### Test: two hits
```stdin
30 25
```
```stdout
70
45
```
### Test: cannot go below zero
```stdin
80 80
```
```stdout
20
0
```
### Hint
The starter changes a copy of the hero.
### Hint
Pass `&h`, take a `struct hero *`, and use `->`.

## Questions
### What does `p->x` mean?
`(*p).x`: the field `x` of the struct that `p` points at.
### Does passing a struct to a function let it change the original?
No, it receives a copy. Pass a pointer for that.
### When would you make a struct?
When several values describe one thing and travel together.
