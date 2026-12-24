/* Linked into a traced program: unbuffered output, and a log of every heap call. */
#include <fcntl.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

static int log_fd = -1;

__attribute__((constructor)) static void oser_start(void) {
    setvbuf(stdout, NULL, _IONBF, 0);
    const char *path = getenv("OSER_HEAP");
    if (path) log_fd = open(path, O_WRONLY | O_CREAT | O_TRUNC, 0600);
}
static void note(char op, void *p, size_t n) {
    if (log_fd >= 0 && p) dprintf(log_fd, "%c %llu %zu\n", op, (unsigned long long)p, n);
}
void *oser_malloc(size_t n) { void *p = malloc(n); note('a', p, n); return p; }
void *oser_calloc(size_t c, size_t n) { void *p = calloc(c, n); note('a', p, c * n); return p; }
void *oser_realloc(void *old, size_t n) { void *p = realloc(old, n); if (p) { note('f', old, 0); note('a', p, n); } return p; }
char *oser_strdup(const char *s) { char *p = strdup(s); if (p) note('a', p, strlen(p) + 1); return p; }
void oser_free(void *p) { note('f', p, 0); free(p); }
pid_t oser_fork(void) { note('x', (void *)1, 0); return fork(); }
int oser_thread(pthread_t *t, const pthread_attr_t *a, void *(*f)(void *), void *x) { note('x', (void *)2, 0); return pthread_create(t, a, f, x); }
