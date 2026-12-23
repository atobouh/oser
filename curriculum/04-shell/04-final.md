# Combine shell built-ins, redirection and pipelines in `msh`

**Platform** — Linux · C17 and POSIX

## Description

Build `msh`. Combine the prompt, parser, launcher, redirection and pipelines. First support `cd`, `pwd`, `set`, `get` and `exit` on foreground commands. For the job-control extension, add `jobs`, `bg` and `fg` after [job control](04f.md). Add a trace mode showing the process IDs and pipe ends for each stage. Trace a run of `ls | wc -l` and identify each child, the program it loads and the pipe ends it keeps. Use [the ELF loading exercise](04g.md) to recognize the loader in the trace.

Use the token tags to distinguish redirections from arguments and the callback table for built-ins. After a failed redirection, the next command should still use the terminal. Release temporary parsing storage even on this path.

If you completed [directory lookup](04h.md), locate the directory reads in the trace. If you completed [the syntax tree exercise](04i.md), compare a three-command pipeline with the plan printed from the equivalent postfix input.

## Expected behavior

In a directory containing three ordinary files with simple names, `ls | wc -l` prints `3`. Trace output goes to standard error so it cannot change that count. With job control enabled, `sleep 30 &` returns a prompt and `jobs` lists the running job.

## Concepts to learn

1. **Process creation and `PATH` search** <!-- use process-creation-and-path-search | spawn -->

   A child inherits process state from `fork`. PATH-aware exec functions locate a candidate executable when given a bare command name.\
   **Book** — *The Linux Programming Interface* · §24.2, p. 515 · §27.2.1, p. 568\
   **Also** — [fork(2)][@man7-fork-2], [execvp(3)][@man7-exec-3], [CS:APP · shellex.c][@csapp-shellex-c]

   <details><summary>Review questions</summary>
   <details><summary>What does a shell normally do for an external foreground command?</summary>Fork a child and let it perform PATH-aware execution.</details>
   <details><summary>What if the command is ./tool?</summary>Use that relative path directly.</details>
   <details><summary>How can command lookup change without editing the program?</summary>Change PATH or its search order.</details>
   <p><strong>Common misconception</strong> “The interactive shell must replace itself for every command.”</p>
   </details>

2. **Process image replacement with `exec`** <!-- use process-image-replacement-with-exec | spawn -->

   Successful execution changes the program running under the same PID. Open descriptors can survive this transition.\
   **Books** — *The Linux Programming Interface* · §27.1, p. 563 · *CS:APP* · §7.9, p. 697\
   **Also** — [execve(2)][@man7-execve-2], [Kerrisk · t_execve.c][@man7-t-execve-c]

   <details><summary>Review questions</summary>
   <details><summary>After exec succeeds, which PID runs the new image?</summary>The caller's existing PID.</details>
   <details><summary>What happens to the old stack?</summary>The old process image is replaced.</details>
   <details><summary>Why set up redirection first?</summary>Selected descriptors survive into the new image.</details>
   <p><strong>Common misconception</strong> “Successful exec returns to the shell's child branch.”</p>
   </details>

3. **Pipeline process and descriptor ownership** <!-- use pipeline-process-and-descriptor-ownership | pipes fd -->

   Each child keeps the descriptors for its own input and output. For the job-control extension, put all stages of a pipeline in one process group and give terminal input to the foreground group.\
   **Book** — *The Linux Programming Interface* · §34.7.2, p. 717 · §44.4, p. 899\
   **Also** — [setpgid(2)][@man7-setpgid-2], [tcsetpgrp(3)][@man7-tcsetpgrp-3], [Kerrisk · pipe_ls_wc.c][@man7-pipe-ls-wc-c]

   <details><summary>Review questions</summary>
   <details><summary>How many ordinary pipes connect three linear stages?</summary>Two.</details>
   <details><summary>Which descriptors does the middle stage need for data flow?</summary>Input from the first pipe and output to the second.</details>
   <details><summary>After duplication, which redundant ends should it close?</summary>All original pipe descriptors not serving as the final standard descriptors.</details>
   <p><strong>Common misconception</strong> “Each command needs a separate pipe even at the end.”</p>
   </details>

4. **Pipe blocking, EOF and `SIGPIPE`** <!-- use pipe-blocking-eof-and-sigpipe | pipes signals -->

   A reader sees EOF only after buffered data is consumed and all writers close. A writer with no readers can receive SIGPIPE.\
   **Book** — *The Linux Programming Interface* · §44.10, p. 917\
   **Also** — [pipe(7)][@pipe]

   <details><summary>Review questions</summary>
   <details><summary>What happens by default on writing to a pipe with no readers?</summary>SIGPIPE normally terminates the writer.</details>
   <details><summary>If SIGPIPE is ignored, what error is expected?</summary>EPIPE.</details>
   <details><summary>Can a pipe with no writers still yield data?</summary>Yes, until queued bytes drain.</details>
   <p><strong>Common misconception</strong> “An abandoned pipe simply buffers more data.”</p>
   </details>

