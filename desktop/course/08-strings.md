# Strings
A string is an array of characters with a zero at the end. Learn what that zero is for.

## The hidden zero
`char name[] = "Ada";` makes **four** chars: `'A'`, `'d'`, `'a'` and `'\0'`. The last one, with value 0, marks where the text ends. Everything that works with strings walks until it finds it.

```c run
#include <stdio.h>

int main(void) {
    char name[] = "Ada";
    for (int i = 0; name[i] != '\0'; i++) {
        printf("%d: %c\n", i, name[i]);
    }
    printf("%s takes %zu bytes\n", name, sizeof name);
    return 0;
}
```

## string.h
`strlen(s)` counts the characters before the zero. `strcmp(a, b)` returns 0 when two strings are equal. `==` does **not** compare text.

```c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[] = "stop";
    printf("%zu\n", strlen(word));
    if (strcmp(word, "stop") == 0) {
        printf("stopping\n");
    }
    return 0;
}
```

## Reading a whole line
`fgets(line, sizeof line, stdin)` reads one line, at most as much as fits, and keeps its `\n`. It returns `NULL` when the input is finished.

```c run {"stdin":"good morning\n"}
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[16] = "";
    if (fgets(line, sizeof line, stdin)) {
        line[strcspn(line, "\n")] = '\0';
        printf("[%s]\n", line);
    }
    return 0;
}
```

`strcspn(line, "\n")` finds where the newline is, so writing a zero there cuts it off.

## Predict
```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "banana";
    s[3] = '\0';
    printf("%s %zu\n", s, strlen(s));
    return 0;
}
```
```output
ban 3
```
A zero in the middle ends the string there. The other letters are still in memory, but nothing reads past the zero.

## Exercise: Your own strlen
Finish `length` without using `string.h`'s `strlen`.

```c starter
#include <stdio.h>
#include <string.h>

int length(const char s[]) {
    return 0;
}

int main(void) {
    char line[200] = "";
    fgets(line, sizeof line, stdin);
    line[strcspn(line, "\n")] = '\0';
    printf("%d\n", length(line));
    return 0;
}
```
```c solution
#include <stdio.h>
#include <string.h>

int length(const char s[]) {
    int n = 0;
    while (s[n] != '\0') {
        n++;
    }
    return n;
}

int main(void) {
    char line[200] = "";
    fgets(line, sizeof line, stdin);
    line[strcspn(line, "\n")] = '\0';
    printf("%d\n", length(line));
    return 0;
}
```
### Test: a word
```stdin
banana
```
```stdout
6
```
### Test: with spaces
```stdin
to be or not
```
```stdout
12
```
### Test: empty
```stdin
```
```stdout
0
```
### Hint
Count indexes until you meet `'\0'`.

## Exercise: Palindrome
A palindrome reads the same both ways, like `level`. Read one word and print `yes` or `no`.

```c starter
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[100] = "";
    scanf("%99s", word);
    printf("yes\n");
    return 0;
}
```
```c solution
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[100] = "";
    scanf("%99s", word);
    int i = 0, j = (int)strlen(word) - 1;
    while (i < j && word[i] == word[j]) {
        i++;
        j--;
    }
    printf("%s\n", i >= j ? "yes" : "no");
    return 0;
}
```
### Test: odd length
```stdin
level
```
```stdout
yes
```
### Test: even length
```stdin
noon
```
```stdout
yes
```
### Test: not one
```stdin
paper
```
```stdout
no
```
### Test: almost one
```stdin
abca
```
```stdout
no
```
### Hint
Use two indexes: one starting at the front, one at the back.
### Hint
Move them toward each other while the letters match. `strlen(word) - 1` is the last letter.

## Exercise: Count the words
Words are separated by spaces, tabs or newlines. Count the words in the whole input.

```c starter
#include <stdio.h>

int main(void) {
    int words = 0;
    int c;
    while ((c = getchar()) != EOF) {
        if (c == ' ') {
            words++;
        }
    }
    printf("%d\n", words);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(void) {
    int words = 0, inside = 0;
    int c;
    while ((c = getchar()) != EOF) {
        if (c == ' ' || c == '\n' || c == '\t') {
            inside = 0;
        } else if (!inside) {
            inside = 1;
            words++;
        }
    }
    printf("%d\n", words);
    return 0;
}
```
### Test: two lines
```stdin
to be or
not to be
```
```stdout
6
```
### Test: extra spaces
```stdin
  one    two  
```
```stdout
2
```
### Test: nothing
```stdin
```
```stdout
0
```
### Hint
Don't count the spaces. Count the moments a word **starts**.
### Hint
Keep a flag `inside` that is 1 while you are within a word.

## Questions
### How many bytes does `"Ada"` take?
Four: three letters and the closing zero.
### How do you check that two strings are equal?
`strcmp(a, b) == 0`. `==` compares where they are, not what they say.
### What does `fgets` keep that `scanf("%s")` does not?
The spaces in the line, and its newline.
