# Program arguments
Make programs that are told what to do when they start, like real tools.

## argc and argv
When you type `./say hello world`, your program receives the words. Write `main` this way:

```c run {"args":"hello \"wide world\""}
#include <stdio.h>

int main(int argc, char *argv[]) {
    for (int i = 0; i < argc; i++) {
        printf("argv[%d] = %s\n", i, argv[i]);
    }
    return 0;
}
```

`argc` is how many words there are. `argv[0]` is the program's own name, so your arguments start at `argv[1]`. Each `argv[i]` is a string. In OSER, type them in the **Arguments** box.

## Text is not a number
`"12"` is two characters. `atoi` (from `stdlib.h`) turns such text into the number 12.

```c run {"args":"20 22"}
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    if (argc != 3) {
        printf("give me two numbers\n");
        return 1;
    }
    printf("%d\n", atoi(argv[1]) + atoi(argv[2]));
    return 0;
}
```

## Check before you use
`argv[1]` does not exist if the user gave no arguments. Look at `argc` first.

## Predict
```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char *argv[] = {"tool", "-n", "5"};
    printf("%zu %c %s\n", strlen(argv[1]), argv[1][1], argv[2]);
    return 0;
}
```
```output
2 n 5
```
`argv[1]` is the string `-n`; `argv[1][1]` is its second character.

## Exercise: Greet everyone
Print `Hello, NAME!` for each argument. With no arguments, print `Hello, stranger!`.

```c starter
#include <stdio.h>

int main(int argc, char *argv[]) {
    printf("Hello, stranger!\n");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Hello, stranger!\n");
    }
    for (int i = 1; i < argc; i++) {
        printf("Hello, %s!\n", argv[i]);
    }
    return 0;
}
```
### Test: two names
```args
Ada Grace
```
```stdout
Hello, Ada!
Hello, Grace!
```
### Test: a name with a space
```args
"Ada Lovelace"
```
```stdout
Hello, Ada Lovelace!
```
### Test: nobody
```stdout
Hello, stranger!
```
### Hint
Loop from 1, not 0.

## Exercise: Sum the arguments
Print the sum of all the arguments, which are whole numbers. With none, print 0.

```c starter
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    int sum = 0;
    printf("%d\n", sum);
    return 0;
}
```
```c solution
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    int sum = 0;
    for (int i = 1; i < argc; i++) {
        sum += atoi(argv[i]);
    }
    printf("%d\n", sum);
    return 0;
}
```
### Test: three numbers
```args
1 2 3
```
```stdout
6
```
### Test: negative
```args
10 -4
```
```stdout
6
```
### Test: none
```stdout
0
```
### Hint
`atoi(argv[i])` gives the number.

## Exercise: say
Build the Unix command `echo`: print the arguments with one space between them, then a newline. An empty argument still gets its spaces. This is the first Foundation exercise: you are ready for it.

```c starter
#include <stdio.h>

int main(int argc, char *argv[]) {
    for (int i = 1; i < argc; i++) {
        printf("%s ", argv[i]);
    }
    printf("\n");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(int argc, char *argv[]) {
    for (int i = 1; i < argc; i++) {
        if (i > 1) {
            putchar(' ');
        }
        fputs(argv[i], stdout);
    }
    putchar('\n');
    return 0;
}
```
### Test: three words
```args
hello wide world
```
```stdout
hello wide world
```
### Test: empty argument
```args
a "" b
```
```stdout
a  b
```
### Test: no arguments
```stdout

```
### Hint
The starter leaves a space at the end of the line.
### Hint
Print the space **before** each word, except the first.

## Questions
### What is `argv[0]`?
The name the program was started with.
### What does `argc` count?
All the words, including the program's name.
### Why is `argv[1] + argv[2]` not the way to add two numbers?
They are strings. Convert each with `atoi` first.
