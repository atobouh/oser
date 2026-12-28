"""Records a run through gdb's Python module. This is the recorder on Windows."""
import os, shlex, subprocess
import gdb
from common import MAX_ITEMS, MAX_STEPS, WINDOWS, Lines, heap_log, heap_values, is_file, only_one, read, ready

CHARS = ("char", "signed char")


def cstring(address):
    if not address:
        return None
    memory, out = gdb.selected_inferior(), bytearray()
    try:
        while len(out) < MAX_ITEMS:
            byte = bytes(memory.read_memory(address + len(out), 1))
            if byte == b"\0":
                break
            out += byte
    except gdb.MemoryError:
        return None
    return out.decode(errors="replace")


class Reader:
    """Turns debugger values into plain JSON, noting where each one lives."""

    def __init__(self):
        self.types = {}  # heap address -> element type, learned from typed pointers

    def value(self, v, depth=0):
        try:
            out = self.shape(v, depth)
            if v.address is not None:
                out["at"], out["size"] = int(v.address), v.type.strip_typedefs().sizeof
            return out
        except (gdb.MemoryError, gdb.error):
            return {"kind": "unknown"}

    def shape(self, v, depth):
        t = v.type.strip_typedefs()
        if t.code == gdb.TYPE_CODE_PTR:
            address = int(v)
            pointee = t.target().strip_typedefs()
            out = {"kind": "pointer", "to": address}
            if pointee.unqualified().name in CHARS:
                out["text"] = cstring(address)
            if address and pointee.code == gdb.TYPE_CODE_FUNC:
                out["label"] = gdb.execute(f"info symbol {address:#x}", to_string=True).split()[0] + "()"
            elif address and is_file(str(t.target())):
                out["label"] = "an open file"
            elif address and pointee.code != gdb.TYPE_CODE_VOID and pointee.sizeof:
                self.types[address] = pointee
            return out
        if t.code == gdb.TYPE_CODE_ARRAY:
            element = t.target()
            low, high = t.range()
            items = [self.value(v[low + i], depth + 1) for i in range(min(high - low + 1, MAX_ITEMS))]
            return {"kind": "array", "address": int(v.address) if v.address is not None else 0, "of": str(element), "items": items}
        if t.code in (gdb.TYPE_CODE_STRUCT, gdb.TYPE_CODE_UNION) and depth < 3:
            fields = [{"name": f.name, "value": self.value(v[f], depth + 1)} for f in t.fields() if f.name]
            return {"kind": "struct", "type": str(t), "fields": fields}
        if t.code == gdb.TYPE_CODE_BOOL:
            return {"kind": "number", "n": int(v)}
        if t.code in (gdb.TYPE_CODE_INT, gdb.TYPE_CODE_CHAR) and t.sizeof == 1:
            return {"kind": "char", "code": int(v) & 255}
        if t.code == gdb.TYPE_CODE_FLT:
            return {"kind": "number", "n": float(v) if abs(float(v)) < 1e300 else 0, "text": str(v)}
        return {"kind": "number", "n": int(v), "text": str(v)}


def quoted(args):
    # Windows programs split their own command line; elsewhere gdb goes through a shell.
    if WINDOWS:
        return " ".join(subprocess.list2cmdline([a]) for a in args)
    return " ".join(shlex.quote(a) for a in args)


