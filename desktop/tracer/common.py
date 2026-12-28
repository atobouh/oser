"""What both debuggers share: building the program and reading what it left behind."""
import os, shlex, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_STEPS = 1500
MAX_ITEMS = 48
WINDOWS = os.name == "nt"


def build(source, work):
    exe = os.path.join(work, "program.exe" if WINDOWS else "program")
    # OSER_CC is one path, which may contain spaces; CC is a command line.
    cc = [os.environ["OSER_CC"]] if os.environ.get("OSER_CC") else shlex.split(os.environ.get("CC", "cc"))
    standard = ["-std=gnu17"] if WINDOWS else ["-std=c17", "-D_DEFAULT_SOURCE"]
    runtime = os.path.join(work, "runtime.o")
    for command in ([*cc, *standard, "-c", os.path.join(HERE, "runtime.c"), "-o", runtime],
                    [*cc, *standard, "-g", "-O0", "-include", os.path.join(HERE, "hooks.h"),
                     source, runtime, "-o", exe, "-pthread", *(["-static"] if WINDOWS else [])]):
        done = subprocess.run(command, capture_output=True, text=True)
        if done.returncode:
            raise SystemExit("it didn't compile: " + " ".join(done.stderr.split()[:40]))
    return exe


def read(path):
    if not os.path.exists(path):
        return ""
    with open(path, errors="replace", newline="") as f:
        return f.read().replace("\r\n", "\n")


def heap_log(path):
    """The blocks still allocated, and whether the program started a process or thread."""
    live, started = {}, set()
    for line in read(path).splitlines():
        op, address, size = line.split()
        if op == "a":
            live[int(address)] = int(size)
        elif op == "f":
            live.pop(int(address), None)
        else:
            started.add(address)
    return live, started


def only_one(started, threads=1):
    if started or threads > 1:
        what = "starts another process" if "1" in started else "starts threads"
        raise SystemExit(f"this program {what}; the tracer can only follow a single one so far")


def heap_values(live, types, render):
    """Draws each block with the type some pointer to it has. Drawing one block can
    reveal the type of the next, as in a linked list, so go round until nothing new."""
    values = {}
    while True:
        found = [address for address in live if address in types and address not in values]
        if not found:
            break
        for address in found:
            values[address] = render(address, live[address], types[address])
    return [{"address": a, "size": n, **({"value": values[a]} if a in values else {})} for a, n in live.items()]


class Lines:
    """Remembers which lines each live call has finished. A local declared on the
    current line means nothing until that line has run once, as in a loop."""

    def __init__(self):
        self.frames = {}  # call -> (line it was last on, lines it has left)

    def step(self, calls):
        """Takes (call, line) for every frame on the stack; returns the finished lines of each."""
        kept = {}
        for call, line in calls:
            last, left = self.frames.get(call, (line, set()))
            if last != line:
                left = left | {last}
            kept[call] = (line, left)
        self.frames = kept  # calls that returned are forgotten
        return {call: left for call, (_, left) in kept.items()}


def ready(declared, line, finished, source):
    """Whether a local is worth showing yet. A line that gives it a value must have
    run: an early return reaches the closing brace without passing it."""
    if declared > line:
        return False
    if declared in finished:
        return True
    return declared < line and "=" not in (source[declared - 1] if 0 < declared <= len(source) else "")


# The C library's own names for FILE. What it points at isn't the learner's memory.
FILE_TYPES = ("FILE", "_IO_FILE", "_iobuf", "__sFILE")


def is_file(name):
    return name.replace("struct ", "").strip() in FILE_TYPES
