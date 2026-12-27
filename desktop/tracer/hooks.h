/* Force-included into the learner's file so heap calls can be recorded. */
#include <pthread.h>
#include <stdlib.h>
#include <string.h>
#ifndef _WIN32
#include <unistd.h>
pid_t oser_fork(void);
#define fork() oser_fork()
#endif
int oser_thread(pthread_t *, const pthread_attr_t *, void *(*)(void *), void *);
#define pthread_create(t, a, f, x) oser_thread(t, a, f, x)
void *oser_malloc(size_t);
void *oser_calloc(size_t, size_t);
void *oser_realloc(void *, size_t);
char *oser_strdup(const char *);
void oser_free(void *);
#define malloc(n) oser_malloc(n)
#define calloc(c, n) oser_calloc(c, n)
#define realloc(p, n) oser_realloc(p, n)
#define strdup(s) oser_strdup(s)
#define free(p) oser_free(p)
