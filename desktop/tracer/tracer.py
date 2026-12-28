#!/usr/bin/env python3
"""Run a C program one line at a time and write down what happened.

usage: tracer.py program.c [-o trace.json] [--stdin TEXT] [-- ARG ...]

Needs a C compiler and either lldb (macOS, Linux) or gdb (Linux, Windows), each
with its Python support. OSER_DEBUGGER=gdb picks gdb.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True  # the app's folder may be read-only
from common import build, read  # noqa: E402

try:
    import gdb  # present when gdb is running this file
except ImportError:
    gdb = None
try:
    import lldb  # already there when this file is loaded by lldb itself
except ImportError:
    lldb = None


def trace(source, args, stdin, cwd=None):
    source = os.path.abspath(source)
    if gdb:
        from gdb_backend import record
    else:
        from lldb_backend import record
    # Windows can still hold the program open, so cleaning up may not fully succeed.
    work = tempfile.mkdtemp(prefix="oser-")
    try:
        exe = build(source, work)
        paths = {name: os.path.join(work, name) for name in ("out", "in", "heap")}
        with open(paths["in"], "w", newline="") as f:
            f.write(stdin)
        steps, end = record(source, exe, args, os.path.abspath(cwd or work), paths)
        output = read(paths["out"])
    finally:
        shutil.rmtree(work, ignore_errors=True)
    name = "./" + os.path.splitext(os.path.basename(source))[0]
    for step in steps:  # the temporary build path means nothing to the reader
        for frame in step["stack"]:
            for v in frame["variables"]:
                if v["value"]["kind"] == "strings" and v["value"]["items"]:
                    v["value"]["items"][0] = name
    return {"file": os.path.basename(source), "source": read(source).rstrip("\n").split("\n"),
            "args": args, "stdin": stdin, "steps": steps, "output": output, "end": end}


def run(argv):
    cut = argv.index("--") if "--" in argv else len(argv)
    parser = argparse.ArgumentParser(prog="tracer")
    parser.add_argument("source")
    parser.add_argument("-o", "--out", default="-")
    parser.add_argument("--stdin", default="")
    parser.add_argument("--cwd", help="folder the program runs in")
    options = parser.parse_args(argv[:cut])
    result = trace(options.source, argv[cut + 1:], options.stdin, options.cwd)
    text = json.dumps(result, separators=(",", ":"))
    if options.out == "-":
        print(text)
    else:
        with open(options.out, "w") as f:
            f.write(text + "\n")


# Each debugger's Python module only works inside that debugger, so the script
# started from a shell hands its arguments to a copy of itself running there.
# Debuggers swallow exit statuses, so failures come back as a marked line on stderr.
FAILED = "tracer: "


def inside():
    try:
        run(json.loads(os.environ["OSER_TRACE_ARGS"]))
    except (Exception, SystemExit) as problem:
        os.write(2, f"{FAILED}{problem}\n".encode())


def __lldb_init_module(debugger, _):
    inside()


if gdb and "OSER_TRACE_ARGS" in os.environ:
    inside()
elif __name__ == "__main__" and not gdb:
    env = dict(os.environ, OSER_TRACE_ARGS=json.dumps(sys.argv[1:]))
    here = os.path.abspath(__file__)
    command = (["gdb", "--batch", "-nx", "-x", here] if os.environ.get("OSER_DEBUGGER") == "gdb"
               else ["lldb", "--batch", "--no-lldbinit", "-o", "command script import " + json.dumps(here)])
    done = subprocess.run(command, env=env, capture_output=True, text=True)
    wanted = json.loads(env["OSER_TRACE_ARGS"])
    if "-o" not in wanted and "--out" not in wanted:
        sys.stdout.write(done.stdout[done.stdout.find('{"file"'):])
    sys.stderr.write(done.stderr)
    sys.exit(done.returncode or (1 if FAILED in done.stderr else 0))