5. **File descriptor lifetime and cleanup** <!-- use file-descriptor-lifetime-and-cleanup | fd fail -->

   Account for the parent's copies as well as those inherited by both children.\
   **Book** — *The Linux Programming Interface* · §27.4, p. 575 · §5.4, p. 94\
   **Also** — [close(2)][@man7-close-2]

   <details><summary>Review questions</summary>
   <details><summary>How can the shell prevent EOF despite never writing?</summary>By retaining a write descriptor.</details>
   <details><summary>When should the parent drop unused pipe ends?</summary>Before blocking on child completion.</details>
   <details><summary>What can reveal accumulating descriptor leaks?</summary>Compare the shell's open descriptors across repeated pipelines.</details>
   <p><strong>Common misconception</strong> “Only active writers matter to EOF.”</p>
   </details>

6. **Optional · background job updates with `SIGCHLD`** <!-- use background-job-updates-with-sigchld | signals spawn -->

   Linux can notify a parent through `SIGCHLD` when a child changes state. One notification may cover several children. Keep their recorded states consistent with the statuses the shell collects.\
   **Book** — *The Linux Programming Interface* · §26.3, p. 555 · §34.7.2, p. 717\
   **Also** — [waitpid(2)][@man7-waitpid-2]

   <details><summary>Review questions</summary>
   <details><summary>Can one pending SIGCHLD cover several exits?</summary>Yes, standard signals can coalesce.</details>
   <details><summary>How can the shell collect all available changes?</summary>Repeat nonblocking waitpid until no reports remain.</details>
   <details><summary>Why update the job table outside a handler?</summary>Complex updates can use operations unsafe in signal context.</details>
   <p><strong>Common misconception</strong> “One notification corresponds to exactly one child.”</p>
   </details>

7. **Shell command execution and system call tracing** <!-- use shell-command-execution-and-system-call | syscall -->

   Separate the work done by your shell from the work done by the new program. In a Linux trace, identify the call that starts `ls`, the loader’s memory mappings, the directory reads, the output writes and the shell waiting for completion. The exact calls can vary.\
   **Books** — *Systems Performance* · §5.5.4, p. 205 · *CS:APP* · §8.4.6, p. 753\
   **Also** — [strace(1)][@man7-strace-1], [ELF specification][@gabi-home], [getdents(2)][@man7-getdents-2]

   <details><summary>Review questions</summary>
   <details><summary>Which trace option lets you follow child processes on Linux?</summary>strace -f.</details>
   <details><summary>What distinguishes loading ls from reading a directory?</summary>execve starts its image and directory enumeration occurs later.</details>
   <details><summary>What shows the parent collecting completion?</summary>A wait-family syscall.</details>
   <p><strong>Common misconception</strong> “Tracing just the parent reveals every child's syscall.”</p>
   </details>

**Scope** — Run built-ins as standalone commands. Support one foreground pipeline. Reject `&` until you add background jobs. Use the syntax from [the command parser](04d.md). Leave scripting, quoting and wildcard expansion out.

**Boundary check** — Run a producer larger than the pipe capacity into a consumer. Repeat with an early-exiting consumer. The shell should regain its prompt in both cases. Explain who held the last write end.

<!-- Generated source links · npm run knowledge:sync -->

[@man7-fork-2]: https://man7.org/linux/man-pages/man2/fork.2.html
[@man7-exec-3]: https://man7.org/linux/man-pages/man3/exec.3.html
[@csapp-shellex-c]: https://csapp.cs.cmu.edu/3e/ics3/code/ecf/shellex.c
[@man7-execve-2]: https://man7.org/linux/man-pages/man2/execve.2.html
[@man7-t-execve-c]: https://man7.org/tlpi/code/online/dist/procexec/t_execve.c.html
[@man7-setpgid-2]: https://man7.org/linux/man-pages/man2/setpgid.2.html
[@man7-tcsetpgrp-3]: https://man7.org/linux/man-pages/man3/tcsetpgrp.3.html
[@man7-pipe-ls-wc-c]: https://man7.org/tlpi/code/online/dist/pipes/pipe_ls_wc.c.html
[@pipe]: https://man7.org/linux/man-pages/man7/pipe.7.html
[@man7-close-2]: https://man7.org/linux/man-pages/man2/close.2.html
[@man7-waitpid-2]: https://man7.org/linux/man-pages/man2/waitpid.2.html
[@man7-strace-1]: https://man7.org/linux/man-pages/man1/strace.1.html
[@gabi-home]: https://gabi.xinuos.com/
[@man7-getdents-2]: https://man7.org/linux/man-pages/man2/getdents.2.html
