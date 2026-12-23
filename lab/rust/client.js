// Adapt the optional Rust worker to the editor's existing compiler events.
export function rustCompiler(playground) {
  let worker, job, idle;
  function release() {
    clearTimeout(idle);
    worker?.terminate();
    worker = null;
  }
  function stop(message = "Stopped") {
    release();
    job?.reject(new Error(message));
    job = null;
  }
  function write(text) {
    if (!job?.input) return false;
    const state = new Int32Array(job.input, 0, 1);
    if (Atomics.load(state, 0) !== 0) return false;
    const bytes = text === null ? null : new TextEncoder().encode(text);
    if (bytes && bytes.length > job.input.byteLength - 4) return false;
    if (bytes) new Uint8Array(job.input, 4).set(bytes);
    Atomics.store(state, 0, bytes?.length ?? -1);
    Atomics.notify(state, 0);
    return true;
  }
  return {
    stop,
    writeStdin: write,
    closeStdin: () => write(null),
    run({ source, compileOnly, args, interactive, onEvent }) {
      clearTimeout(idle);
      if (job) stop();
      worker ??= new Worker(new URL("./worker.js", import.meta.url), {
        type: "module",
        name: "Rust · OSER",
      });
      const input = interactive ? new SharedArrayBuffer(65536 + 4) : null;
      return new Promise((resolve, reject) => {
        job = { input, reject };
        worker.onerror = (e) =>
          stop(
            e.message ||
              "Could not load Rust. Retry after rebuilding the local Rust bundle.",
          );
        worker.onmessage = ({ data }) => {
          if (data.type === "error") return stop(data.message);
          if (data.type !== "done") return onEvent(data);
          job = null;
          idle = setTimeout(release, 120000);
          try {
            if (data.result.files) playground.setFiles(data.result.files);
            resolve(data.result);
          } catch (e) {
            reject(e);
          }
        };
        worker.postMessage({
          source,
          args,
          compileOnly,
          input,
          files: compileOnly ? [] : playground.getFiles(),
        });
      });
    },
  };
}
