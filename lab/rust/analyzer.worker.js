import { rustQuery } from "./analyzer.js";
const root = "/rust/analyzer-v1/";
async function unpack(name) {
  const response = await fetch(root + name + ".bin");
  if (!response.ok) throw Error("Could not download rust-analyzer");
  return new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  );
}
async function load(source) {
  const url = root + "analyzer.js";
  const [{ default: init, WorldState }, binary, ...libraries] =
    await Promise.all([
      import(/* @vite-ignore */ url),
      unpack("engine").then((r) => r.arrayBuffer()),
      ...["std", "core", "alloc"].map((name) =>
        unpack(name).then((r) => r.text()),
      ),
    ]);
  await init({ module_or_path: binary });
  const state = new WorldState();
  state.init(source, ...libraries);
  return { source, state, libraries };
}
let service;
self.onmessage = async ({ data: { id, method, source, position } }) => {
  try {
    const rust = await (service ??= load(source));
    if (rust.source !== source) {
      rust.state.replace_source(source);
      rust.source = source;
    }
    self.postMessage({
      id,
      result: rustQuery(rust.state, rust.libraries, method, source, position),
    });
  } catch (error) {
    self.postMessage({ id, error: error.message });
  }
};
