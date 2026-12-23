let worker,
  sequence = 0,
  idle;
const requests = new Map();
function release(reason) {
  clearTimeout(idle);
  worker?.terminate();
  worker = undefined;
  for (const { reject } of requests.values()) reject(Error(reason));
  requests.clear();
}

export function rustLanguage(method, source, position) {
  clearTimeout(idle);
  if (!worker) {
    worker = new Worker(new URL("./analyzer.worker.js", import.meta.url), {
      type: "module",
      name: "rust-analyzer",
    });
    worker.onerror = () => release("Could not start rust-analyzer.");
    worker.onmessage = ({ data: { id, result, error } }) => {
      if (error) return release(error);
      requests.get(id)?.resolve(result);
      requests.delete(id);
      if (!requests.size) idle = setTimeout(release, 120000);
    };
  }
  const id = ++sequence;
  const timeout = setTimeout(() => release("Rust analysis timed out."), 60000);
  return new Promise((resolve, reject) => {
    requests.set(id, { resolve, reject });
    worker.postMessage({ id, method, source, position });
  }).finally(() => clearTimeout(timeout));
}
