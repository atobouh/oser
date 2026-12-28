# OSER desktop

An offline app for learning C and then the Foundation track of OSER: read a lesson, write C or C++, guess what it prints, run it on your own machine, step through it when you're wrong, and review what you learned.

It is a [Tauri](https://tauri.app) app: the screens are plain JavaScript drawn by your system's own web engine, and a small Rust program compiles, runs and saves your code.

## Download

- **Mac** (Apple silicon and Intel, one file): open the latest run of the **Build desktop app** workflow under the repository's Actions tab and download `OSER-mac`. It isn't signed by Apple, so on first launch use **System Settings → Privacy & Security → Open Anyway**. Then run `xcode-select --install` for the compiler and debugger. It needs macOS 13 or later with an up-to-date Safari.
- **Windows 10 or 11:** download `OSER-windows` from the same workflow run and open the installer. SmartScreen will warn because it isn't signed: **More info → Run anyway**. Install the compiler with `winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT`; its `gdb` is what records step-through. Later projects that use Unix calls such as `fork` need Linux, for example through WSL.
- **Debian or Ubuntu:** `npm run dist` writes a `.deb` to `src-tauri/target/release/bundle/deb/`.

## Build it yourself

```sh
npm install
npm start
```

You need Node, [Rust](https://rustup.rs), and a C and C++ compiler. On a Mac, `xcode-select --install` provides the compiler, `python3` and `lldb`. On Ubuntu, also install `libwebkit2gtk-4.1-dev librsvg2-dev build-essential`, plus `python3` and `lldb` (or `gdb`) for step-through. The first build needs internet. After that the app works offline.

## What's in it

- **Light and dark**, or follow the system, from the switch at the bottom of the sidebar.
- **Learn C** first: 17 short lessons written for this app, from your first program to pointers, the heap, linked lists, files and bits. Each has examples you can watch run, a prediction, three exercises checked by tests, hints, and review questions.
- **74 lessons** from the curriculum, built into the app, for when you can write C. The course teaches standard C; `fork`, threads and sockets come with the projects.
- **Editor** that saves as you type. "Show file" opens the folder, so you can use your own editor or a terminal too.
- **Run** compiles and runs your program. Write a guess first and it shows where you were wrong.
- **Check** runs test cases. The Unix exercises use the Workshop's built-in cases. The other 65 exercises have none, so you add your own or mark them complete.
- **Step through** draws memory one line at a time: stack frames, heap blocks, an arrow from each pointer to what it points at, and a sentence saying what the line did (C only; not programs that call `fork` or `pthread_create`).
- **Lab** is the same thing for any program you write, with a few to start from: pointers, swap, arrays, a linked list and recursion.
- **Review** asks the lesson's own questions again after 1, 3, 7, 16 and 35 days.

| Key | Does |
| --- | --- |
| ⌘K or Ctrl+K | Find a lesson or concept |
| ⌘↵ or Ctrl+Enter | Run, or show a review answer |
| ⇧⌘↵ or Shift+Ctrl+Enter | Check |
| ← and → | Step through a recording |
| 1 and 2 | In review: missed it, got it |

Your code and progress are plain files in the app's data folder. Your programs run with your own permissions, as they would from a terminal. A run is stopped after 5 seconds.

Each exercise is a single source file. Exercises that need several files, a Makefile or Git are read here and built in a terminal.

`npm test` checks the lessons (every course example and solution is compiled and run) and the review schedule, then the Rust runner and saving.

Project lessons are from the OSER curriculum by Gabriel Sampson and contributors, CC BY 4.0. The C course in `course/` is separate from it and was written for this app.

## Earlier visual prototypes

`npm run looks` builds the looks tried before this app; open `dist/index.html` in a browser. They use sample progress. Keys 1 to 5 switch between City, Stickers, Island, Dusk and X-ray.

The rest of this page is about the tracer, which both use.

## How "watch it run" works

`tracer/tracer.py` compiles a C file, runs it one line at a time under a debugger, and saves the variables, their addresses, the heap blocks and the output at every step. The screens only read that recording. It uses `lldb` on a Mac, `gdb` on Windows, and either on Linux.

```sh
python3 tracer/tracer.py tracer/examples/say.c -o tracer/examples/say.json -- a "" b
```

It needs a C compiler and `lldb` or `gdb` with Python support. Set `OSER_DEBUGGER=gdb` to pick `gdb` where both are installed.

In the prototypes:

| Look | Works on |
| --- | --- |
| X-ray | any recording |
| Island | programs that loop over `argv` with `i` |
| Stickers | any recording; it has drawings for arguments, typed input, counters and linked `malloc` blocks |
| Dusk | programs that read with `getchar` |

Limits:

- One process and one thread. It refuses programs that call `fork` or `pthread_create`, so most of the shell, broker and search projects are not covered.
- Recording stops after 1500 steps.
- The three recorded programs in `tracer/examples` were written for this demo.