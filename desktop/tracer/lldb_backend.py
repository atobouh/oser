"""Records a run through lldb's Python module."""
import os
import lldb
from common import MAX_ITEMS, MAX_STEPS, Lines, heap_log, heap_values, is_file, only_one, read, ready


class Reader:
    """Turns debugger values into plain JSON, noting where each one lives."""

    def __init__(self, process):
        self.process = process
        self.types = {}  # heap address -> element type, learned from typed pointers

    def cstring(self, address):
        if not address:
            return None
        error = lldb.SBError()
        text = self.process.ReadCStringFromMemory(address, MAX_ITEMS, error)
        return text if error.Success() else None

    def value(self, v, depth=0):
        out = self.shape(v, depth)
        address = v.GetLoadAddress()
        if address != lldb.LLDB_INVALID_ADDRESS:
            out["at"], out["size"] = address, v.GetByteSize()
        return out

    def shape(self, v, depth):
        t = v.GetType().GetCanonicalType()
        if t.IsPointerType():
            address = v.GetValueAsUnsigned()
            pointee = t.GetPointeeType().GetCanonicalType()
            out = {"kind": "pointer", "to": address}
            if pointee.GetBasicType() in (lldb.eBasicTypeChar, lldb.eBasicTypeSignedChar):
                out["text"] = self.cstring(address)
            if address and pointee.IsFunctionType():
                found = self.process.GetTarget().ResolveLoadAddress(address)
                out["label"] = (found.GetSymbol().GetName() or "a function") + "()"
            elif address and is_file(t.GetPointeeType().GetName()):
                out["label"] = "an open file"
            elif address and pointee.GetByteSize():
                self.types[address] = pointee
            return out
        if t.IsArrayType():
            element = t.GetArrayElementType().GetCanonicalType()
            count = min(v.GetNumChildren(), MAX_ITEMS)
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


def record(source, exe, args, work, paths):
    debugger = lldb.SBDebugger.Create()
    debugger.SetAsync(False)
    target = debugger.CreateTarget(exe)
    target.BreakpointCreateByName("main")
    launch = lldb.SBLaunchInfo(args)
    launch.SetEnvironmentEntries(["OSER_HEAP=" + paths["heap"], "OSER_IN=" + paths["in"], "OSER_OUT=" + paths["out"]], True)
    launch.SetWorkingDirectory(work)
    error = lldb.SBError()
    process = target.Launch(launch, error)
    if not error.Success():
        raise SystemExit("could not start the program: " + str(error))

    reader = Reader(process)
    steps, lines, end = [], Lines(), {"status": "cut off"}
    name = os.path.basename(source)
    text = read(source).split("\n")

    def mine(frame):
        entry = frame.GetLineEntry()
        return entry.IsValid() and os.path.basename(entry.GetFileSpec().GetFilename() or "") == name

    def block(address, size, element):
        count = max(1, min(size // element.GetByteSize(), MAX_ITEMS))
        kind = element if count == 1 else element.GetArrayType(count)
        return reader.value(target.CreateValueFromAddress("block", lldb.SBAddress(address, target), kind))

    def globals_in(frame, line):
        out = []
        for v in frame.GetVariables(False, False, True, False):
            where = v.GetDeclaration()
            if os.path.basename(where.GetFileSpec().GetFilename() or "") == name:
                out.append({"name": v.GetName().lstrip(":"), "type": v.GetTypeName(), "value": reader.value(v)})
        return out

    def snapshot(thread):
        frames, globals_ = [], []
        ours = [(frame, (frame.GetFunctionName(), frame.GetCFA()), frame.GetLineEntry().GetLine()) for frame in thread if mine(frame)]
        finished = lines.step([(call, line) for _, call, line in ours])
        for frame, call, line in ours:
            function = call[0]
            variables = []
            for v in frame.GetVariables(True, True, False, True):
                declared = v.GetDeclaration().GetLine()
                is_argument = v.GetValueType() == lldb.eValueTypeVariableArgument
                # A local has no meaning until the line that creates it has run.
                if not is_argument and not ready(declared, line, finished[call], text):
                    continue
                item = {"name": v.GetName(), "type": v.GetTypeName(), "value": reader.value(v)}
                if is_argument and v.GetName() == "argv":
                    base = v.GetValueAsUnsigned()
                    pointers = [process.ReadPointerFromMemory(base + 8 * i, lldb.SBError()) for i in range(len(args) + 1)]
                    item["value"] = {"kind": "strings", "items": [reader.cstring(p) for p in pointers]}
                variables.append(item)
            if not frames:
                globals_ = globals_in(frame, line)
            frames.append({"function": function, "line": line, "variables": variables})
        heap = heap_values(heap_log(paths["heap"])[0], reader.types, block)
        return {"line": frames[0]["line"], "stack": frames, "globals": globals_, "heap": heap, "output": read(paths["out"])}

    while len(steps) < MAX_STEPS:
        state = process.GetState()
        if state == lldb.eStateExited:
            end = {"status": "exited", "code": process.GetExitStatus()}
            break
        # Following one line at a time only makes sense for one process and one thread.
        try:
            only_one(heap_log(paths["heap"])[1], process.GetNumThreads())
        except SystemExit:
            process.Kill()
            raise
        thread = process.GetSelectedThread()
        if thread.GetStopReason() in (lldb.eStopReasonSignal, lldb.eStopReasonException):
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

    process.Kill()
    lldb.SBDebugger.Destroy(debugger)
    return steps, end
