# Files
Read and write files, the way the Unix commands do.

## Open, use, close
`fopen(name, "r")` opens a file for reading, `"w"` creates or empties one for writing. It returns `NULL` if it cannot, so always check. `fclose` finishes the job; without it, written data may be lost.

```c run
#include <stdio.h>

int main(void) {
    FILE *out = fopen("note.txt", "w");
    if (out == NULL) {
        return 1;
    }
    fprintf(out, "remember %d\n", 42);
    fclose(out);

    FILE *in = fopen("note.txt", "r");
    char line[20] = "";
    while (fgets(line, sizeof line, in)) {
        printf("read: %s", line);
    }
    fclose(in);
    return 0;
}
```

## The same shapes as before
`fgetc(f)` is `getchar` for a file, `fputc(c, f)` is `putchar`, and `fgets` and `fprintf` work on any file. The screen and keyboard are files too: `stdin`, `stdout`, and `stderr` for error messages.

## Reporting failure
Write error messages to `stderr`, and return a number other than 0 from `main`, so whoever ran your program knows it failed.

## Bytes, not just text
Open with `"rb"` and `"wb"` when the file may hold anything, such as a picture. Without the `b`, Windows changes line endings.

## Predict
```c
#include <stdio.h>

int main(void) {
    FILE *f = fopen("t.txt", "w");
    fputs("abc", f);
    fclose(f);
    f = fopen("t.txt", "w");
    fputs("z", f);
    fclose(f);
    f = fopen("t.txt", "r");
    int c, n = 0;
    while ((c = fgetc(f)) != EOF) {
        putchar(c);
        n++;
    }
    fclose(f);
    printf(" %d\n", n);
    return 0;
}
```
```output
z 1
```
Opening with `"w"` empties the file first. The `abc` is gone.

## Exercise: How big?
Print the number of bytes in the file named by the first argument. If it cannot be opened, print `no such file` and exit with status 1.

```c starter
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc != 2) {
        return 1;
    }
    printf("0\n");
    return 0;
}
```
```c solution
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc != 2) {
        return 1;
    }
    FILE *f = fopen(argv[1], "rb");
    if (f == NULL) {
        printf("no such file\n");
        return 1;
    }
    long bytes = 0;
    while (fgetc(f) != EOF) {
        bytes++;
    }
    fclose(f);
    printf("%ld\n", bytes);
    return 0;
}
```
### Test: a small file {"files":{"data.txt":"hello\n"}}
```args
data.txt
```
```stdout
6
```
### Test: empty file {"files":{"data.txt":""}}
```args
data.txt
```
```stdout
0
```
### Test: missing {"code":1}
```args
nothing.txt
```
```stdout
no such file
```
### Hint
Count the characters `fgetc` gives you until `EOF`.

## Exercise: Copy
Copy the file named by the first argument to the file named by the second.

```c starter
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc != 3) {
        return 1;
    }
    return 0;
}
```
```c solution
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc != 3) {
        return 1;
    }
    FILE *in = fopen(argv[1], "rb");
    if (in == NULL) {
        return 1;
    }
    FILE *out = fopen(argv[2], "wb");
    if (out == NULL) {
        fclose(in);
        return 1;
    }
    int c;
    while ((c = fgetc(in)) != EOF) {
        fputc(c, out);
    }
    fclose(in);
    fclose(out);
    return 0;
}
```
### Test: two lines {"files":{"a.txt":"red\nblue\n","b.txt":null},"checkFile":"b.txt","file":"red\nblue\n"}
```args
a.txt b.txt
```
```stdout
```
### Test: empty {"files":{"a.txt":"","b.txt":null},"checkFile":"b.txt","file":""}
```args
a.txt b.txt
```
```stdout
```
### Hint
Two files open at once: one `"rb"`, one `"wb"`.

## Exercise: Number the lines
Print the file named by the first argument with each line numbered, like `1: red`. Lines are shorter than 200 characters and each ends with a newline.

```c starter
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc != 2) {
        return 1;
    }
    FILE *f = fopen(argv[1], "r");
    if (f == NULL) {
        return 1;
    }
    char line[200];
    while (fgets(line, sizeof line, f)) {
        printf("%s", line);
    }
    fclose(f);
    return 0;
}
```
```c solution
#include <stdio.h>

int main(int argc, char *argv[]) {
    if (argc != 2) {
        return 1;
    }
    FILE *f = fopen(argv[1], "r");
    if (f == NULL) {
        return 1;
    }
    char line[200];
    int number = 1;
    while (fgets(line, sizeof line, f)) {
        printf("%d: %s", number, line);
        number++;
    }
    fclose(f);
    return 0;
}
```
### Test: colors {"files":{"colors.txt":"red\nblue\ngreen\n"}}
```args
colors.txt
```
```stdout
1: red
2: blue
3: green
```
### Hint
`fgets` already keeps the newline, so your `printf` needs none.

## Questions
### What does `fopen` return when it fails?
`NULL`.
### What happens to a file's old contents when you open it with `"w"`?
They are erased.
### Why send error messages to `stderr`?
So they don't mix into the program's real output.
