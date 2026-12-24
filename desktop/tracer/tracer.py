#!/usr/bin/env python3
"""Run a C program one line at a time and write down what happened.

usage: tracer.py program.c [-o trace.json] [--stdin TEXT] [-- ARG ...]

Needs a C compiler and lldb with its Python module (Xcode Command Line Tools on macOS).
"""
import argparse, json, os, shlex, subprocess, sys, tempfile

try:
    import lldb  # already there when this file is loaded by lldb itself
except ImportError:
    lldb = None

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_STEPS = 1500
MAX_BYTES = 48


def build(source, work):
    exe = os.path.join(work, "program")
    cc = shlex.split(os.environ.get("CC", "cc"))
    runtime = os.path.join(work, "runtime.o")
    subprocess.run([*cc, "-std=c17", "-D_DEFAULT_SOURCE", "-c", os.path.join(HERE, "runtime.c"), "-o", runtime], check=True)
    subprocess.run([*cc, "-std=c17", "-D_DEFAULT_SOURCE", "-g", "-O0", "-include", os.path.join(HERE, "hooks.h"),
                    source, runtime, "-o", exe, "-pthread"], check=True)
    return exe


class Reader:
    """Turns debugger values into plain JSON."""

    def __init__(self, target, process):
        self.target, self.process = target, process
        self.types = {}  # heap address -> struct type, learned from typed pointers

    def cstring(self, address):
        if not address:
            return None
        error = lldb.SBError()
        text = self.process.ReadCStringFromMemory(address, MAX_BYTES, error)
        return text if error.Success() else None

    def value(self, v, depth=0):
        t = v.GetType().GetCanonicalType()
        if t.IsPointerType():
            address = v.GetValueAsUnsigned()
            pointee = t.GetPointeeType().GetCanonicalType()
            out = {"kind": "pointer", "to": address}
            if pointee.GetBasicType() in (lldb.eBasicTypeChar, lldb.eBasicTypeSignedChar):
                out["text"] = self.cstring(address)
            elif pointee.GetTypeClass() == lldb.eTypeClassStruct and address:
                self.types[address] = pointee
            return out
        if t.IsArrayType():
            element = t.GetArrayElementType().GetCanonicalType()
            count = min(v.GetNumChildren(), MAX_BYTES)
            items = [self.value(v.GetChildAtIndex(i), depth + 1) for i in range(count)]
            return {"kind": "array", "address": v.GetLoadAddress(), "of": element.GetName(), "items": items}
        if t.GetTypeClass() in (lldb.eTypeClassStruct, lldb.eTypeClassUnion) and depth < 3:
            fields = [{"name": c.GetName(), "value": self.value(c, depth + 1)}
                      for c in (v.GetChildAtIndex(i) for i in range(v.GetNumChildren()))]
            return {"kind": "struct", "type": t.GetName(), "fields": fields}
        basic = t.GetBasicType()
        if basic in (lldb.eBasicTypeChar, lldb.eBasicTypeSignedChar, lldb.eBasicTypeUnsignedChar):
            return {"kind": "char", "code": v.GetValueAsUnsigned() & 255}
        if basic == lldb.eBasicTypeBool:
            return {"kind": "number", "n": v.GetValueAsUnsigned()}
        signed = v.GetValueAsSigned()
        return {"kind": "number", "n": signed, "text": v.GetValue()}


def heap_blocks(path):
    live = {}
    if os.path.exists(path):
        for line in open(path):
            op, address, size = line.split()
            if op == "a":
                live[int(address)] = int(size)
            elif op == "f":
                live.pop(int(address), None)
    return live


