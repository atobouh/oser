# OSER desktop prototype

A design prototype for an offline desktop edition of OSER. There is no editor in the app yet, and progress is sample data.

It opens on the city, the direction being developed. It takes its map from Mini Motorways and its panel from Linear. Each project is a district, each exercise a building, and a finished district opens the road to the next. "Mark as passed" stands in for real test results. The city has no "watch it run" screen yet.

Four earlier looks are kept for comparison, each with a progress screen and a "watch it run" screen.

```sh
npm install
npm start
```

The first start needs internet to fetch Electron. After that the app runs offline and blocks network requests.

| Key | Does |
| --- | --- |
| 1 to 5 | City, Stickers, Island, Dusk, X-ray |

In the city:

| Key | Does |
| --- | --- |
| ⌘K, Ctrl+K or / | Search all exercises |
| ← and → | Previous or next district |
| ↑ ↓ or K J | Previous or next exercise |
| G | Go to the current exercise |
| Enter | Mark it as passed |
| Esc | Zoom back out |

In the other looks, → and ← step through a run or change sample progress, Space plays a run, and Esc closes a sticker page.

## How "watch it run" works

`tracer/tracer.py` compiles a C file, runs it one line at a time under `lldb`, and saves the variables, heap blocks and output at every step. The screens only read that recording.

```sh
python3 tracer/tracer.py tracer/examples/say.c -o tracer/examples/say.json -- a "" b
```

It needs a C compiler and `lldb` with Python support. It has been run on Linux only.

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
- The app does not run the tracer itself yet.

Built from the OSER curriculum by Gabriel Sampson and contributors, CC BY 4.0.
