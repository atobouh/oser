// Run the pinned Weblings compiler and its WASI output in separate virtual
// filesystems. The compiled program only sees the exercise's runtime files.
const utf8 = new TextEncoder();
function diagnostics(raw, source) {
  const lines = source.split("\n");
  const messages = [];
  for (const line of raw.trim().split("\n")) {
    let d;
    try {
      d = JSON.parse(line);
    } catch {
      if (line) messages.push(line);
      continue;
    }
    const span = d.spans?.find(
      (s) => s.is_primary && s.file_name === "/work/main.rs",
    );
    if (!span) {
      if (
        !/^(aborting due to|\d+ warnings? emitted|For more information)/.test(
          d.message,
        )
      )
        messages.push(d.rendered || d.message);
      continue;
    }
    // The IDE's existing jump targets use one-based UTF-8 byte columns.
    const prefix = [...(lines[span.line_start - 1] || "")]
      .slice(0, span.column_start - 1)
      .join("");
    const column = utf8.encode(prefix).length + 1;
    const code = d.code?.code ? " [" + d.code.code + "]" : "";
    messages.push(
      `main.rs:${span.line_start}:${column}: ${d.level}: ${d.message}${code}`,
    );
    for (const child of d.children || [])
      if (child.level === "help") messages.push("  help: " + child.message);
  }
  return messages.join("\n");
}

export function createEngine(shim, compiler, bundle) {
  const { File, Fd, Directory, PreopenDirectory, WASI, OpenFile } = shim;
  const decoder = new TextDecoder();
  if (decoder.decode(bundle.subarray(0, 6)) !== "RIWB1\n")
    throw Error("Invalid Rust libraries");
  const base =
    10 + new DataView(bundle.buffer, bundle.byteOffset).getUint32(6, true);
  const { files } = JSON.parse(decoder.decode(bundle.subarray(10, base)));
  const root = new Map();
  for (const { p, o, l } of files) {
    if (p === "manifest.json") continue;
    const parts = p.split("/");
    const name = parts.pop();
    let dir = root;
    for (const part of parts) {
      if (!dir.has(part)) dir.set(part, new Directory(new Map()));
      dir = dir.get(part).contents;
    }
    dir.set(
      name,
      new File(bundle.subarray(base + o, base + o + l), { readonly: true }),
    );
  }

  class Output extends Fd {
    decoder = new TextDecoder();
    constructor(write) {
      super();
      this.write = write;
    }
    fd_write(bytes) {
      this.write(this.decoder.decode(bytes, { stream: true }));
      return { ret: 0, nwritten: bytes.length };
    }
  }
  class Input extends Fd {
    constructor(read) {
      super();
      this.read = read;
    }
    fd_read(size) {
      return { ret: 0, data: this.read(size) };
    }
  }
  function toDir(entries) {
    return new Map(
      entries.map(([name, data]) => [
        name,
        Array.isArray(data) ? new Directory(toDir(data)) : new File(data),
      ]),
    );
  }
  function fromDir(dir) {
    return Array.from(dir.contents, ([name, item]) => [
      name,
      item instanceof Directory ? fromDir(item) : item.data,
    ]);
  }
  async function execute(module, args, env, fds) {
    const wasi = new WASI(args, env, fds, { debug: false });
    const instance = await WebAssembly.instantiate(module, {
      wasi_snapshot_preview1: wasi.wasiImport,
    });
    return wasi.start(instance);
  }
  return async (
    { source, compileOnly = false, files = [], args = [], read },
    send,
  ) => {
    const start = performance.now();
    send({ type: "stage", name: "Compiling" });
    let log = "";
    const capture = new Output((text) => {
      log += text;
    });
    const work = new PreopenDirectory(
      "/work",
      new Map([["main.rs", new File(utf8.encode(source))]]),
    );
    const flags = compileOnly
      ? ["--emit=metadata", "-o", "/work/main.rmeta"]
      : ["-Zunstable-options", "-O", "-Cpanic=abort", "-o", "/work/main.wasm"];
    let code;
    try {
      code = await execute(
        compiler,
        [
          "rustc",
          "/work/main.rs",
          "--sysroot",
          "/sysroot",
          "--target",
          "wasm32-wasip1",
          "--edition",
          "2024",
          "--error-format=json",
          ...flags,
        ],
        ["CLIF2WASM_OBJECT=1"],
        [
          new Fd(),
          capture,
          capture,
          new PreopenDirectory("/tmp", new Map()),
          new PreopenDirectory("/sysroot", root),
          work,
        ],
      );
    } catch (error) {
      if (!log) throw error;
      code = 1;
    }
    const text = diagnostics(log, source);
    if (text) send({ type: "output", stream: "stderr", text: text + "\n" });
    const compileMs = performance.now() - start;
    if (compileOnly || code) return { code, compileMs, phase: "compile" };
    const wasm = work.dir.contents.get("main.wasm")?.data;
    if (!wasm?.length)
      throw Error("Rust did not produce a WebAssembly module.");
    const metrics = { compileMs, bytes: wasm.length };
    send({ type: "stage", name: "Running", ...metrics });
    const runtime = new PreopenDirectory(".", toDir(files));
    const output = (stream) =>
      new Output((text) =>
        send({ type: "output", stream, text, runtime: true }),
      );
    const runStart = performance.now();
    const input = read ? new Input(read) : new OpenFile(new File([]));
    code = await execute(
      await WebAssembly.compile(wasm),
      ["program.wasm", ...args],
      [],
      [input, output("stdout"), output("stderr"), runtime],
    );
    return {
      ...metrics,
      phase: "run",
      code,
      files: fromDir(runtime.dir),
      runMs: performance.now() - runStart,
    };
  };
}
