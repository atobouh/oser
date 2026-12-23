# Event-driven HTTP/1.1 file server

**Path** — Networking

**Environment** — Linux · epoll\
**Builds on** — [Parallel search](../09-search/README.md) · [TCP server](../12-tcp/README.md)

Build a small web server. One thread watches many connections for work it can do now. Other threads prepare file responses so a slow operation need not stop every client.

**Before you start** — First trace a request split across reads. Then trace a late worker result after disconnect. Review the [work queue](../09-search/09e.md) and [nonblocking relay](../12-tcp/12f.md) if either timeline is unclear.

**First pass** — Build the Linux server first. The macOS backend is a later extension.

1. [Parse incremental HTTP/1.1 requests](N03a.md)
1. [Generate HTTP responses for file requests](N03b.md)
1. [Compare level-triggered and edge-triggered `epoll`](N03c.md)
1. [Schedule connection deadlines with a min-heap and `timerfd`](N03d.md)
1. [Deliver worker results to an event loop with `eventfd`](N03e.md)
1. [Verify an HTTPS server certificate and hostname · Optional](N03f.md)

**[Final project · Serve HTTP files with an event loop and worker threads](N03-final.md)**

**Read and investigate** — Follow a readiness event in [nginx · epoll module][@github-ngx-epoll-module-c]. Compare queue depth, resident memory and tail latency before and after slowing one client. Save the workload with the fix.

<!-- Generated source links · npm run knowledge:sync -->

[@github-ngx-epoll-module-c]: https://github.com/nginx/nginx/blob/master/src/event/modules/ngx_epoll_module.c
