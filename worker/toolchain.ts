// Preserve the encodings of precompressed build artifacts through Workers.
// The editor receives ordinary streaming WASM responses at the local URLs.
export async function toolchain(request: Request, assets: Fetcher) {
  const url = new URL(request.url);
  const c = url.pathname === "/playground.wasm";
  if (
    !c &&
    !["/rust/rustc-v7.wasm", "/rust/sysroot-v7.bundle"].includes(url.pathname)
  )
    return assets.fetch(request);
  if (!["HEAD", "GET"].includes(request.method))
    return new Response(null, { status: 405 });
  const parts = await Promise.all(
    (c ? ["/compiler-a.bin", "/compiler-b.bin"] : [url.pathname + ".bin"]).map(
      (path) =>
        assets.fetch(
          new Request(new URL(path, url), {
            headers: { "Accept-Encoding": "identity" },
          }),
        ),
    ),
  );
  if (parts.some((part) => !part.ok || !part.body))
    return new Response("Compiler unavailable", { status: 503 });
  const headers = new Headers({
    "Content-Type": url.pathname.endsWith(".wasm")
      ? "application/wasm"
      : "application/octet-stream",
    "Content-Encoding": c ? "gzip" : "br",
    "Cache-Control": c
      ? "public, max-age=0, must-revalidate"
      : "public, max-age=31536000, immutable",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
  });
  // Progress is measured after the browser decompresses the compiler.
  const size = parts[0].headers.get("X-Wasm-Size");
  if (c && size) headers.set("X-Wasm-Size", size);
  const tags = parts.map((part) =>
    part.headers.get("etag")?.replaceAll('"', ""),
  );
  if (tags.every(Boolean)) {
    const tag = '"' + tags.join("-") + '"';
    headers.set("ETag", tag);
    if (request.headers.get("if-none-match") === tag)
      return new Response(null, { status: 304, headers });
  }
  let index = 0;
  let reader = parts[index].body!.getReader();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const chunk = await reader.read();
      if (!chunk.done) controller.enqueue(chunk.value);
      else if (++index === parts.length) controller.close();
      else reader = parts[index].body!.getReader();
    },
    async cancel() {
      await reader.cancel();
      for (const part of parts.slice(index + 1)) await part.body?.cancel();
    },
  });
  return new Response(request.method === "HEAD" ? null : body, {
    headers,
    encodeBody: "manual",
  });
}
