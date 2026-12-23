# Development toolchain

Use a real terminal for these checkpoints. You'll take one small C program from a text file to a tested build. Already comfortable with a step? Jump to the next one.

[Setup](toolchain.md#1--set-up-your-environment) · [Shell](toolchain.md#2--run-a-program-from-the-shell) · [Environment](toolchain.md#3--follow-an-environment-variable) · [Compilation](toolchain.md#4--compile-and-link) · [Flags](toolchain.md#5--read-compiler-diagnostics) · [Debugger](toolchain.md#6--step-through-a-bug) · [Make](toolchain.md#7--automate-the-build) · [Git](toolchain.md#8--save-a-working-version-with-git)

## 1 · Set up your environment

| Environment | Start here | Later work |
| --- | --- | --- |
| Linux | Install GCC or Clang, the C development headers, Make, Git and GDB through your distribution. On Ubuntu the packages include `build-essential`, `git` and `gdb`. | Add a C++20 compiler, QEMU and the toolchain for your target when the project calls for them. |
| macOS | Install the [Command Line Tools][@developer-installing-the-command-line-tools] with `xcode-select --install`. Use Clang, Make, Git and LLDB. | Have a Linux VM ready for [the shell](04-shell/README.md), [the copy-on-write experiment](06-memory/06d.md), [the message broker](07-broker/README.md) and [the TCP server](12-tcp/README.md). Only the optional macOS monitor requires a Mac. The XPC service uses Xcode. |
| Windows | Set up [WSL 2][@learn-install] with a Linux distribution. Work in the Linux home directory and follow the Linux instructions. | Use a disposable Linux VM for booting a kernel, loading modules and experiments that depend on guest configuration. |

On Ubuntu or Ubuntu in WSL, run `sudo apt update` and `sudo apt install build-essential git gdb`. On macOS, use `xcode-select --install` if needed.

**Try it** · In a new terminal, check `cc --version`, `make --version`, `git --version` and either `gdb --version` or `lldb --version`. Create a new folder with `mkdir oser-lab` and enter it with `cd oser-lab`. Save this as `hello.c` in that folder.

```c
#include <stdio.h>

int main(int argc, char **argv) {
    const char *name = argc > 1 ? argv[1] : "world";
    printf("Hello, %s!\n", name);
    return 0;
}
```

## 2 · Run a program from the shell

`pwd` shows your working directory. `ls -l` lists its files and permissions. Use `./` to run an executable in that directory. Quotes keep two words together as one argument.

```sh
pwd
ls -l
cc hello.c -o hello
./hello "Ada Lovelace" > result.txt
cat result.txt
./hello | wc -l
echo $?
```

**Try it** · Check that the file contains `Hello, Ada Lovelace!`. Compare the file permissions on `hello.c` and `hello`. The `>` operator replaces a file's contents, `|` passes output to another program and `$?` reports the last command's status. Try `./missing-program` followed by `echo $?`.

**Source** · [MIT · The shell][@shell]

## 3 · Follow an environment variable

The shell searches the directories in `PATH` to find commands. Exported variables are also available to programs the shell starts.

```sh
command -v cc
echo "$PATH"
export CC=cc
export CFLAGS="-std=c17 -Wall -Wextra -g -O0"
make -B hello
```

Make reads both variables and uses a built-in rule to compile `hello.c`. The `-B` flag forces a rebuild. Look for the flags in the command it prints.

**Try it** · Add `#include <stdlib.h>` and replace `"world"` in the declaration with `getenv("GREETING")`. Before `printf` add `if (!name) name = "world";`. Rebuild. Compare `GREETING=Ada ./hello`, `./hello` and `GREETING=Ada ./hello Lin`. A variable set for one command disappears afterward. Keep these experiments in this shell before changing startup files like `~/.zshrc` or `~/.bashrc`.

**Sources** · [MIT · The shell][@shell] · [Environment variables in C][@man7-setenv-3]

## 4 · Compile and link

The compiler driver can stop after preprocessing (`-E`), generating assembly (`-S`) or producing an object file (`-c`). The linker combines object files and libraries into an executable.

**Try it** · Move the print statement to `void greet(const char *name)` in `greet.c`. Include `<stdio.h>` there. Put the declaration `void greet(const char *name);` in `greet.h`, include `"greet.h"` in both files and call `greet(name);` from `main`.

```sh
cc -E hello.c > hello.i
cc -S hello.c -o hello.s
cc -c hello.c greet.c
cc hello.o -o hello
cc hello.o greet.o -o hello
./hello Ada
```

Why does the first link fail even though the compiler saw the declaration? Find the file that supplies the missing definition.

**Source** · [Clang · Stages of compilation][@clang]

## 5 · Read compiler diagnostics

```sh
cc -std=c17 -Wall -Wextra -g -O0 hello.c greet.c -o hello
```

`-std=c17` selects the language edition. `-Wall -Wextra` enable common warnings. `-g` adds debug information, `-O0` disables optimization and `-o` names the output file.

**Try it** · Add an unused local variable and read the first warning. Rebuild with `-Werror` and check the exit status. An old executable can survive a failed build. Use `cc -Wall -Wextra hello.c greet.c -o hello && ./hello Ada` to run only after success. Remove the variable. Compare `-O0` and `-O2` assembly with `-S`. For memory bugs, try adding `-fsanitize=address` when compiling and linking with a supported toolchain.

**Sources** · [Clang options][@clang] · [AddressSanitizer][@asanc]

## 6 · Step through a bug

Change `argv[1]` to `argv[0]` and rebuild with the debug command from step 5. Run `./hello Ada`. Why does it print the program name?

| Action | GDB | LLDB |
| --- | --- | --- |
| Open the program | `gdb ./hello` | `lldb ./hello` |
| Stop in main | `break main` | `breakpoint set -n main` |
| Pass an argument | `run Ada` | `run Ada` |
| Inspect arguments | `print argv[1]` | `p argv[1]` |
| Execute a line | `next` | `next` |
| Inspect the choice | `print name` | `frame variable name` |
| Enter greet | `step` | `step` |
| Inspect the stack | `backtrace` | `bt` |
| Read the string in memory | `x/s name` | `memory read -f s name` |
| Finish | `continue` | `continue` |

**Try it** · Step until the next line calls `greet`. Compare `name` with `argv[1]`, then step inside the function. Identify the caller. Quit, fix the index, rebuild and verify both the default greeting and `./hello Ada`.

**Sources** · [GDB breakpoints][@gdb] · [LLDB tutorial][@lldb-tutorial] · [Commands side by side][@lldb-map]

## 7 · Automate the build

Make compares targets with their prerequisites. Save this as `Makefile`. Start each command under a target with a literal tab.

```makefile
CC = cc
CFLAGS = -std=c17 -Wall -Wextra -g -O0

hello: hello.o greet.o
	$(CC) $(CFLAGS) hello.o greet.o -o hello

hello.o greet.o: greet.h

.PHONY: test
test: hello
	./hello Ada > result.txt
	printf 'Hello, Ada!\n' | diff - result.txt
```

**Try it** · Run `make test` twice. Make uses built-in rules to compile each `.c` file. Edit `greet.c` and run the test again. Which object was rebuilt? Repeat after changing `greet.h`. Change the punctuation to make the test fail, then fix it.

**Source** · [GNU Make manual][@gnu-html-node]

## 8 · Save a working version with Git

```sh
git init
git status
git add hello.c greet.c greet.h Makefile
git diff --staged
git commit -m "Build and test a greeting"
git switch -c new-greeting
```

**Try it** · Change the greeting, inspect `git diff` and run `make test`. Update the expected output deliberately, commit the passing change and use `git revert HEAD` to undo it in a new commit. Keep binaries and temporary output out of version control.

**Source** · [Pro Git · Recording changes][@git]

[Build your first Unix command](01-unix-tools/01a.md) · [Test and debug it](01-unix-tools/01b.md)

### Later platform requirements

C17 and C++20 are language editions. POSIX specifies common Unix interfaces such as file descriptors. Use local manual pages for platform differences. The xv6 project uses a RISC-V guest in QEMU. Kernel changes belong in a disposable guest with a recoverable image. The Linux patch and release exercises use ARM64 guests. Native CPU optimization offers Apple silicon and x86-64 Linux routes. The cache simulator runs on any CPU.

<!-- Generated source links · npm run knowledge:sync -->

[@developer-installing-the-command-line-tools]: https://developer.apple.com/documentation/xcode/installing-the-command-line-tools
[@learn-install]: https://learn.microsoft.com/en-us/windows/wsl/install
[@shell]: https://missing.csail.mit.edu/2020/course-shell/
[@man7-setenv-3]: https://man7.org/linux/man-pages/man3/setenv.3.html
[@clang]: https://clang.llvm.org/docs/CommandGuide/clang.html
[@asanc]: https://clang.llvm.org/docs/AddressSanitizer.html
[@gdb]: https://sourceware.org/gdb/current/onlinedocs/gdb.html/Breakpoints.html
[@lldb-tutorial]: https://lldb.llvm.org/use/tutorial.html
[@lldb-map]: https://lldb.llvm.org/use/map.html
[@gnu-html-node]: https://www.gnu.org/software/make/manual/html_node/
[@git]: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository
