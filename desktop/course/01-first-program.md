# Your first program
Write a C program, compile it, and read what the compiler tells you when something is wrong.

## A program starts at main
Every C program has a function called `main`. The computer runs the lines inside its braces, top to bottom. `return 0` means "it went fine".

`#include <stdio.h>` brings in the tools for input and output, such as `printf`, which puts text on the screen.

```c run
#include <stdio.h>

int main(void) {
    printf("I am running.\n");
    return 0;
}
```

## Text goes in quotes, lines end with \n
`printf` prints exactly what is between the quotes. It does not start a new line by itself: write `\n` where you want one.

```c run
#include <stdio.h>

int main(void) {
    printf("one ");
    printf("two\n");
    printf("three\n");
    return 0;
}
```

## The compiler is your first teacher
Before your program can run, the compiler turns it into machine instructions. If you forget a `;` or misspell a word, it stops and names the **line**. Read the first error first: the ones after it are often caused by it.

## Predict
```c
#include <stdio.h>

int main(void) {
    printf("A\nB");
    printf("C\n");
    return 0;
}
```
```output
A
BC
```
The only new lines are where `\n` is. `B` and `C` come from two different `printf` calls but land on the same line.

## Exercise: Say hello
Print exactly `Hello, C!` followed by a new line.

```c starter
#include <stdio.h>

int main(void) {
    // Write your line here.
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    printf("Hello, C!\n");
    return 0;
}
```
### Test: says hello
```stdout
Hello, C!
```
### Hint
Use `printf` with the text in quotes, and end the line with `;`.
### Hint
The new line is written `\n`, inside the quotes.

## Exercise: A shopping list
Print these three lines:

```text
bread
eggs
coffee
```

```c starter
#include <stdio.h>

int main(void) {
    printf("bread");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    printf("bread\n");
    printf("eggs\n");
    printf("coffee\n");
    return 0;
}
```
### Test: three lines
```stdout
bread
eggs
coffee
```
### Hint
Each line needs its own `\n`, including the last one.

## Exercise: Fix it
This program has three mistakes. Press **Check**, read the first error, fix it, and repeat. It should print `Fixed!`.

```c starter broken
#include <stdio.h>

int main(void) {
    print("Fixed!\n")
    return 0;
```
```c solution
#include <stdio.h>

int main(void) {
    printf("Fixed!\n");
    return 0;
}
```
### Test: prints Fixed!
```stdout
Fixed!
```
### Hint
Look at the function's name, the end of its line, and the last brace.

## Questions
### Where does a C program start running?
At the function called `main`.
### What does `\n` do inside printed text?
It starts a new line.
### The compiler shows five errors. Which do you fix first?
The first one. Later errors are often caused by it.
