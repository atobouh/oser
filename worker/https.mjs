// Match only the HTTP scheme of the apex. HTTPS assets stay on the static path.
export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.protocol !== "http:" || url.hostname !== "oser.cc")
      return new Response(null, { status: 404 });
    // Never replay a submitted body across a redirect.
    if (request.method !== "GET" && request.method !== "HEAD")
      return new Response("Use HTTPS.", {
        status: 403,
        headers: { "Cache-Control": "no-store" },
      });
    return Response.redirect(
      "https://oser.cc" + url.pathname + url.search,
      308,
    );
  },
};