def trace(source, args, stdin):
    source = os.path.abspath(source)
    with tempfile.TemporaryDirectory() as work:
        exe = build(source, work)
        out_path, in_path, heap_path = (os.path.join(work, n) for n in ("out", "in", "heap"))
        open(in_path, "w").write(stdin)

        debugger = lldb.SBDebugger.Create()
        debugger.SetAsync(False)
        target = debugger.CreateTarget(exe)
        target.BreakpointCreateByName("main")
        launch = lldb.SBLaunchInfo(args)
        launch.SetEnvironmentEntries(["OSER_HEAP=" + heap_path], True)
        launch.AddOpenFileAction(0, in_path, True, False)
        launch.AddOpenFileAction(1, out_path, False, True)
        launch.SetWorkingDirectory(work)
        error = lldb.SBError()
        process = target.Launch(launch, error)
        if not error.Success():
            raise SystemExit("could not start the program: " + str(error))

        reader = Reader(target, process)
        steps, visited, end = [], set(), {"status": "cut off"}

        def mine(frame):
            entry = frame.GetLineEntry()
            return entry.IsValid() and os.path.basename(entry.GetFileSpec().GetFilename() or "") == os.path.basename(source)

        def snapshot(thread):
            frames = []
            for frame in thread:
                if not mine(frame):
                    continue
                line = frame.GetLineEntry().GetLine()
                name = frame.GetFunctionName()
                key = (name, line, frame.GetCFA())
                variables = []
                for v in frame.GetVariables(True, True, False, True):
                    declared = v.GetDeclaration().GetLine()
                    is_argument = v.GetValueType() == lldb.eValueTypeVariableArgument
                    # A local has no meaning until the line that creates it has run.
                    if not is_argument and (declared > line or (declared == line and key not in visited)):
                        continue
                    item = {"name": v.GetName(), "type": v.GetTypeName(), "value": reader.value(v)}
                    if is_argument and v.GetName() == "argv":
                        base = v.GetValueAsUnsigned()
                        pointers = [process.ReadPointerFromMemory(base + 8 * i, lldb.SBError()) for i in range(len(args) + 1)]
                        item["value"] = {"kind": "strings", "items": [reader.cstring(p) for p in pointers]}
                    variables.append(item)
                visited.add(key)
                frames.append({"function": name, "line": line, "variables": variables})
            live = heap_blocks(heap_path)
            heap = []
            for address, size in live.items():
                block = {"address": address, "size": size}
                kind = reader.types.get(address)
                if kind:
                    where = lldb.SBAddress(address, target)
                    block["value"] = reader.value(target.CreateValueFromAddress("block", where, kind))
                heap.append(block)
            output = open(out_path, errors="replace").read() if os.path.exists(out_path) else ""
            return {"line": frames[0]["line"], "stack": frames, "heap": heap, "output": output}

        while len(steps) < MAX_STEPS:
            state = process.GetState()
            if state == lldb.eStateExited:
                end = {"status": "exited", "code": process.GetExitStatus()}
                break
            # Following one line at a time only makes sense for one process and one thread.
            flags = {line.split()[1] for line in open(heap_path) if line.startswith("x ")} if os.path.exists(heap_path) else set()
            if flags or process.GetNumThreads() > 1:
                process.Kill()
                what = "starts another process" if "1" in flags else "starts threads"
                raise SystemExit(f"this program {what}; the tracer can only follow a single one so far")
            thread = process.GetSelectedThread()
            reason = thread.GetStopReason()
            if reason in (lldb.eStopReasonSignal, lldb.eStopReasonException):
                for frame in thread:
                    if mine(frame):
                        steps.append(snapshot(thread))
                        break
                end = {"status": "crashed", "why": thread.GetStopDescription(120)}
                break
            top = thread.GetFrameAtIndex(0)
            if mine(top):
                steps.append(snapshot(thread))
                thread.StepInto()
            elif any(mine(f) for f in thread):
                thread.StepOut()
            else:
                process.Continue()

        output = open(out_path, errors="replace").read() if os.path.exists(out_path) else ""
        process.Kill()
        lldb.SBDebugger.Destroy(debugger)
    name = "./" + os.path.splitext(os.path.basename(source))[0]
    for step in steps:  # the temporary build path means nothing to the reader
        for frame in step["stack"]:
            for v in frame["variables"]:
                if v["value"]["kind"] == "strings" and v["value"]["items"]:
                    v["value"]["items"][0] = name
    return {"file": os.path.basename(source), "source": open(source).read().rstrip("\n").split("\n"),
            "args": args, "stdin": stdin, "steps": steps, "output": output, "end": end}


def run(argv):
    cut = argv.index("--") if "--" in argv else len(argv)
    parser = argparse.ArgumentParser()
    parser.add_argument("source")
    parser.add_argument("-o", "--out", default="-")
    parser.add_argument("--stdin", default="")
    options = parser.parse_args(argv[:cut])
    result = trace(options.source, argv[cut + 1:], options.stdin)
    text = json.dumps(result, separators=(",", ":"))
    if options.out == "-":
        print(text)
    else:
        open(options.out, "w").write(text + "\n")
        os.write(2, f"{options.out}: {len(result['steps'])} steps, {result['end']['status']}, output {result['output']!r}\n".encode())


# The debugger's Python module only loads reliably inside lldb, so the script
# started from a shell hands its arguments to a copy of itself running there.
# lldb swallows exit statuses, so failures come back as a marked line on stderr.
FAILED = "tracer: "


def __lldb_init_module(debugger, _):
    try:
        run(json.loads(os.environ["OSER_TRACE_ARGS"]))
    except (Exception, SystemExit) as problem:
        os.write(2, f"{FAILED}{problem}\n".encode())


if __name__ == "__main__":
    env = dict(os.environ, OSER_TRACE_ARGS=json.dumps(sys.argv[1:]))
    done = subprocess.run(["lldb", "--batch", "--no-lldbinit", "-o", "command script import " + json.dumps(os.path.abspath(__file__))],
                          env=env, capture_output=True, text=True)
    sys.stdout.write(done.stdout.split("\n", 1)[1] if done.stdout.startswith("(lldb)") else done.stdout)
    sys.stderr.write(done.stderr)
    sys.exit(done.returncode or (1 if FAILED in done.stderr else 0))
