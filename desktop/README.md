# OSER desktop

An offline app for learning the Foundation track of OSER: read a lesson, write C or C++, guess what it prints, run it on your own machine, step through it when you're wrong, and review what you learned.

```sh
npm install
npm start
```

You need Node, and a C and C++ compiler (`cc`, `c++`). Step-through also needs `python3` and `lldb`. On a Mac, `xcode-select --install` provides these. It has been run on Linux only. The first `npm install` needs internet. After that the app works offline.

## Download

Built apps are on the repository's Releases page. They are not signed by Apple, so on a Mac the first launch needs **System Settings → Privacy & Security → Open Anyway**. Compiling needs the Command Line Tools (`xcode-select --install`).

To build the downloads yourself: `npm run dist` writes them to `release/`.

## What's in it

- **Light and dark**, or follow the system, from the switch at the bottom of the sidebar.
- **74 lessons** from the curriculum, built into the app.
- **Editor** that saves as you type. "Show file" opens the folder, so you can use your own editor or a terminal too.
- **Run** compiles and runs your program. Write a guess first and it shows where you were wrong.
- **Check** runs test cases. The Unix exercises use the Workshop's built-in cases. The other 65 exercises have none, so you add your own or mark them complete.
- **Step through** shows each line, the variables and the output (C only; not programs that call `fork` or `pthread_create`).
- **Review** asks the lesson's own questions again after 1, 3, 7, 16 and 35 days.

| Key | Does |
| --- | --- |
| ⌘K or Ctrl+K | Find an exercise or concept |
| ⌘↵ or Ctrl+Enter | Run, or show a review answer |
| ⇧⌘↵ or Shift+Ctrl+Enter | Check |
| ← and → | Step through a recording |
| 1 and 2 | In review: missed it, got it |

Your code and progress are plain files in the app's data folder. Your programs run with your own permissions, as they would from a terminal. A run is stopped after 5 seconds.

Each exercise is a single source file. Exercises that need several files, a Makefile or Git are read here and built in a terminal.

`npm test` checks the lessons, the runner, saving and the review schedule.

Lessons are from the OSER curriculum by Gabriel Sampson and contributors, CC BY 4.0.

## Earlier visual prototypes

`npm run looks` opens the looks tried before this app. They use sample progress. Keys 1 to 5 switch between City, Stickers, Island, Dusk and X-ray.

The rest of this page is about the tracer, which both use.

## How "watch it run" works

`tracer/tracer.py` compiles a C file, runs it one line at a time under `lldb`, and saves the variables, heap blocks and output at every step. The screens only read that recording.

```sh
python3 tracer/tracer.py tracer/examples/say.c -o tracer/examples/say.json -- a "" b
```

It needs a C compiler and `lldb` with Python support. It has been run on Linux only.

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