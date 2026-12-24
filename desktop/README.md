# OSER desktop prototype

Four looks for an offline desktop edition of OSER, each with a progress screen and a "watch it run" screen. The sticker book is the one being developed and opens first. It is a design prototype: there is no editor in the app yet, and progress is sample data.

In the sticker book, each project opens to a page with one sticker per exercise. "Pretend I passed it" stands in for real test results. Pip moves to whatever the last line of a recorded run changed, and a run that ends with the right output offers its sticker. Only the `echo` recording has its output checked.

```sh
npm install
npm start
```

The first start needs internet to fetch Electron. After that the app runs offline and blocks network requests.

| Key | Does |
| --- | --- |
| 1, 2, 3, 4 | Stickers, Island, Dusk, X-ray |
| → and ← | Step through a run, or change sample progress |
| Space | Play or pause a run |
| Esc | Back to the cover of the sticker book |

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
