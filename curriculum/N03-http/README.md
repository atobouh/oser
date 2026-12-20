# N03 · Event-driven HTTP/1.1 file server

**Path** — Networking

**Environment** — Linux · epoll\
**Builds on** — [09](../09-search/README.md) · [12](../12-tcp/README.md)

Build a small web server. One thread watches many connections for work it can do now. Other threads prepare file responses so a slow operation need not stop every client.

**First pass** — Build the Linux server first. The macOS backend is a later extension.

- [N03a · Parse incremental HTTP/1.1 requests](N03a.md)
- [N03b · Generate HTTP responses for file requests](N03b.md)
- [N03c · Compare level-triggered and edge-triggered `epoll`](N03c.md)
- [N03d · Schedule connection deadlines with a min-heap and `timerfd`](N03d.md)
- [N03e · Deliver worker results to an event loop with `eventfd`](N03e.md)
- [N03f · Verify an HTTPS server certificate and hostname · Optional](N03f.md)
- **[N03 final · Serve HTTP files with an event loop and worker threads](N03-final.md)**

**Read and investigate** — Follow a readiness event in [nginx · epoll module](https://github.com/nginx/nginx/blob/master/src/event/modules/ngx_epoll_module.c). Compare queue depth, resident memory and tail latency before and after slowing one client. Save the workload with the fix.