def record(source, exe, args, work, paths):
    name = os.path.basename(source)
    text = read(source).split("\n")
    slashes = lambda path: path.replace("\\", "/")
    for command in ("set pagination off", "set confirm off", "set print thread-events off", "set print inferior-events off",
                    f'file "{slashes(exe)}"', f"set cwd {slashes(work)}",
                    *(f"set environment OSER_{key.upper()} {slashes(path)}" for key, path in paths.items()),
                    # Windows fills fresh memory with 0xBAADF00D when a debugger watches; a normal run doesn't.
                    "set environment _NO_DEBUG_HEAP 1",
                    "break main", "set args " + quoted(args)):
        gdb.execute(command, to_string=True)

    reader = Reader()
    steps, lines, stopped = [], Lines(), {}
    gdb.events.exited.connect(lambda e: stopped.update(exited=getattr(e, "exit_code", None)))
    gdb.events.stop.connect(lambda e: stopped.update(signal=e.stop_signal) if isinstance(e, gdb.SignalEvent) else None)

    def place(frame):
        sal = frame.find_sal()
        return (sal.line, sal.symtab) if sal.symtab and os.path.basename(sal.symtab.filename) == name else (0, None)

    def chain():
        frame = gdb.newest_frame()
        while frame:
            yield frame
            frame = frame.older()

    def block(address, size, element):
        count = max(1, min(size // element.sizeof, MAX_ITEMS))
        kind = element if count == 1 else element.array(count - 1)
        return reader.value(gdb.Value(address).cast(kind.pointer()).dereference())

    def symbols(frame, line, finished):
        found, scope = {}, frame.block()
        while scope and not (scope.is_global or scope.is_static):
            for symbol in scope:
                if not (symbol.is_argument or symbol.is_variable) or symbol.name in found:
                    continue
                # A local has no meaning until the line that creates it has run.
                if not symbol.is_argument and not ready(symbol.line, line, finished, text):
                    continue
                found[symbol.name] = symbol
            if scope.function:
                break
            scope = scope.superblock
        variables = []
        for symbol in sorted(found.values(), key=lambda s: (not s.is_argument, s.line)):
            v = symbol.value(frame)
            item = {"name": symbol.name, "type": str(symbol.type), "value": reader.value(v)}
            if symbol.is_argument and symbol.name == "argv":
                memory = gdb.selected_inferior()
                pointers = [int.from_bytes(bytes(memory.read_memory(int(v) + 8 * i, 8)), "little") for i in range(len(args) + 1)]
                item["value"] = {"kind": "strings", "items": [cstring(p) for p in pointers]}
            variables.append(item)
        return variables

    def globals_in(table):
        out = []
        for scope in (table.global_block(), table.static_block()):
            for symbol in scope:
                if symbol.is_variable and symbol.symtab and os.path.basename(symbol.symtab.filename) == name:
                    out.append((symbol.line, {"name": symbol.name, "type": str(symbol.type), "value": reader.value(symbol.value())}))
        return [item for _, item in sorted(out, key=lambda pair: pair[0])]

    def snapshot():
        frames, globals_ = [], []
        ours = []
        for frame in chain():
            line, table = place(frame)
            if table:
                ours.append((frame, table, (frame.name(), int(frame.read_register("sp"))), line))
        finished = lines.step([(call, line) for _, _, call, line in ours])
        for frame, table, call, line in ours:
            variables = symbols(frame, line, finished[call])
            if not frames:
                globals_ = globals_in(table)
            frames.append({"function": frame.name(), "line": line, "variables": variables})
        heap = heap_values(heap_log(paths["heap"])[0], reader.types, block)
        return {"line": frames[0]["line"], "stack": frames, "globals": globals_, "heap": heap, "output": read(paths["out"])}

    def go(command):
        try:
            gdb.execute(command, to_string=True)
        except gdb.error:
            if "exited" not in stopped:
                raise

    go("run")
    end = {"status": "cut off"}
    while len(steps) < MAX_STEPS:
        if "exited" in stopped:
            end = {"status": "exited", "code": stopped["exited"]}
            break
        if not gdb.selected_inferior().pid:
            break
        only_one(heap_log(paths["heap"])[1])
        mine = bool(place(gdb.newest_frame())[1])
        if "signal" in stopped:
            if any(place(f)[1] for f in chain()):
                steps.append(snapshot())
            end = {"status": "crashed", "why": "signal " + str(stopped["signal"])}
            break
        if mine:
            steps.append(snapshot())
            go("step")
        elif any(place(f)[1] for f in chain()):
            go("finish")
        else:
            go("continue")

    if gdb.selected_inferior().pid:
        gdb.execute("kill", to_string=True)
    return steps, end
