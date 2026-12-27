/* Linked into a traced program: unbuffered output, and a log of every heap call.
   OSER_IN and OSER_OUT point the program's input and output at files, which works
   the same under every debugger. */
#include <fcntl.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#include <io.h>
#else
#include <unistd.h>
#endif

static int log_fd = -1;

__attribute__((constructor)) static void oser_start(void) {
    const char *in = getenv("OSER_IN"), *out = getenv("OSER_OUT"), *heap = getenv("OSER_HEAP");
    if (in && !freopen(in, "r", stdin)) exit(125);
    if (out && !freopen(out, "w", stdout)) exit(125);
    setvbuf(stdout, NULL, _IONBF, 0);
    if (heap) log_fd = open(heap, O_WRONLY | O_CREAT | O_TRUNC, 0600);
}
static void note(char op, void *p, size_t n) {
    char line[64];
    if (log_fd < 0 || !p) return;
    int length = snprintf(line, sizeof line, "%c %llu %llu\n", op, (unsigned long long)(size_t)p, (unsigned long long)n);
    if (write(log_fd, line, length) != length) log_fd = -1;
}
void *oser_malloc(size_t n) { void *p = malloc(n); note('a', p, n); return p; }
void *oser_calloc(size_t c, size_t n) { void *p = calloc(c, n); note('a', p, c * n); return p; }
void *oser_realloc(void *old, size_t n) { void *p = realloc(old, n); if (p) { note('f', old, 0); note('a', p, n); } return p; }
char *oser_strdup(const char *s) { char *p = strdup(s); if (p) note('a', p, strlen(p) + 1); return p; }
void oser_free(void *p) { note('f', p, 0); free(p); }
#ifndef _WIN32
pid_t oser_fork(void) { note('x', (void *)1, 0); return fork(); }
#endif
int oser_thread(pthread_t *t, const pthread_attr_t *a, void *(*f)(void *), void *x) { note('x', (void *)2, 0); return pthread_create(t, a, f, x); }
