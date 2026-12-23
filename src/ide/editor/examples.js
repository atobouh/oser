const samples = {
  zig: {
    "Hello, Zig": `const std = @import("std");

pub fn main(init: std.process.Init) !void {
    const values = [_]u32{ 3, 5, 8, 13 };
    var total: u32 = 0;

    for (values) |value| {
        total += value;
    }

    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    try stdout.interface.print("Hello, Zig!\\nSum = {d}\\n", .{total});
}
`,
    "Integer overflow": `fn increment(n: u8) u8 {
    return n + 1;
}

pub fn main() void {
    _ = increment(255);
}
`,
    "Bounds check": `fn readAt(index: usize) u8 {
    const values = [_]u8{ 4, 8, 16 };
    return values[index];
}

pub fn main() void {
    _ = readAt(3);
}
`,
    "Error return": `fn checkPort(port: u16) !void {
    if (port == 0) return error.InvalidPort;
}

fn connect(port: u16) !void {
    try checkPort(port);
}

pub fn main() !void {
    try connect(0);
}
`,
    "Use after free": `const std = @import("std");

pub fn main(init: std.process.Init) !void {
    const bytes = try init.gpa.alloc(u8, 24);
    init.gpa.free(bytes);
    bytes[0] = 42;
}
`,
    "Stack overflow via pointer": `fn write(bytes: [*]u8, index: usize) void {
    bytes[index] = 42;
}

pub fn main() u8 {
    var bytes: [4]u8 = @splat(1);
    write(&bytes, 4);
    return bytes[0];
}
`,
    "Memory leak": `const std = @import("std");

pub fn main(init: std.process.Init) !void {
    _ = try init.gpa.alloc(u8, 24);
}
`,
    "Explicit panic": `fn launch() void {
    @panic("Engine unavailable");
}

pub fn main() void {
    launch();
}
`,
  },
  c: {
    "Hello, C": `#include <stdio.h>

int main(void) {
    const int values[] = {3, 5, 8, 13};
    int total = 0;
    for (size_t i = 0; i < sizeof values / sizeof values[0]; ++i) {
        total += values[i];
    }

    puts("Hello, C!");
    printf("Sum = %d\\n", total);
    return 0;
}
`,
    "Standard input": `#include <stdio.h>

int main(void) {
    // Enter two integers on one line or on separate lines.
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) {
        puts("Enter two integers in Standard input.");
        return 1;
    }
    printf("Sum = %lld\\n", (long long)a + b);
    return 0;
}
`,
    "Live input": `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char *line = NULL;
    size_t capacity = 0;

    puts("Send a line, or EOF to finish.");
    for (;;) {
        printf("> ");
        fflush(stdout);
        const ssize_t length = getline(&line, &capacity, stdin);
        if (length < 0) break;
        if (length && line[length - 1] == '\\n') line[length - 1] = '\\0';
        printf("Received: %s\\n", line);
    }
    free(line);
    puts("Goodbye!");
    return 0;
}
`,
    "Integer overflow": `#include <limits.h>

int increment(int value) {
    return value + 1;
}

int main(void) {
    return increment(INT_MAX);
}
`,
    "Use after free": `#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    if (!p) return 1;
    *p = 42;
    free(p);
    return *p;
}
`,
  },
  cpp: {
    "Hello, C++": `#include <iostream>
#include <vector>

int main() {
    std::vector<int> values{3, 5, 8, 13};
    int sum = 0;
    for (int value : values) {
        sum += value;
    }
    std::cout << "Hello, C++!\\n";
    std::cout << "Sum = " << sum << '\\n';
}
`,
    "Catch an exception": `#include <iostream>
#include <stdexcept>

int main() {
    try {
        throw std::runtime_error("Invalid port");
    } catch (const std::exception& error) {
        std::cout << "Caught: " << error.what() << '\\n';
    }
}
`,
    "Uncaught exception": `#include <stdexcept>

int main() {
    throw std::runtime_error("Invalid port");
}
`,
    "Heap out of bounds": `void fill(int* values, int count) {
    for (int i = 0; i <= count; ++i) {
        values[i] = i;
    }
}

int main() {
    int* data = new int[3];
    fill(data, 3);
    delete[] data;
}
`,
    "Division by zero": `int divide(int a, int b) {
    return a / b;
}

int main() {
    return divide(42, 0);
}
`,
  },
};
samples.zig["Shared counter"] = `const std = @import("std");

var total = std.atomic.Value(u32).init(0);

fn count() void {
    for (0..10000) |_| _ = total.fetchAdd(1, .monotonic);
}

pub fn main() !void {
    const a = try std.Thread.spawn(.{}, count, .{});
    const b = try std.Thread.spawn(.{}, count, .{});
    a.join();
    b.join();
    std.debug.print("Total = {d}\\n", .{total.load(.seq_cst)});
}
`;
samples.c["Shared counter"] = `#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

static atomic_int total;

static void *count(void *arg) {
    for (int i = 0; i < 10000; ++i) atomic_fetch_add(&total, 1);
    return arg;
}

int main(void) {
    pthread_t a, b;
    if (pthread_create(&a, NULL, count, NULL)) return 1;
    if (pthread_create(&b, NULL, count, NULL)) return 1;
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("Total = %d\\n", atomic_load(&total));
}
`;
samples.cpp["Shared counter"] = `#include <atomic>
#include <cstdio>
#include <thread>

static std::atomic<int> total{0};

static void count() {
    for (int i = 0; i < 10000; ++i) ++total;
}

int main() {
    std::thread a(count), b(count);
    a.join();
    b.join();
    std::printf("Total = %d\\n", total.load());
}
`;
samples.zig["Deadlock"] = `const std = @import("std");

var mutex: std.Io.Mutex = .init;

fn work(io: std.Io) void {
    mutex.lockUncancelable(io);
    mutex.unlock(io);
}

pub fn main(init: std.process.Init) !void {
    try mutex.lock(init.io);
    const worker = try std.Thread.spawn(.{}, work, .{init.io});
    worker.join();
    mutex.unlock(init.io); // Move this above join to fix the deadlock.
}
`;
samples.c["Deadlock"] = `#include <pthread.h>

static pthread_mutex_t mutex = PTHREAD_MUTEX_INITIALIZER;

static void *work(void *arg) {
    pthread_mutex_lock(&mutex);
    pthread_mutex_unlock(&mutex);
    return arg;
}

int main(void) {
    pthread_t worker;
    pthread_mutex_lock(&mutex);
    if (pthread_create(&worker, NULL, work, NULL)) return 1;
    pthread_join(worker, NULL);
    pthread_mutex_unlock(&mutex); // Move this above join to fix the deadlock.
}
`;
samples.cpp["Deadlock"] = `#include <mutex>
#include <thread>

std::mutex mutex;

void work() {
    std::lock_guard lock(mutex);
}

int main() {
    std::unique_lock lock(mutex);
    std::thread worker(work);
    worker.join();
    lock.unlock(); // Move this above join to fix the deadlock.
}
`;

// Keep one fault per program. An earlier sanitizer failure terminates the run.
// The Node test reads this same catalog, including the expected diagnostics.
const examples = { zig: {}, c: {}, cpp: {} };
const exampleGroups = [
  "Basics",
  "I/O",
  "Algorithms",
  "Data structures",
  "Threads",
  "Tasks",
  "Safety",
];
const safetySections = ["Errors", "Memory", "Arithmetic", "Concurrency"];
function add(lang, group, name, expected, source = samples[lang][name]) {
  if (!source || examples[lang][name])
    throw Error("Invalid example " + lang + "/" + name);
  source = source.trimEnd() + "\n";
  samples[lang][name] = source;
  // A bare pattern denotes a fatal diagnostic. Successful programs can
  // specify their output or a nonfatal diagnostic (such as a leak).
  const check =
    expected instanceof RegExp
      ? { diagnostic: expected, code: 1 }
      : { code: 0, ...expected };
  const section = safetySections.includes(group) ? group : "";
  examples[lang][name] = {
    group: section ? "Safety" : group,
    section,
    source,
    threads: group === "Concurrency",
    ...check,
  };
}

const cycle = /Deadlock detected: circular wait/;
const wrongOwner = /Mutex ownership error: .* is owned by Thread/;
const unlocked = /Mutex ownership error: .* is not locked/;
const abandoned = /Deadlock detected: Thread \d+ exited while holding/;
const uaf = /AddressSanitizer: heap-use-after-free/;
const overrun = /AddressSanitizer: heap-buffer-overflow/;
const stackOverrun = /AddressSanitizer: stack-buffer-overflow/;
// The playground has no race detector. Only the format of the total is predictable.
const race = { race: true, output: /^Racy total = \d+\n$/ };
const raceNote = `// Intentional data race. The playground has no data race detector.
// Both workers update the same counter without synchronization.
// Increments can be lost. Even a total of 2000 can hide the race.
// See "Shared counter" for a safe version using atomic increments.`;
const ok = { output: /^ok\n$/ };

add("zig", "Basics", "Hello, Zig", { output: /^Hello, Zig!\nSum = 29\n$/ });
add(
  "zig",
  "Memory",
  "Bounds check",
  /panic: index out of bounds: index 3, len 3/,
);
add(
  "zig",
  "Errors",
  "Error return",
  /error: InvalidPort\nError return trace[\s\S]*main\.checkPort[\s\S]*main\.connect/,
);
add("zig", "Memory", "Use after free", uaf);
add("zig", "Memory", "Stack overflow via pointer", stackOverrun);
add("zig", "Memory", "Memory leak", {
  diagnostic: /SafeAllocator.*leaked.*len: 24\b/,
});
add("zig", "Errors", "Explicit panic", /panic: Engine unavailable/);
add("c", "Basics", "Hello, C", { output: /^Hello, C!\nSum = 29\n$/ });
add("cpp", "Basics", "Hello, C++", { output: /^Hello, C\+\+!\nSum = 29\n$/ });

const argumentList = { output: /^\[0\] program\.wasm\n$/ };
add(
  "zig",
  "Basics",
  "Program arguments",
  argumentList,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !void {
    // Try --name "Ada Lovelace" 42 in the Arguments field.
    const args = try init.minimal.args.toSlice(init.arena.allocator());
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    for (args, 0..) |arg, i|
        try stdout.interface.print("[{d}] {s}\n", .{ i, arg });
}`,
);

add(
  "c",
  "Basics",
  "Program arguments",
  argumentList,
  String.raw`#include <stdio.h>

int main(int argc, char **argv) {
    // Try --name "Ada Lovelace" 42 in the Arguments field.
    for (int i = 0; i < argc; ++i)
        printf("[%d] %s\n", i, argv[i]);
}`,
);

add(
  "cpp",
  "Basics",
  "Program arguments",
  argumentList,
  String.raw`#include <iostream>

int main(int argc, char **argv) {
    // Try --name "Ada Lovelace" 42 in the Arguments field.
    for (int i = 0; i < argc; ++i)
        std::cout << '[' << i << "] " << argv[i] << '\n';
}`,
);

const caught = { output: /^Caught: Invalid port\n$/ };
add(
  "zig",
  "Basics",
  "Handle an error",
  caught,
  String.raw`const std = @import("std");

fn checkPort(port: u16) !void {
    if (port == 0) return error.InvalidPort;
}

pub fn main(init: std.process.Init) !void {
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    checkPort(0) catch {
        try stdout.interface.writeAll("Caught: Invalid port\n");
        return;
    };
    try stdout.interface.writeAll("Port accepted\n");
}`,
);

add(
  "c",
  "Basics",
  "Handle an error",
  caught,
  String.raw`#include <stdio.h>

static int check_port(unsigned short port) {
    return port == 0 ? -1 : 0;
}

int main(void) {
    if (check_port(0) != 0) {
        puts("Caught: Invalid port");
        return 0;
    }
    puts("Port accepted");
}`,
);
add("cpp", "Basics", "Catch an exception", caught);

const inputSum = { input: "20\n22\n", output: /^Sum = 42\n$/ };
const liveInput = {
  input: "hello\nworld\n",
  output:
    /^Send a line, or EOF to finish\.\n> Received: hello\n> Received: world\n> Goodbye!\n$/,
};
const fileMessage = { output: /^Hello from message.txt!\n$/ };
add("c", "I/O", "Standard input", inputSum);
add("c", "I/O", "Live input", liveInput);
add(
  "c",
  "I/O",
  "Read a file",
  fileMessage,
  `#include <stdio.h>

int main(void) {
    // Run once, edit message.txt in Files, then run again.
    FILE *file = fopen("message.txt", "a+");
    if (!file) return 1;

    if (fseek(file, 0, SEEK_END) == 0 && ftell(file) == 0)
        fputs("Hello from message.txt!\\n", file);

    rewind(file);
    int ch;
    while ((ch = fgetc(file)) != EOF)
        putchar(ch);
    fclose(file);
}
`,
);

add("c", "Memory", "Use after free", uaf);
add(
  "cpp",
  "Errors",
  "Uncaught exception",
  /Uncaught C\+\+ exception \(std::.*runtime_error\): Invalid port/,
);
add("cpp", "Memory", "Heap out of bounds", overrun);

add(
  "zig",
  "I/O",
  "Standard input",
  inputSum,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !u8 {
    // Enter two integers on one line or on separate lines.
    var buffer: [256]u8 = undefined;
    var stdin = std.Io.File.stdin().readerStreaming(init.io, &buffer);
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    var numbers: [2]i32 = undefined;
    var count: usize = 0;

    read: while (count < numbers.len) {
        var line = std.Io.Writer.Allocating.init(init.gpa);
        defer line.deinit();
        _ = try stdin.interface.streamDelimiterEnding(&line.writer, '\n');
        const eof = stdin.interface.bufferedLen() == 0;
        if (!eof) stdin.interface.toss(1); // Consume the newline.

        var words = std.mem.tokenizeAny(u8, line.written(), " \t\r");
        while (words.next()) |word| {
            numbers[count] = std.fmt.parseInt(i32, word, 10) catch break :read;
            count += 1;
            if (count == numbers.len) break;
        }
        if (eof) break;
    }
    if (count != 2) {
        try stdout.interface.writeAll("Enter two integers in Standard input.\n");
        return 1;
    }
    const sum = @as(i64, numbers[0]) + numbers[1];
    try stdout.interface.print("Sum = {d}\n", .{sum});
    return 0;
}`,
);

add(
  "cpp",
  "I/O",
  "Standard input",
  inputSum,
  String.raw`#include <iostream>

int main() {
    // Enter two integers on one line or on separate lines.
    int a, b;
    if (!(std::cin >> a >> b)) {
        std::cout << "Enter two integers in Standard input.\n";
        return 1;
    }
    std::cout << "Sum = " << static_cast<long long>(a) + b << '\n';
}`,
);

add(
  "zig",
  "I/O",
  "Live input",
  liveInput,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !void {
    var buffer: [256]u8 = undefined;
    var stdin = std.Io.File.stdin().readerStreaming(init.io, &buffer);
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    const in = &stdin.interface;
    const out = &stdout.interface;

    try out.writeAll("Send a line, or EOF to finish.\n");
    while (true) {
        try out.writeAll("> ");
        var line = std.Io.Writer.Allocating.init(init.gpa);
        defer line.deinit();
        const n = try in.streamDelimiterEnding(&line.writer, '\n');
        if (in.bufferedLen() != 0) {
            in.toss(1); // Consume the newline, including on an empty line.
        } else if (n == 0) break;
        try out.print("Received: {s}\n", .{line.written()});
    }
    try out.writeAll("Goodbye!\n");
}`,
);

add(
  "cpp",
  "I/O",
  "Live input",
  liveInput,
  String.raw`#include <iostream>
#include <string>

int main() {
    std::cout << "Send a line, or EOF to finish.\n";
    std::string line;
    for (;;) {
        std::cout << "> " << std::flush;
        if (!std::getline(std::cin, line)) break;
        std::cout << "Received: " << line << '\n';
    }
    std::cout << "Goodbye!\n";
}`,
);

add(
  "cpp",
  "I/O",
  "Read a file",
  fileMessage,
  String.raw`#include <fstream>
#include <iostream>

int main() {
    // Run once, edit message.txt in Files, then run again.
    std::fstream file("message.txt", std::ios::in | std::ios::out | std::ios::app);
    if (!file) return 1;
    file.seekg(0, std::ios::end);
    if (file.tellg() == 0) file << "Hello from message.txt!\n";
    file.seekg(0);
    std::cout << file.rdbuf();
}`,
);

add(
  "zig",
  "I/O",
  "Read a file",
  fileMessage,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !void {
    // Run once, edit message.txt in Files, then run again.
    const dir = std.Io.Dir.cwd();
    const path = "message.txt";
    const file = try dir.createFile(init.io, path, .{ .truncate = false });
    file.close(init.io);

    const data = try dir.readFileAlloc(init.io, path, init.gpa, .unlimited);
    defer init.gpa.free(data);
    const greeting = "Hello from message.txt!\n";
    if (data.len == 0)
        try dir.writeFile(init.io, .{ .sub_path = path, .data = greeting });

    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    try stdout.interface.writeAll(if (data.len == 0) greeting else data);
}`,
);

// Small working programs. Keep the stream order visible in all three languages.
const buffered = {
  output: /^stderr: before flush\nstdout: buffered\nstderr: after flush\n$/,
};
add(
  "zig",
  "I/O",
  "Buffered streams",
  buffered,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !void {
    var buffer: [64]u8 = undefined;
    var stdout = std.Io.File.stdout().writer(init.io, &buffer);
    const out = &stdout.interface;

    try out.writeAll("stdout: buffered\n");
    std.debug.print("stderr: before flush\n", .{});
    try out.flush(); // Move this up one line to change the order.
    std.debug.print("stderr: after flush\n", .{});
}`,
);

add(
  "c",
  "I/O",
  "Buffered streams",
  buffered,
  String.raw`#include <stdio.h>

int main(void) {
    static char buffer[256];
    if (setvbuf(stdout, buffer, _IOFBF, sizeof buffer)) return 1;

    puts("stdout: buffered");
    fputs("stderr: before flush\n", stderr);
    fflush(stdout); // Move this up one line to change the order.
    fputs("stderr: after flush\n", stderr);
}`,
);

add(
  "cpp",
  "I/O",
  "Buffered streams",
  buffered,
  String.raw`#include <iostream>
#include <sstream>

int main() {
    // Build the message in memory before sending it to stdout.
    std::ostringstream buffer;
    buffer << "stdout: buffered\n";
    std::cerr << "stderr: before flush\n";
    std::cout << buffer.str() << std::flush;
    std::cerr << "stderr: after flush\n";
}`,
);

const countWords = {
  input: "one  two\tthree\n",
  output: /^Enter a line: Words = 3\n$/,
};
add(
  "zig",
  "I/O",
  "Word count",
  countWords,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !void {
    var buffer: [256]u8 = undefined;
    var stdin = std.Io.File.stdin().readerStreaming(init.io, &buffer);
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    try stdout.interface.writeAll("Enter a line: ");

    // The line may be longer than the reader's buffer.
    var line = std.Io.Writer.Allocating.init(init.gpa);
    defer line.deinit();
    _ = try stdin.interface.streamDelimiterEnding(&line.writer, '\n');
    var words = std.mem.tokenizeAny(u8, line.written(), " \t\r");
    var count: usize = 0;
    while (words.next() != null) count += 1;
    try stdout.interface.print("Words = {d}\n", .{count});
}`,
);

add(
  "c",
  "I/O",
  "Word count",
  countWords,
  String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *line = NULL;
    size_t size = 0;
    printf("Enter a line: ");
    fflush(stdout);
    if (getline(&line, &size, stdin) >= 0) {
        const char *spaces = " \t\r\n";
        size_t count = 0;
        for (char *word = strtok(line, spaces); word; word = strtok(NULL, spaces))
            ++count;
        printf("Words = %zu\n", count);
    }
    free(line);
}`,
);

add(
  "cpp",
  "I/O",
  "Word count",
  countWords,
  String.raw`#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::cout << "Enter a line: ";
    std::string line, word;
    if (!std::getline(std::cin, line)) return 0;

    std::istringstream words(line);
    int count = 0;
    while (words >> word) ++count;
    std::cout << "Words = " << count << '\n';
}`,
);

const squareSum = { output: /^3 squared \+ 4 squared = 25\n$/ };
add(
  "zig",
  "Tasks",
  "Io.async",
  squareSum,
  String.raw`const std = @import("std");

fn square(n: u32) u32 {
    return n * n;
}

pub fn main(init: std.process.Init) !void {
    const io = init.io;
    var first = io.async(square, .{3}); // May run inline.
    const second = square(4);
    var stdout = std.Io.File.stdout().writer(io, &.{});
    const total = first.await(io) + second;
    try stdout.interface.print("3 squared + 4 squared = {d}\n", .{total});
}`,
);

add(
  "c",
  "Tasks",
  "Thread result",
  { ...squareSum, threads: true },
  String.raw`#include <stdio.h>
#include <threads.h>

static int square(void *arg) {
    const int n = *(const int *)arg;
    return n * n;
}

int main(void) {
    int a = 3, b = 4;
    thrd_t worker;
    if (thrd_create(&worker, square, &a) != thrd_success) return 1;
    const int second = square(&b);
    int first;
    if (thrd_join(worker, &first) != thrd_success) return 1;
    printf("3 squared + 4 squared = %d\n", first + second);
}`,
);

add(
  "cpp",
  "Tasks",
  "std::async",
  { ...squareSum, threads: true },
  String.raw`#include <future>
#include <iostream>

int main() {
    auto square = [](int n) { return n * n; };
    auto first = std::async(std::launch::async, square, 3);
    int second = square(4);
    std::cout << "3 squared + 4 squared = " << first.get() + second << '\n';
}`,
);

const parallelSum = { threads: true, output: /^Sum = 21\n$/ };
add(
  "zig",
  "Tasks",
  "Io.concurrent",
  parallelSum,
  String.raw`const std = @import("std");

fn sum(numbers: []const u32) u32 {
    var total: u32 = 0;
    for (numbers) |n| total += n;
    return total;
}

pub fn main(init: std.process.Init) !void {
    const values = [_]u32{ 1, 2, 3, 4, 5, 6 };
    var left = try init.io.concurrent(sum, .{values[0..3]});
    const right = sum(values[3..]);
    const total = left.await(init.io) + right;

    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    try stdout.interface.print("Sum = {d}\n", .{total});
}`,
);

add(
  "c",
  "Tasks",
  "Parallel sum",
  parallelSum,
  String.raw`#include <stdio.h>
#include <threads.h>

static int sum_three(void *arg) {
    const int *values = arg;
    return values[0] + values[1] + values[2];
}

int main(void) {
    int values[] = {1, 2, 3, 4, 5, 6};
    thrd_t worker;
    if (thrd_create(&worker, sum_three, values) != thrd_success) return 1;
    const int right = sum_three(values + 3);
    int left;
    if (thrd_join(worker, &left) != thrd_success) return 1;
    printf("Sum = %d\n", left + right);
}`,
);

add(
  "cpp",
  "Tasks",
  "Parallel sum",
  parallelSum,
  String.raw`#include <iostream>
#include <numeric>
#include <thread>

int main() {
    const int values[] = {1, 2, 3, 4, 5, 6};
    int left = 0;
    std::thread worker([&] {
        left = std::accumulate(values, values + 3, 0);
    });
    const int right = std::accumulate(values + 3, values + 6, 0);
    worker.join();
    std::cout << "Sum = " << left + right << '\n';
}`,
);

const canceledTask = { threads: true, output: /^Canceled\n$/ };
add(
  "zig",
  "Tasks",
  "Cancel a task",
  canceledTask,
  String.raw`const std = @import("std");

fn work(io: std.Io) !void {
    // Canceling the sleep returns error.Canceled and runs any defers.
    try std.Io.sleep(io, .fromSeconds(60), .awake);
}

pub fn main(init: std.process.Init) !void {
    const io = init.io;
    var task = try io.concurrent(work, .{io});
    try std.Io.sleep(io, .fromMilliseconds(20), .awake);
    task.cancel(io) catch |err| {
        if (err != error.Canceled) return err;
        std.debug.print("Canceled\n", .{});
        return;
    };
    return error.ExpectedCanceled;
}`,
);

add(
  "c",
  "Tasks",
  "Cancel a task",
  canceledTask,
  String.raw`#include <pthread.h>
#include <stdio.h>
#include <unistd.h>

static void *work(void *unused) {
    (void)unused;
    // A pending cancellation takes effect at a cancellation point.
    for (;;) sleep(1);
}

int main(void) {
    pthread_t child;
    if (pthread_create(&child, NULL, work, NULL)) return 1;
    if (pthread_cancel(child)) return 2;
    void *result;
    if (pthread_join(child, &result) || result != PTHREAD_CANCELED) return 3;
    puts("Canceled");
}`,
);

add(
  "cpp",
  "Tasks",
  "Cancel a task",
  canceledTask,
  String.raw`#include <cstdio>
#include <thread>

int main() {
    // C++20 and later. The worker can finish its own cleanup.
    std::jthread child([](std::stop_token stop) {
        while (!stop.stop_requested()) std::this_thread::yield();
    });
    child.request_stop();
    child.join();
    std::puts("Canceled");
}`,
);

const taskMessage = { threads: true, output: /^Hello!\n$/ };
add(
  "zig",
  "Tasks",
  "Io.Queue",
  taskMessage,
  String.raw`const std = @import("std");
const Queue = std.Io.Queue(u8);
const greeting = "Hello!";

fn send(io: std.Io, queue: *Queue) !void {
    defer queue.close(io);
    try queue.putAll(io, greeting);
}

pub fn main(init: std.process.Init) !void {
    const io = init.io;
    var slot: [1]u8 = undefined; // Only one byte fits at a time.
    var queue = Queue.init(&slot);
    var sender = try io.concurrent(send, .{ io, &queue });

    var message: [greeting.len]u8 = undefined;
    const n = try queue.get(io, &message, message.len);
    try sender.await(io);
    var stdout = std.Io.File.stdout().writer(io, &.{});
    try stdout.interface.print("{s}\n", .{message[0..n]});
}`,
);

add(
  "c",
  "Tasks",
  "Thread message",
  taskMessage,
  String.raw`#include <pthread.h>
#include <stdio.h>

static void *send_message(void *unused) {
    (void)unused;
    // The string must outlive the sender.
    static char greeting[] = "Hello!";
    return greeting;
}

int main(void) {
    pthread_t sender;
    if (pthread_create(&sender, NULL, send_message, NULL)) return 1;
    void *message;
    if (pthread_join(sender, &message)) return 1;
    puts(message);
}`,
);

add(
  "cpp",
  "Tasks",
  "std::promise",
  taskMessage,
  String.raw`#include <future>
#include <iostream>
#include <string>
#include <thread>

int main() {
    std::promise<std::string> sender;
    auto message = sender.get_future();
    std::thread worker([&sender] { sender.set_value("Hello!"); });
    std::cout << message.get() << '\n';
    worker.join();
}`,
);

const once = { output: /^Starting up\nReady\n$/ };
add(
  "zig",
  "Tasks",
  "Print once",
  once,
  String.raw`const std = @import("std");

var announced = std.atomic.Value(bool).init(false);

fn announce(out: *std.Io.Writer) !void {
    // Only the first caller sees the old value false.
    if (!announced.swap(true, .monotonic))
        try out.writeAll("Starting up\n");
}

pub fn main(init: std.process.Init) !void {
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    const out = &stdout.interface;
    try announce(out);
    try announce(out);
    try out.writeAll("Ready\n");
}`,
);

add(
  "c",
  "Tasks",
  "call_once",
  once,
  String.raw`#include <stdio.h>
#include <threads.h>

static once_flag flag = ONCE_FLAG_INIT;

static void start(void) {
    puts("Starting up");
}

int main(void) {
    call_once(&flag, start);
    call_once(&flag, start); // Already initialized.
    puts("Ready");
}`,
);

add(
  "cpp",
  "Tasks",
  "std::call_once",
  once,
  String.raw`#include <iostream>
#include <mutex>

int main() {
    std::once_flag flag;
    auto start = [] { std::cout << "Starting up\n"; };
    std::call_once(flag, start);
    std::call_once(flag, start); // Already initialized.
    std::cout << "Ready\n";
}`,
);

const commonDivisor = { output: /^GCD = 6\n$/ };
add(
  "zig",
  "Algorithms",
  "Euclid's GCD",
  commonDivisor,
  String.raw`const std = @import("std");

fn gcd(a: u32, b: u32) u32 {
    if (b == 0) return a;
    return gcd(b, a % b);
}

pub fn main(init: std.process.Init) !void {
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    try stdout.interface.print("GCD = {d}\n", .{gcd(48, 18)});
}`,
);

add(
  "c",
  "Algorithms",
  "Euclid's GCD",
  commonDivisor,
  String.raw`#include <stdio.h>

static unsigned gcd(unsigned a, unsigned b) {
    while (b != 0) {
        unsigned remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main(void) {
    printf("GCD = %u\n", gcd(48, 18));
}`,
);

add(
  "cpp",
  "Algorithms",
  "std::gcd",
  commonDivisor,
  String.raw`#include <iostream>
#include <numeric>

int main() {
    std::cout << "GCD = " << std::gcd(48, 18) << '\n';
}`,
);

const searchResult = { output: /^Found 13\n$/ };
add(
  "zig",
  "Algorithms",
  "Binary search",
  searchResult,
  String.raw`const std = @import("std");

fn compare(key: u32, value: u32) std.math.Order {
    return std.math.order(key, value);
}

pub fn main(init: std.process.Init) !void {
    const sorted = [_]u32{ 2, 3, 5, 8, 13, 21 };
    const key: u32 = 13;
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    if (std.sort.binarySearch(u32, &sorted, key, compare)) |i| {
        try stdout.interface.print("Found {d}\n", .{sorted[i]});
    } else {
        try stdout.interface.writeAll("Not found\n");
    }
}`,
);

add(
  "c",
  "Algorithms",
  "Binary search",
  searchResult,
  String.raw`#include <stdio.h>
#include <stdlib.h>

static int compare(const void *a, const void *b) {
    const int x = *(const int *)a;
    const int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    const int sorted[] = {2, 3, 5, 8, 13, 21};
    const int key = 13;
    const size_t count = sizeof sorted / sizeof sorted[0];
    const int *hit = bsearch(&key, sorted, count, sizeof key, compare);
    if (hit) printf("Found %d\n", *hit);
    else puts("Not found");
}`,
);

add(
  "cpp",
  "Algorithms",
  "Binary search",
  searchResult,
  String.raw`#include <algorithm>
#include <array>
#include <iostream>

int main() {
    const std::array sorted{2, 3, 5, 8, 13, 21};
    int key = 13;
    if (std::ranges::binary_search(sorted, key))
        std::cout << "Found " << key << '\n';
    else
        std::cout << "Not found\n";
}`,
);

add(
  "cpp",
  "Algorithms",
  "Rainfall chart",
  {
    output:
      /Wettest month: May \(50 mm\)\nAnnual total: 300 mm\nStored value: 44 mm\n$/,
  },
  String.raw`// Use Find to highlight the five numbered headings in the code overview.
// There is one deliberate narrowing conversion in part 4.
#include <array>
#include <iostream>

namespace {

// Section 1. Monthly rainfall in millimetres
struct Month {
    const char* name;
    unsigned rain;
};

constexpr std::array<Month, 12> year{{
    {"Jan", 15}, {"Feb", 20}, {"Mar", 25},
    {"Apr", 35}, {"May", 50}, {"Jun", 30},
    {"Jul", 10}, {"Aug",  5}, {"Sep", 15},
    {"Oct", 40}, {"Nov", 30}, {"Dec", 25}
}};

// Section 2. Draw one bar per month
void printBar(unsigned rain) {
    constexpr unsigned scale = 5;
    for (unsigned i = 0; i < rain / scale; ++i) {
        std::cout << '#';
    }
    std::cout << '\n';
}

void printChart() {
    std::cout << "Monthly rainfall (each # is 5 mm)\n";
    for (const Month& month : year) {
        std::cout << month.name << "  " << month.rain << " mm\t";
        printBar(month.rain);
    }
}

// Section 3. Total and wettest month
unsigned totalRain() {
    unsigned total = 0;
    for (const Month& month : year) {
        total += month.rain;
    }
    return total;
}

const Month& wettestMonth() {
    const Month* best = &year.front();
    for (const Month& month : year) {
        if (month.rain > best->rain) {
            best = &month;
        }
    }
    return *best;
}

// Section 4. A byte is too small for the annual total
void saveTotal(unsigned total) {
    // Change unsigned char to unsigned and run again.
    unsigned char stored = total;
    std::cout << "Stored value: " << static_cast<unsigned>(stored) << " mm\n";
}

} // namespace

// Section 5. Print the report
int main() {
    printChart();

    const unsigned total = totalRain();
    const Month& peak = wettestMonth();
    std::cout << "\nWettest month: " << peak.name << " (" << peak.rain << " mm)\n";
    std::cout << "Annual total: " << total << " mm\n";
    saveTotal(total);
}`,
);

const colors = { output: /^red\ngreen\nblue\n$/ };
add(
  "c",
  "Data structures",
  "Linked list",
  colors,
  String.raw`#include <stdio.h>

struct Node {
    const char *color;
    const struct Node *next;
};

int main(void) {
    const struct Node blue = {"blue", NULL};
    const struct Node green = {"green", &blue};
    const struct Node red = {"red", &green};

    for (const struct Node *p = &red; p; p = p->next)
        puts(p->color);
}`,
);

add(
  "zig",
  "Data structures",
  "Linked list",
  colors,
  String.raw`const std = @import("std");

const Node = struct {
    color: []const u8,
    next: ?*const Node = null,
};

pub fn main(init: std.process.Init) !void {
    const blue: Node = .{ .color = "blue" };
    const green: Node = .{ .color = "green", .next = &blue };
    const red: Node = .{ .color = "red", .next = &green };

    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    var current: ?*const Node = &red;
    while (current) |node| : (current = node.next) {
        try stdout.interface.print("{s}\n", .{node.color});
    }
}`,
);

add(
  "cpp",
  "Data structures",
  "Linked list",
  colors,
  String.raw`#include <forward_list>
#include <iostream>
#include <string>

int main() {
    const std::forward_list<std::string> colors = {"red", "green", "blue"};
    for (const auto& color : colors)
        std::cout << color << '\n';
}`,
);

add(
  "zig",
  "Data structures",
  "FIFO queue",
  colors,
  String.raw`const std = @import("std");

pub fn main(init: std.process.Init) !void {
    var slots: [3][]const u8 = undefined;
    var colors = std.Deque([]const u8).initBuffer(&slots);
    try colors.pushBackBounded("red");
    try colors.pushBackBounded("green");
    try colors.pushBackBounded("blue");

    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    while (colors.popFront()) |color| {
        try stdout.interface.print("{s}\n", .{color});
    }
}`,
);

add(
  "c",
  "Data structures",
  "FIFO queue",
  colors,
  String.raw`#include <stdio.h>

int main(void) {
    // A fixed queue for three entries, each used once.
    const char *colors[3];
    size_t front = 0, back = 0;
    colors[back++] = "red";
    colors[back++] = "green";
    colors[back++] = "blue";

    while (front < back)
        puts(colors[front++]);
}`,
);

add(
  "cpp",
  "Data structures",
  "FIFO queue",
  colors,
  String.raw`#include <iostream>
#include <queue>
#include <string>

int main() {
    std::queue<std::string> colors;
    colors.push("red");
    colors.push("green");
    colors.push("blue");

    while (!colors.empty()) {
        std::cout << colors.front() << '\n';
        colors.pop();
    }
}`,
);

// Try the toolbar interrupt before the timer expires. The handler shares
// a flag with main, so these examples use atomic loads and stores.
const interruptExample = {
  output: /^Press Interrupt.*\nCaught signal (2|14)\n$/,
};
add(
  "c",
  "I/O",
  "Catch a signal",
  interruptExample,
  String.raw`#include <signal.h>
#include <stdatomic.h>
#include <stdio.h>
#include <unistd.h>

static atomic_int caught;

static void receive(int sig) {
    atomic_store(&caught, sig);
}

int main(void) {
    signal(SIGINT, receive);
    signal(SIGALRM, receive);
    puts("Press Interrupt or wait for the alarm.");
    fflush(stdout);

#ifdef _REENTRANT
    alarm(5);
    while (!atomic_load(&caught)) usleep(10000);
#else
    raise(SIGINT);
#endif
    printf("Caught signal %d\n", atomic_load(&caught));
    return 0;
}
`,
);
add(
  "cpp",
  "I/O",
  "Catch a signal",
  interruptExample,
  String.raw`#include <atomic>
#include <chrono>
#include <csignal>
#include <iostream>
#include <thread>
#include <unistd.h>

static std::atomic<int> caught{0};

static void receive(int sig) {
    caught.store(sig);
}

int main() {
    std::signal(SIGINT, receive);
    std::signal(SIGALRM, receive);
    std::cout << "Press Interrupt or wait for the alarm." << std::endl;

#ifdef _REENTRANT
    alarm(5);
    while (!caught.load())
        std::this_thread::sleep_for(std::chrono::milliseconds(10));
#else
    std::raise(SIGINT);
#endif
    std::cout << "Caught signal " << caught.load() << '\n';
}
`,
);
add(
  "zig",
  "I/O",
  "Catch a signal",
  interruptExample,
  String.raw`const std = @import("std");
const posix = std.posix;

var caught = std.atomic.Value(i32).init(0);

fn receive(sig: posix.SIG) callconv(.c) void {
    caught.store(@intFromEnum(sig), .seq_cst);
}

pub fn main(init: std.process.Init) !void {
    const action = posix.Sigaction{ .handler = .{ .handler = receive } };
    posix.sigaction(.INT, &action, null);
    posix.sigaction(.ALRM, &action, null);
    std.debug.print("Press Interrupt or wait for the alarm.\n", .{});

    if (@import("builtin").single_threaded) {
        try posix.raise(.INT);
    } else {
        _ = posix.alarm(5);
        while (caught.load(.seq_cst) == 0)
            try std.Io.sleep(init.io, .fromMilliseconds(10), .awake);
    }
    std.debug.print("Caught signal {d}\n", .{caught.load(.seq_cst)});
}
`,
);

const cpuWorkers = {
  threads: true,
  workers: 8,
  output: /^CPUs = 8\nThreads = 8\nSum = 36\n$/,
};
add(
  "zig",
  "Threads",
  "CPU count",
  cpuWorkers,
  String.raw`const std = @import("std");

fn work(result: *usize, index: usize) void {
    result.* = index + 1; // Each worker owns a different slot.
}

pub fn main(init: std.process.Init) !void {
    const n = try std.Thread.getCpuCount();
    const workers = try init.gpa.alloc(std.Thread, n);
    defer init.gpa.free(workers);
    const results = try init.gpa.alloc(usize, n);
    defer init.gpa.free(results);

    var started: usize = 0;
    {
        // Join even if a later spawn fails.
        defer for (workers[0..started]) |t| t.join();
        for (workers, 0..) |*t, i| {
            t.* = try std.Thread.spawn(.{}, work, .{ &results[i], i });
            started += 1;
        }
    }

    var sum: usize = 0;
    for (results) |value| sum += value;
    var stdout = std.Io.File.stdout().writer(init.io, &.{});
    try stdout.interface.print("CPUs = {d}\nThreads = {d}\nSum = {d}\n", .{ n, started, sum });
}`,
);

add(
  "c",
  "Threads",
  "CPU count",
  cpuWorkers,
  String.raw`#include <stdio.h>
#include <stdlib.h>
#include <threads.h>
#include <unistd.h>

struct Job {
    thrd_t thread;
    int index;
};

static int work(void *arg) {
    const struct Job *job = arg;
    return job->index + 1;
}

int main(void) {
    const long n = sysconf(_SC_NPROCESSORS_ONLN);
    if (n < 1) return 1;
    struct Job *jobs = calloc((size_t)n, sizeof *jobs);
    if (!jobs) return 1;

    int started = 0;
    for (; started < n; ++started) {
        jobs[started].index = started;
        if (thrd_create(&jobs[started].thread, work, &jobs[started]) != thrd_success) break;
    }

    int sum = 0;
    for (int i = 0; i < started; ++i) {
        int value;
        if (thrd_join(jobs[i].thread, &value) != thrd_success) return 1;
        sum += value;
    }
    printf("CPUs = %ld\nThreads = %d\nSum = %d\n", n, started, sum);
    free(jobs);
    return started != n;
}`,
);

add(
  "c",
  "Threads",
  "CPU count (pthreads)",
  cpuWorkers,
  String.raw`#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/sysinfo.h>

struct Job {
    pthread_t thread;
    int value;
};

static void *work(void *arg) {
    struct Job *job = arg;
    job->value += 1;
    return NULL;
}

int main(void) {
    const int n = get_nprocs();
    if (n < 1) return 1;
    struct Job *jobs = calloc((size_t)n, sizeof *jobs);
    if (!jobs) return 1;

    int started = 0;
    for (; started < n; ++started) {
        jobs[started].value = started;
        if (pthread_create(&jobs[started].thread, NULL, work, &jobs[started])) break;
    }

    int sum = 0;
    for (int i = 0; i < started; ++i) {
        if (pthread_join(jobs[i].thread, NULL)) return 1;
        sum += jobs[i].value;
    }
    printf("CPUs = %d\nThreads = %d\nSum = %d\n", n, started, sum);
    free(jobs);
    return started != n;
}`,
);

add(
  "cpp",
  "Threads",
  "CPU count",
  cpuWorkers,
  String.raw`#include <iostream>
#include <numeric>
#include <system_error>
#include <thread>
#include <vector>

int main() {
    const unsigned n = std::thread::hardware_concurrency();
    std::vector<unsigned> results(n);
    std::vector<std::thread> workers;
    workers.reserve(n);

    try {
        for (unsigned i = 0; i < n; ++i) {
            // Copy i into each thread. Write only to that thread's slot.
            workers.emplace_back([&results, i] { results[i] = i + 1; });
        }
    } catch (const std::system_error& error) {
        std::cerr << error.what() << '\n';
    }
    for (auto& worker : workers) worker.join();

    const unsigned sum = std::accumulate(results.begin(), results.end(), 0u);
    std::cout << "CPUs = " << n << "\nThreads = " << workers.size()
              << "\nSum = " << sum << '\n';
    return workers.size() != n;
}`,
);

add(
  "cpp",
  "Threads",
  "CPU count (jthread)",
  cpuWorkers,
  String.raw`// C++20 and later
#include <iostream>
#include <numeric>
#include <thread>
#include <vector>

int main() {
    const unsigned n = std::thread::hardware_concurrency();
    std::vector<unsigned> results(n);
    {
        std::vector<std::jthread> workers;
        for (unsigned i = 0; i < n; ++i)
            workers.emplace_back([&results, i] { results[i] = i + 1; });
        std::cout << "CPUs = " << n << "\nThreads = " << workers.size() << '\n';
    } // The jthread destructors join all workers here.

    std::cout << "Sum = " << std::accumulate(results.begin(), results.end(), 0u) << '\n';
}`,
);

const threadCase = (lang, name, expected, source) =>
  add(lang, "Concurrency", name, expected, source);
for (const lang of ["zig", "c", "cpp"]) {
  add(lang, "Threads", "Shared counter", {
    threads: true,
    output: /^Total = 20000\n$/,
  });
  threadCase(lang, "Deadlock", cycle);
}

threadCase(
  "cpp",
  "Lock twice",
  cycle,
  `#include <mutex>

int main() {
    std::mutex m;
    m.lock();
    m.lock(); // Only a recursive mutex allows this.
}`,
);

threadCase(
  "cpp",
  "Double unlock",
  unlocked,
  `#include <mutex>

int main() {
    std::mutex m;
    m.lock();
    m.unlock();
    m.unlock();
}`,
);

threadCase(
  "cpp",
  "Unlock from another thread",
  wrongOwner,
  `#include <mutex>
#include <thread>

int main() {
    std::mutex m;
    m.lock();
    std::thread worker([&] { m.unlock(); });
    worker.join();
}`,
);

threadCase(
  "cpp",
  "Two locks in reverse order",
  cycle,
  `#include <atomic>
#include <mutex>
#include <thread>

std::atomic<bool> ready{false};
std::mutex a, b;

void work() {
    b.lock();
    ready = true;
    a.lock();
}

int main() {
    a.lock();
    std::thread t(work);
    while (!ready.load()) {}
    b.lock();
    t.join();
}`,
);

threadCase(
  "cpp",
  "Circular joins",
  cycle,
  `#include <atomic>
#include <thread>

std::thread a, b;
std::atomic<bool> go{false};
void left() {
    while (!go.load()) {}
    b.join();
}

void right() {
    while (!go.load()) {}
    a.join();
}

int main() {
    a = std::thread(left);
    b = std::thread(right);
    go = true; // Publish both handles before joining.
    while (go.load()) {}
}`,
);

threadCase(
  "cpp",
  "Owner exits holding a lock",
  abandoned,
  `#include <mutex>
#include <thread>

int main() {
    std::mutex m;
    std::thread worker([&] { m.lock(); });
    worker.join();
    m.lock(); // No live thread can unlock it.
}`,
);

threadCase(
  "cpp",
  "Worker frees shared memory",
  uaf,
  `#include <thread>

int main() {
    int *p = new int(42);
    std::thread worker([p] { delete p; });
    worker.join();
    *p = 0;
}`,
);

threadCase(
  "cpp",
  "Worker writes past the heap",
  overrun,
  `#include <thread>

int main() {
    int *a = new int[4];
    std::thread worker([a] { a[4] = 9; });
    worker.join();
    delete[] a;
}`,
);

threadCase(
  "cpp",
  "Worker integer overflow",
  /UndefinedBehaviorSanitizer: signed integer overflow/,
  `#include <thread>
#include <climits>

int main() {
    std::thread worker([] {
        volatile int n = INT_MAX;
        n = n + 1;
    });
    worker.join();
}`,
);

threadCase(
  "cpp",
  "Worker exception",
  /Uncaught C\+\+ exception .*worker failed/,
  `#include <thread>
#include <stdexcept>

int main() {
    std::thread worker([] {
        throw std::runtime_error("worker failed");
    });
    worker.join();
}`,
);

threadCase(
  "cpp",
  "Data race",
  race,
  `${raceNote}

#include <thread>
#include <cstdio>

// Volatile does not make an increment atomic.
static volatile int count = 0;

static void work() {
    for (int i = 0; i < 1000; ++i) count = count + 1;
}

int main() {
    std::thread a(work), b(work);
    a.join();
    b.join();
    std::printf("Racy total = %d\\n", count);
}`,
);

threadCase(
  "cpp",
  "Recursive lock and condition (valid)",
  ok,
  `#include <thread>
#include <mutex>
#include <condition_variable>
#include <cstdio>

int main() {
    std::mutex m;
    std::condition_variable cv;
    bool ready = false;
    std::unique_lock lock(m);
    std::thread t([&] {
        std::lock_guard guard(m);
        ready = true;
        cv.notify_one();
    });
    cv.wait(lock, [&] { return ready; });
    lock.unlock();
    t.join();
    std::recursive_mutex r;
    r.lock();
    r.lock();
    r.unlock();
    r.unlock();
    puts("ok");
}`,
);

threadCase(
  "zig",
  "Lock twice",
  cycle,
  `const std = @import("std");

pub fn main() void {
    var m: std.Io.Mutex = .init;
    std.Io.Threaded.mutexLockUncancelable(&m);
    std.Io.Threaded.mutexLockUncancelable(&m);
}`,
);

threadCase(
  "zig",
  "Double unlock",
  unlocked,
  `const std = @import("std");

pub fn main() void {
    var m: std.Io.Mutex = .init;
    if (!m.tryLock()) return;
    std.Io.Threaded.mutexUnlock(&m);
    std.Io.Threaded.mutexUnlock(&m);
}`,
);

threadCase(
  "zig",
  "Unlock from another thread",
  wrongOwner,
  `const std = @import("std");
var m: std.Io.Mutex = .init;
fn work(io: std.Io) void {
    m.unlock(io);
}
pub fn main(init: std.process.Init) !void {
    try m.lock(init.io);
    const t = try std.Thread.spawn(.{}, work, .{init.io});
    t.join();
}`,
);

threadCase(
  "zig",
  "Atomic mutex ownership",
  wrongOwner,
  `const std = @import("std");
var mutex: std.atomic.Mutex = .unlocked;
fn wrong() void { mutex.unlock(); }
pub fn main() !void {
    if (!mutex.tryLock()) return error.Lock;
    const t = try std.Thread.spawn(.{}, wrong, .{});
    t.join();
}`,
);

threadCase(
  "zig",
  "Two locks in reverse order",
  cycle,
  `const std = @import("std");
var a: std.Io.Mutex = .init;
var b: std.Io.Mutex = .init;
var ready = std.atomic.Value(bool).init(false);
fn work() void {
    std.Io.Threaded.mutexLockUncancelable(&b);
    ready.store(true, .seq_cst);
    std.Io.Threaded.mutexLockUncancelable(&a);
}
pub fn main() !void {
    if (!a.tryLock()) return error.Lock;
    const t = try std.Thread.spawn(.{},work,.{});
    while (!ready.load(.seq_cst)) std.atomic.spinLoopHint();
    std.Io.Threaded.mutexLockUncancelable(&b);
    t.join();
}`,
);

threadCase(
  "zig",
  "Circular joins",
  cycle,
  `const std = @import("std");
var a: std.Thread = undefined;
var b: std.Thread = undefined;
var go = std.atomic.Value(bool).init(false);
fn left() void {
    while (!go.load(.seq_cst)) std.atomic.spinLoopHint();
    b.join();
}
fn right() void {
    while (!go.load(.seq_cst)) std.atomic.spinLoopHint();
    a.join();
}
pub fn main() !void {
    a = try std.Thread.spawn(.{}, left, .{});
    b = try std.Thread.spawn(.{}, right, .{});
    go.store(true, .seq_cst); // Both handles are ready.
    while (go.load(.seq_cst)) std.atomic.spinLoopHint();
}`,
);

threadCase(
  "zig",
  "Owner exits holding a lock",
  abandoned,
  `const std = @import("std");
var m: std.Io.Mutex = .init;

fn work() void {
    std.Io.Threaded.mutexLockUncancelable(&m);
}

pub fn main() !void {
    const t = try std.Thread.spawn(.{}, work, .{});
    t.join();
    std.Io.Threaded.mutexLockUncancelable(&m);
}`,
);

threadCase(
  "zig",
  "Worker frees shared memory",
  uaf,
  `const std = @import("std");
const allocator = std.heap.wasm_allocator;

fn release(bytes: []u8) void {
    allocator.free(bytes);
}

pub fn main() !void {
    const bytes = try allocator.alloc(u8, 8);
    const worker = try std.Thread.spawn(.{}, release, .{bytes});
    worker.join();
    bytes[0] = 1;
}`,
);

threadCase(
  "zig",
  "Worker writes past the heap",
  overrun,
  `const std = @import("std");

fn write(ptr: [*]u8, index: usize) void {
    ptr[index] = 42;
}

pub fn main() !void {
    const bytes = try std.heap.wasm_allocator.alloc(u8, 8);
    defer std.heap.wasm_allocator.free(bytes);
    const worker = try std.Thread.spawn(.{}, write, .{ bytes.ptr, bytes.len });
    worker.join();
}`,
);

threadCase(
  "zig",
  "Worker integer overflow",
  /panic: integer overflow/,
  `const std = @import("std");

fn work(n: u8) void {
    _ = n + 1;
}

pub fn main() !void {
    const worker = try std.Thread.spawn(.{}, work, .{255});
    worker.join();
}`,
);

threadCase(
  "zig",
  "Data race",
  race,
  `${raceNote}

const std = @import("std");
var count: u32 = 0;

fn work() void {
    // Volatile does not make an increment atomic.
    const ptr: *volatile u32 = &count;
    for (0..1000) |_| ptr.* += 1;
}

pub fn main() !void {
    const a = try std.Thread.spawn(.{}, work, .{});
    const b = try std.Thread.spawn(.{}, work, .{});
    a.join();
    b.join();
    std.debug.print("Racy total = {d}\\n", .{count});
}`,
);

threadCase(
  "zig",
  "Condition variable (valid)",
  ok,
  `const std = @import("std");
var mutex: std.Io.Mutex = .init;
var cond: std.Io.Condition = .init;
var ready = false;
fn worker(io: std.Io) void {
    mutex.lockUncancelable(io);
    defer mutex.unlock(io);
    ready = true;
    cond.signal(io);
}
pub fn main(init: std.process.Init) !void {
    const io = init.io;
    try mutex.lock(io);
    const t = try std.Thread.spawn(.{}, worker, .{io});
    while (!ready) try cond.wait(io, &mutex);
    mutex.unlock(io);
    t.join();
    std.debug.print("ok\\n", .{});
}`,
);

threadCase(
  "c",
  "Lock twice",
  cycle,
  `#include <pthread.h>
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
int main(void) {
    pthread_mutex_lock(&m);
    pthread_mutex_lock(&m);
}`,
);

threadCase(
  "c",
  "Double unlock",
  unlocked,
  `#include <pthread.h>
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
int main(void) {
    pthread_mutex_lock(&m);
    pthread_mutex_unlock(&m);
    pthread_mutex_unlock(&m);
}`,
);

threadCase(
  "c",
  "Unlock from another thread",
  wrongOwner,
  `#include <pthread.h>
static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;

static void *work(void *arg) {
    pthread_mutex_unlock(&m);
    return arg;
}

int main(void) {
    pthread_t t;
    pthread_mutex_lock(&m);
    if (pthread_create(&t, NULL, work, NULL)) return 2;
    return pthread_join(t, NULL);
}`,
);

threadCase(
  "c",
  "C11 mutex ownership",
  wrongOwner,
  `#include <threads.h>
mtx_t m;
int work(void *unused) {
    (void)unused;
    return mtx_unlock(&m);
}
int main(void) {
    thrd_t t;
    if (mtx_init(&m,mtx_plain) || mtx_trylock(&m)) return 2;
    if (thrd_create(&t,work,0)) return 3;
    thrd_join(t,0);
}`,
);

threadCase(
  "c",
  "Three locks in a cycle",
  cycle,
  `#include <stdatomic.h>
#include <pthread.h>
pthread_mutex_t locks[3] = {PTHREAD_MUTEX_INITIALIZER, PTHREAD_MUTEX_INITIALIZER,
                            PTHREAD_MUTEX_INITIALIZER};
atomic_int ready;
void *work(void *p) {
    int i = *(int *)p;
    pthread_mutex_lock(&locks[i]);
    atomic_fetch_add(&ready,1);
    while (atomic_load(&ready) < 3) {}
    pthread_mutex_lock(&locks[(i+1)%3]);
    return p;
}
int main(void) {
    int ids[] = {0,1,2};
    pthread_t a,b;
    if (pthread_create(&a,0,work,&ids[1]) || pthread_create(&b,0,work,&ids[2])) return 2;
    work(&ids[0]);
}`,
);

threadCase(
  "c",
  "Circular joins",
  cycle,
  `#include <pthread.h>
#include <stdatomic.h>
pthread_t a,b;
atomic_int go;
void *left(void *p) {
    while (!atomic_load(&go)) {}
    pthread_join(b,0);
    return p;
}
void *right(void *p) {
    while (!atomic_load(&go)) {}
    pthread_join(a,0);
    return p;
}
int main(void) {
    if (pthread_create(&a, NULL, left, NULL)) return 1;
    if (pthread_create(&b, NULL, right, NULL)) return 1;
    atomic_store(&go,1);
    while (atomic_load(&go)) {}
}`,
);

threadCase(
  "c",
  "C11 circular joins",
  cycle,
  `#include <stdatomic.h>
#include <threads.h>
thrd_t a,b;
atomic_bool ready;
int work(void *arg) {
    while (!atomic_load(&ready)) {}
    return thrd_join(*(thrd_t*)arg,0);
}
int main(void) {
    if (thrd_create(&a, work, &b) || thrd_create(&b,work,&a)) return 1;
    atomic_store(&ready,1);
    while(atomic_load(&ready)) {}
}`,
);

threadCase(
  "c",
  "Owner exits holding a lock",
  abandoned,
  `#include <pthread.h>
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
void *work(void *x) { pthread_mutex_lock(&m); return x; }
int main(void) {
    pthread_t t;
    if (pthread_create(&t, NULL, work, NULL)) return 1;
    pthread_join(t,0);
    pthread_mutex_lock(&m);
}`,
);

threadCase(
  "c",
  "Worker frees shared memory",
  uaf,
  `#include <pthread.h>
#include <stdlib.h>

static void *release(void *p) {
    free(p);
    return NULL;
}

int main(void) {
    int *p = malloc(sizeof *p);
    if (!p) return 2;
    pthread_t t;
    if (pthread_create(&t, NULL, release, p)) return 3;
    pthread_join(t, NULL);
    *p = 42;
}`,
);

threadCase(
  "c",
  "Worker writes past the heap",
  overrun,
  `#include <pthread.h>
#include <stdlib.h>

static void *write_value(void *arg) {
    int *p = arg;
    p[4] = 9;
    return NULL;
}

int main(void) {
    int *p = calloc(4, sizeof *p);
    if (!p) return 2;
    pthread_t t;
    if (pthread_create(&t, NULL, write_value, p)) return 3;
    pthread_join(t, NULL);
    free(p);
}`,
);

threadCase(
  "c",
  "Worker integer overflow",
  /UndefinedBehaviorSanitizer: signed integer overflow/,
  `#include <limits.h>
#include <pthread.h>

static void *work(void *arg) {
    volatile int n = INT_MAX;
    n = n + 1;
    return arg;
}

int main(void) {
    pthread_t t;
    if (pthread_create(&t, NULL, work, NULL)) return 2;
    return pthread_join(t, NULL);
}`,
);

threadCase(
  "c",
  "Data race",
  race,
  `${raceNote}

#include <pthread.h>
#include <stdio.h>

// Volatile does not make an increment atomic.
static volatile int total;

static void *work(void *arg) {
    for (int i = 0; i < 1000; ++i) ++total;
    return arg;
}

int main(void) {
    pthread_t a, b;
    if (pthread_create(&a, NULL, work, NULL)) return 2;
    if (pthread_create(&b, NULL, work, NULL)) return 3;
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("Racy total = %d\\n", total);
}`,
);

threadCase(
  "c",
  "Timed condition (valid)",
  ok,
  `#include <pthread.h>
#include <errno.h>
#include <time.h>
#include <stdio.h>

int main(void) {
    pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
    pthread_cond_t cv = PTHREAD_COND_INITIALIZER;
    struct timespec past = {0};
    pthread_mutex_lock(&m);
    int rc = pthread_cond_timedwait(&cv, &m, &past);
    pthread_mutex_unlock(&m);
    pthread_cond_destroy(&cv);
    pthread_mutex_destroy(&m);
    if (rc != ETIMEDOUT) return 2;
    puts("ok");
}`,
);

threadCase(
  "c",
  "Error-checking mutex (valid)",
  null,
  `#include <pthread.h>
#include <errno.h>

int main(void) {
    pthread_mutexattr_t attr;
    pthread_mutexattr_init(&attr);
    pthread_mutexattr_settype(&attr, PTHREAD_MUTEX_ERRORCHECK);

    pthread_mutex_t m;
    pthread_mutex_init(&m, &attr);
    if (pthread_mutex_lock(&m)) return 1;
    if (pthread_mutex_lock(&m) != EDEADLK) return 2;
    if (pthread_mutex_unlock(&m)) return 3;
    if (pthread_mutex_unlock(&m) != EPERM) return 4;
    pthread_mutex_destroy(&m);
    pthread_mutexattr_destroy(&attr);
}`,
);

// The shared examples are standalone programs in the common subset of
// C23 and C++23. Use runtime inputs to exercise the generated checks.
function nativeCase(
  group,
  name,
  expected,
  body,
  headers = "",
  prelude = "",
  languages = ["c", "cpp"],
) {
  const includes = headers
    .split(" ")
    .filter(Boolean)
    .map((h) => "#include <" + h + ".h>")
    .join("\n");
  const main =
    "int main(void) {\n    " + body.trim().replaceAll("\n", "\n    ") + "\n}";
  const source = [includes, prelude, main].filter(Boolean).join("\n\n");
  for (const lang of languages) add(lang, group, name, expected, source);
}
function arithmetic(name, message, body, headers = "", languages) {
  nativeCase(
    "Arithmetic",
    name,
    new RegExp(
      "UndefinedBehaviorSanitizer: " +
        message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    ),
    body,
    headers,
    "",
    languages,
  );
}
const signed = "signed integer overflow";
const division = "division by zero";
const divisionOverflow =
  "division of -2147483648 by -1 cannot be represented in type 'int'";
add(
  "c",
  "Arithmetic",
  "Integer overflow",
  /UndefinedBehaviorSanitizer: signed integer overflow/,
);
arithmetic(
  "Integer overflow",
  signed,
  `volatile int n = INT_MAX;
n = n + 1;`,
  "limits",
  ["cpp"],
);
arithmetic(
  "Signed subtraction",
  signed,
  `volatile int n = INT_MIN;
n = n - 1;`,
  "limits",
);
arithmetic(
  "Signed multiplication",
  signed,
  `volatile int n = 50000;
n = n * n;`,
);
arithmetic(
  "Negate minimum integer",
  "negation of -2147483648 cannot be represented in type 'int'",
  `volatile int n = INT_MIN;
n = -n;`,
  "limits",
);
arithmetic(
  "64-bit overflow",
  "signed integer overflow: 9223372036854775807 + 1",
  `volatile long long n = LLONG_MAX;
n = n + 1;`,
  "limits",
);
arithmetic(
  "Division by zero",
  division,
  `volatile int zero = 0;
zero = 42 / zero;`,
  "",
  ["c"],
);
add(
  "cpp",
  "Arithmetic",
  "Division by zero",
  /UndefinedBehaviorSanitizer: division by zero/,
);
arithmetic(
  "Signed division overflow",
  divisionOverflow,
  `volatile int n = INT_MIN;
n = n / -1;`,
  "limits",
);
arithmetic(
  "Remainder by zero",
  division,
  `volatile int zero = 0;
zero = 42 % zero;`,
);
arithmetic(
  "Remainder overflow",
  divisionOverflow,
  `volatile int n = INT_MIN;
n = n % -1;`,
  "limits",
);
arithmetic(
  "Negative shift count",
  "shift exponent -1 is negative",
  `volatile int bits = -1;
bits = 16 >> bits;`,
);
arithmetic(
  "Shift by word width",
  "shift exponent 32 is too large for 32-bit type 'unsigned int'",
  `volatile int bits = 32;
bits = 1u << bits;`,
);
arithmetic(
  "Shift a negative value",
  "left shift of negative value -2",
  `volatile int n = -2;
n = n << 1;`,
  "",
  ["c"],
);
arithmetic(
  "Float outside int range",
  "1e+100 is outside the range of representable values of type 'int'",
  `volatile double large = 1e100;
volatile int n = (int)large;
(void)n;`,
);
arithmetic(
  "NaN to integer",
  "nan is outside the range of representable values of type 'int'",
  `volatile double value = NAN;
volatile int n = (int)value;
(void)n;`,
  "math",
);
arithmetic(
  "Float division check",
  division,
  `// Extra playground check, including IEEE floating-point division.
volatile double zero = 0.0;
zero = 1.0 / zero;`,
);
arithmetic(
  "Count leading zeros of zero",
  "passing zero to clz(), which is not a valid argument",
  `// Zero triggers a sanitizer error. Try 8 to see 28 leading zeros.
volatile unsigned int n = 0;
printf("Leading zeros = %d\\n", __builtin_clz(n));`,
  "stdio",
);
arithmetic(
  "Count trailing zeros of zero",
  "passing zero to ctz(), which is not a valid argument",
  `// Zero triggers a sanitizer error. Try 8 to see 3 trailing zeros.
volatile unsigned int n = 0;
printf("Trailing zeros = %d\\n", __builtin_ctz(n));`,
  "stdio",
);
nativeCase(
  "Arithmetic",
  "Unsigned wrap (valid)",
  null,
  `volatile unsigned int n = UINT_MAX;
n = n + 1;
return n != 0;`,
  "limits",
);
nativeCase(
  "Arithmetic",
  "Narrowing conversions",
  { output: /^Byte = 44, three bits = 4\n$/ },
  `// Check warns about possible loss. Run shows which values changed.
// Try 7 (both fit), then 8 (only the byte fits).
volatile unsigned int input = 300;
unsigned char byte = input;
struct { unsigned char low : 3, high : 5; } bits;
bits.low = input;
printf("Byte = %d, three bits = %d\\n", byte, bits.low);`,
  "stdio",
);

function zigCase(group, name, expected, body, prelude = "") {
  const main =
    "pub fn main() !void {\n    " +
    body.trim().replaceAll("\n", "\n    ") +
    "\n}";
  add(
    "zig",
    group,
    name,
    expected,
    [prelude, main].filter(Boolean).join("\n\n"),
  );
}

// Keep values out of comptime so Debug mode can report the failing line.
function zigCheck(group, name, expected, parameter, value, body, types = "") {
  const check =
    "fn check(" +
    parameter +
    ") void {\n    " +
    body.replaceAll("\n", "\n    ") +
    "\n}";
  zigCase(
    group,
    name,
    expected,
    "check(" + value + ");",
    [types, check].filter(Boolean).join("\n\n"),
  );
}
const mathCheck = (...args) => zigCheck("Arithmetic", ...args);
const overflow = /panic: integer overflow/;
const badIntCast = /panic: integer does not fit in destination type/;
const badFloatCast =
  /panic: integer part of floating point value out of bounds/;
add("zig", "Arithmetic", "Integer overflow", overflow);
mathCheck("Unsigned underflow", overflow, "n: u8", "0", "_ = n - 1;");
mathCheck("Signed multiplication", overflow, "n: i16", "300", "_ = n * n;");
mathCheck("Negate minimum integer", overflow, "n: i8", "-128", "_ = -n;");
mathCheck(
  "64-bit overflow",
  overflow,
  "n: u64",
  "0xffff_ffff_ffff_ffff",
  "_ = n + 1;",
);
mathCheck(
  "Division by zero",
  /panic: division by zero/,
  "n: u32",
  "0",
  "_ = 42 / n;",
);
mathCheck(
  "Signed division overflow",
  overflow,
  "n: i32",
  "-1",
  "_ = @divTrunc(@as(i32, -2147483648), n);",
);
mathCheck("Remainder by zero", /panic: .*zero/, "n: u32", "0", "_ = 42 % n;");
mathCheck(
  "Negative modulus",
  null,
  "n: i32",
  "-3",
  "if (@mod(@as(i32, 7), n) != -2) unreachable;",
);
mathCheck(
  "Inexact division",
  /panic: .*remainder/,
  "n: u32",
  "3",
  "_ = @divExact(@as(u32, 10), n);",
);
mathCheck(
  "Exact left shift loses bits",
  /panic: .*shift/,
  "n: u8",
  "128",
  "_ = @shlExact(n, 1);",
);
mathCheck(
  "Exact right shift loses bits",
  /panic: .*shift/,
  "n: u8",
  "3",
  "_ = @shrExact(n, 1);",
);
mathCheck(
  "Truncating integer cast",
  badIntCast,
  "n: u16",
  "256",
  "_ = @as(u8, @intCast(n));",
);
mathCheck(
  "Negative to unsigned",
  badIntCast,
  "n: i16",
  "-1",
  "_ = @as(u16, @intCast(n));",
);
mathCheck(
  "Float outside int range",
  badFloatCast,
  "n: f64",
  "1e100",
  "_ = @as(i32, @intFromFloat(n));",
);
mathCheck(
  "NaN to integer",
  badFloatCast,
  "n: f32",
  "@bitCast(@as(u32, 0x7fc00000))",
  "_ = @as(i32, @intFromFloat(n));",
);
mathCheck(
  "Explicit wrap (valid)",
  null,
  "n: u8",
  "255",
  "if (n +% 1 != 0) unreachable;",
);
// Embedded Supports references from headers.h and headers.hpp. Keep the three-file deployment self-contained.
add(
  "c",
  "Headers",
  "Supports",
  { output: /^$/ },
  String.raw`// C23 in the WebAssembly playground (Clang 22.1.6, wasm32 WASI)
// Find the function you need below and copy its #include into your program.
// The notes describe supported uses. Some arguments may have additional limits.
//
// Platform
//   Clang compiles one source file with -O0, debug information and _GNU_SOURCE.
//   Supported POSIX functions such as getline need no extra feature macro.
//   Pointers, size_t, int and long are 32 bits. long long is 64 bits.
//   Both builds enable SIMD128, AddressSanitizer and UndefinedBehaviorSanitizer.
//   This reference targets C23, the default. The toolbar also offers C99,
//   C11, C17 and a C2y preview. In older modes, copy the includes you need.
//
// Arguments, streams and files
//   Use int main(int argc, char **argv). argv[0] is "program.wasm".
//   The Arguments field supplies UTF-8 strings. Empty arguments are valid.
//   The editor sends UTF-8 to stdin and adds one newline per submission.
//   Flush a prompt before reading. Without interactive input, reads return EOF.
//   The working directory starts at / with /tmp available. The environment
//   starts empty. Use #include "path.h" for project headers. Only main is
//   compiled as a translation unit. Each exercise has its own files, shared
//   across languages. Examples have separate temporary files.
//   Programs have no access to host files, network sockets, subprocesses or host signals.
//
// Program memory
//   At startup the runner tries a 512 MiB RAM limit, then 256 MiB and 128 MiB if
//   reservation fails. Once user code starts, the runner never retries it.
//   Main has a 32 MiB stack at every limit. Each child defaults to 2 MiB.
//   Threaded runs reserve a separate 2 MiB signal stack before main.
//   The signal worker uses none of the configured child slots.
//   Stacks and the shared heap use the same linear memory. Each configured
//   child slot reserves another 128 KiB even when idle. AddressSanitizer
//   reserves 1/8 of the limit plus 6 MiB. Freed user blocks stay quarantined
//   until exit. With eight default children, the heap, globals and other data
//   have at most 391, 167 or 55 MiB at the three limits respectively.
//
// Browser runner
//   Threads and interactive stdin require cross-origin isolation and shared
//   Wasm memory. Configure 0 to 64 child workers. Zero disables threading.
//   CPU queries report the configured child limit (8 by default), excluding
//   main. Busy workers still count. Single-threaded builds report 1.
//   A spawn can fail earlier if memory is low. Join workers before main exits.
//   The runner checks some lock errors and deadlocks. It cannot detect data races.
//   One job runs at a time. Interrupt sends SIGINT. Force kill sends SIGKILL
//   directly from the page, even if a handler is stuck. It ends the program
//   and its threads, drops unsaved file changes and keeps cached builds.
//   Compile shows the original build time on a cache hit. Run includes time
//   waiting for input. Both times appear on the Build and Output tabs.
//   There is no compile or run deadline and no fixed stdin or output size cap.
//   Queued input and displayed output consume browser memory.
//   Up to 8 builds share a 24 MiB cache. Changing the language standard
//   or project files requires a matching build. Arguments and stdin can change.
//   The compiler worker expires after 5 idle minutes by default.

#ifndef PLAYGROUND_HEADERS_H
#define PLAYGROUND_HEADERS_H

// Input, output and memory

#include <stdio.h>
// Console and streams
//   printf, fprintf, vprintf, vfprintf, puts, fputs, putchar, putc, fputc
//   scanf, fscanf, vscanf, vfscanf, getchar, getc, fgetc, ungetc, fgets, getline, getdelim
//   sprintf, snprintf, asprintf, vsprintf, vsnprintf, sscanf, vsscanf
// Use %Lf for long double, including with snprintf and sscanf.
// Binary output accepts %b and %B. For binary input use %b.
// Virtual files and memory streams
//   fopen, fdopen, fmemopen, open_memstream, fileno, fread, fwrite, fflush, fclose
//   fseek, fseeko, ftell, ftello, fgetpos, fsetpos, rewind, feof, ferror, clearerr
//   setbuf, setvbuf, rename, renameat, remove, dprintf, getc_unlocked
// freopen, setbuffer, setlinebuf, getw, putw, fgetln, fopencookie, vasprintf, vdprintf
// getchar_unlocked, putchar_unlocked, putc_unlocked, fgetc_unlocked, fputc_unlocked
// fgets_unlocked, fputs_unlocked, fread_unlocked, fwrite_unlocked, fflush_unlocked
// feof_unlocked, ferror_unlocked, clearerr_unlocked, fileno_unlocked
// perror
// tmpfile, tmpnam
// Temporary files use the virtual directory. tmpfile removes its name on open.
// No popen or pclose.
// Threaded builds only
//   flockfile, ftrylockfile, funlockfile

#include <stdarg.h>
// va_start, va_arg, va_copy, va_end

#include <stdlib.h>
// malloc, calloc, realloc, reallocarray, aligned_alloc, posix_memalign, free
// free_sized, free_aligned_sized, strfromd, strfromf, strfroml
// Use the original allocation size and alignment. The runtime trusts these arguments.
// Floating conversions accept a single conversion with optional precision.
// Integer parsing with base 0 or 2 accepts 0b and 0B prefixes.
// atoi, atol, atoll, atof, strtol, strtoul, strtoll, strtoull, strtof, strtod, strtold
// abs, labs, llabs, div, ldiv, lldiv, qsort, bsearch
// rand, srand, random, srandom, arc4random, arc4random_buf, arc4random_uniform
// mbstowcs, wcstombs
// mblen, mbtowc, wctomb, strtod_l, strtof_l, strtold_l, a64l, l64a, ecvt, fcvt, gcvt, getsubopt
// rand_r, initstate, setstate, drand48, srand48, erand48, lrand48, mrand48
// nrand48, jrand48, seed48, lcong48
// atexit, exit, at_quick_exit, quick_exit, _Exit
// mkstemp, mkostemp, mkstemps, mkostemps, mkdtemp, mktemp
// Use a writable template ending in XXXXXX before any suffix.
// Prefer mkstemp for exclusive creation. Neither mktemp nor tmpnam reserves a name.
// realpath resolves existing virtual paths and follows symbolic links.
// No shell commands with system.
// Program-local environment, initially empty
//   getenv, secure_getenv, setenv, putenv, unsetenv
// clearenv

#include <malloc.h>
// malloc_usable_size
// Reports the requested size of a live allocation and zero for a null pointer.

#include <alloca.h>
// alloca

#include <assert.h>
// assert

#include <setjmp.h>
// setjmp, longjmp
// Jump only to a live frame in the same thread. No signal masks.
// In C++, never jump across a nontrivial destructor.

#include <errno.h>
// errno and error codes such as EINVAL, ERANGE, EBADF and ENOTDIR

// Program signals

#include <signal.h>
// signal, raise, sigaction, SIG_DFL, SIG_IGN, SIG_ERR
//   SIGHUP, SIGINT, SIGQUIT, SIGABRT, SIGUSR1, SIGUSR2, SIGALRM, SIGTERM
//   SIGKILL always ends the run. Registering it or an unsupported signal
//   with signal returns SIG_ERR and sets errno to EINVAL.
// sigemptyset, sigfillset, sigaddset, sigdelset, sigismember
// sigprocmask, sigpending, sigwait
//   The mask applies to the whole run. Block a signal before using sigwait.
//   raise calls an unblocked handler on the calling thread. With threads,
//   the menu and alarm share one worker. Repeated pending signals merge.
//   Use lock-free atomics to share data with the rest of the program.
//   An external handler runs alongside main. It cannot interrupt a read.
//   In single-threaded builds, sigwait can only take a pending signal.
//   Try Examples > I/O > Catch a signal.

// Strings and character conversion

#include <string.h>
// strsignal
// memcpy, memmove, memset, memcmp, memchr, memrchr, memmem
// memset_explicit
// strlen, strnlen, strcpy, strncpy, strlcpy, strcat, strncat, strlcat, strdup, strndup
// strcmp, strncmp, strcoll, strxfrm, strchr, strrchr, strstr, strcasestr, strpbrk
// strspn, strcspn, strtok, strtok_r, strsep, strerror
// explicit_bzero, memccpy, mempcpy, stpcpy, stpncpy, strchrnul, strverscmp
// strcoll_l, strxfrm_l, strerror_l, strerror_r

#include <strings.h>
// strcasecmp, strncasecmp, bcopy, bzero, bcmp, ffs
// ffsl, ffsll, index, rindex, strcasecmp_l, strncasecmp_l

#include <ctype.h>
// isalnum, isalpha, isblank, iscntrl, isdigit, isgraph, islower, isprint, ispunct
// isspace, isupper, isxdigit, tolower, toupper
// isascii, toascii, isalnum_l, isalpha_l, isblank_l, iscntrl_l, isdigit_l, isgraph_l
// islower_l, isprint_l, ispunct_l, isspace_l, isupper_l, isxdigit_l, tolower_l, toupper_l

#include <locale.h>
// setlocale, localeconv in the C locale
// newlocale, duplocale, uselocale, freelocale with the C locale

#include <langinfo.h>
// nl_langinfo(CODESET)
// nl_langinfo_l

#include <monetary.h>
// strfmon, strfmon_l with the C locale

#include <iconv.h>
// iconv_open, iconv, iconv_close for ASCII to UTF-8 conversion

#include <wchar.h>
// wcslen, wcscpy, wcscat, wcscmp, wcsncmp, wcschr, wcsstr, swprintf, wcstol, wcstod
// mbrtowc, wcrtomb, mbrlen, mbsinit, btowc, wctob in the C locale
// mbsnrtowcs, mbsrtowcs, wcsnrtombs, wcsrtombs, wmemchr, wmemcmp, wmemcpy, wmemmove, wmemset
// wcpcpy, wcpncpy, wcsncpy, wcsncat, wcsnlen, wcsdup, wcstok, wcspbrk, wcsrchr, wcswcs
// wcscspn, wcsspn, wcscasecmp, wcsncasecmp, wcscoll, wcsxfrm, wcwidth, wcswidth
// wcscasecmp_l, wcsncasecmp_l, wcscoll_l, wcsxfrm_l, wcsftime, wcsftime_l
// wcstof, wcstold, wcstoll, wcstoul, wcstoull, open_wmemstream, fwide, ungetwc
// fgetwc, fgetws, fputwc, fputws, getwc, getwchar, putwc, putwchar
// fgetwc_unlocked, fgetws_unlocked, fputwc_unlocked, fputws_unlocked
// getwc_unlocked, getwchar_unlocked, putwc_unlocked, putwchar_unlocked
// wprintf, wscanf, fwprintf, fwscanf, swscanf, vfwprintf, vfwscanf, vswprintf, vswscanf, vwprintf, vwscanf

#include <wctype.h>
// iswalnum, iswalpha, iswblank, iswcntrl, iswdigit, iswgraph, iswlower, iswprint
// iswpunct, iswspace, iswupper, iswxdigit, towlower, towupper, wctype, iswctype
// towctrans, wctrans, wctrans_l, towctrans_l, wctype_l, iswctype_l, towlower_l, towupper_l
// iswalnum_l, iswalpha_l, iswblank_l, iswcntrl_l, iswdigit_l, iswgraph_l, iswlower_l
// iswprint_l, iswpunct_l, iswspace_l, iswupper_l, iswxdigit_l

#include <uchar.h>
// mbrtoc16, c16rtomb, mbrtoc32, c32rtomb for ASCII round trips
// mbrtoc8, c8rtomb
// Use the C.UTF-8 locale for UTF-8 input and one mbstate_t per conversion stream.

#include <regex.h>
// regcomp, regexec, regerror, regfree

#include <fnmatch.h>
// fnmatch

// Numbers and object layout

#include <stddef.h>
// size_t, offsetof, NULL

#include <stdint.h>
// uint8_t, uint16_t, uint32_t, uint64_t, uintptr_t

#include <limits.h>
// INT_MAX is 2147483647 on wasm32.

#include <float.h>
// FLT_MAX

// C23 compatibility headers
// <stdbool.h>, <stdalign.h>, <stdnoreturn.h> and <iso646.h> are available.
// Use bool, true, false, alignas, alignof and [[noreturn]] in new C23 code.
// <tgmath.h> provides type-generic math macros. Include it only when needed
// because it changes how names such as sqrt are expanded.

#include <inttypes.h>
// imaxabs, imaxdiv, strtoimax, strtoumax, PRIu32
// wcstoimax, wcstoumax

#include <stdckdint.h>
// ckd_add, ckd_sub, ckd_mul

#include <stdbit.h>
// stdc_leading_zeros, stdc_leading_ones, stdc_trailing_zeros, stdc_trailing_ones
// stdc_first_leading_zero, stdc_first_leading_one, stdc_first_trailing_zero, stdc_first_trailing_one
// stdc_count_zeros, stdc_count_ones, stdc_has_single_bit, stdc_bit_width, stdc_bit_floor, stdc_bit_ceil
// These macros accept the five standard unsigned integer types.
// Function suffixes are _uc, _us, _ui, _ul and _ull. No _BitInt dispatch.
// The native byte order is little endian (__STDC_ENDIAN_LITTLE__).

#include <math.h>
// Each function in this group also ran with its f and l suffixes.
//   acos, asin, atan, atan2, cos, sin, tan, acosh, asinh, atanh, cosh, sinh, tanh
//   exp, exp2, expm1, log, log10, log1p, log2, logb, ldexp, scalbn, scalbln
//   sqrt, cbrt, pow, hypot, fabs, fma, fmin, fmax, fdim, copysign, nextafter
//   ceil, floor, nearbyint, rint, round, trunc, fmod, remainder, erf, erfc, tgamma, lgamma
// Additional functions and classification macros
// roundeven, roundevenf, roundevenl, logp1, logp1f, logp1l
// fminimum, fminimumf, fminimuml, fmaximum, fmaximumf, fmaximuml
//   exp10, frexp, modf, remquo, ilogb, lrint, llrint, lround, llround
// exp10f, exp10l, frexpf, frexpl, modff, modfl, remquof, remquol, ilogbf, ilogbl
// lrintf, lrintl, llrintf, llrintl, lroundf, lroundl, llroundf, llroundl
// nan, nanf, nanl, nexttoward, nexttowardf, nexttowardl, pow10, pow10f, pow10l
// lgamma_r, lgammaf_r, lgammal_r, sincos, sincosf, sincosl
// j0, j0f, j1, j1f, jn, jnf, y0, y0f, y1, y1f, yn, ynf
// drem, dremf, finite, finitef, scalb, scalbf, significand, significandf
//   isfinite, isinf, isnan, isnormal, signbit, fpclassify
// isgreater, isgreaterequal, isless, islessequal, islessgreater, isunordered

#include <complex.h>
// Each function in this group also ran with its f and l suffixes.
// cabs, carg, creal, cimag, conj, cproj, cexp, clog, cpow, csqrt
// cacos, casin, catan, ccos, csin, ctan, cacosh, casinh, catanh, ccosh, csinh, ctanh

#include <fenv.h>
// fegetround, fesetround(FE_TONEAREST), fegetenv, fesetenv
// feclearexcept, fetestexcept with FE_ALL_EXCEPT equal to zero
// fegetexceptflag, fesetexceptflag, feholdexcept, feraiseexcept, feupdateenv
// These calls accept the empty mask. Floating-point exceptions are unavailable.

#include <search.h>
// lfind, lsearch, tsearch, tfind, tdelete
// twalk, tdestroy, hcreate, hsearch, hdestroy, hcreate_r, hsearch_r, hdestroy_r, insque, remque

// Virtual filesystem and local process information

#include <sys/types.h>
// off_t, ssize_t, mode_t

#include <fcntl.h>
// open, openat, creat, fcntl(fd, F_GETFL), posix_fadvise, posix_fallocate

#include <unistd.h>
// alarm (seconds, threaded builds only)
// read, write, pread, pwrite, lseek, truncate, ftruncate, fsync, fdatasync, close, posix_close
// access, faccessat, getcwd, chdir, link, linkat, unlink, unlinkat, rmdir
// symlink, symlinkat, readlink, readlinkat
// gethostname, isatty, getpagesize, sysconf(_SC_NPROCESSORS_ONLN), sleep, usleep
// Both _SC_NPROCESSORS_ONLN and _SC_NPROCESSORS_CONF return the child worker limit.
// This excludes main and defaults to 8. Single-threaded builds report 1.
// swab, confstr(_CS_PATH), pathconf(_PC_NAME_MAX)
// fpathconf(_PC_NAME_MAX), _exit
// No fork, exec, pipes or host process IDs. Links stay inside the virtual root.
// Path lookup follows at most 40 symbolic links.

#include <sys/uio.h>
// readv, writev, preadv, pwritev

#include <sys/stat.h>
// mkdir, mkdirat, stat, fstat, fstatat
// lstat, chmod, fchmod, fchmodat, futimens, utimensat
// Permission bits are metadata only. New files start at 0666 and directories at 0777.
// Creation modes are ignored. Hard links share contents, times and mode.

#include <sys/statvfs.h>
// statvfs, fstatvfs
// Virtual file contents have a separate 512 MiB quota.
// Open unlinked files count until closed. Browser memory may run out sooner.

#include <utime.h>
// utime

#include <dirent.h>
// opendir, fdopendir, dirfd, readdir, rewinddir, telldir, seekdir, closedir, scandir, alphasort
// getdents returns complete WASI dirent records padded to an 8-byte boundary.
// opendirat, fdclosedir, scandirat, versionsort

#include <glob.h>
// glob, globfree

#include <fts.h>
// fts_open, fts_read, fts_children, fts_set, fts_close with FTS_PHYSICAL | FTS_NOCHDIR

#include <ftw.h>
// nftw with FTW_PHYS

#include <libgen.h>
// basename, dirname

#include <getopt.h>
// getopt, getopt_long with a program-supplied argument array
// getopt_long_only

#include <sys/utsname.h>
// uname describes the virtual WASI environment.

// Time, random bytes and timer waits

#include <time.h>
// time, timespec_get(TIME_UTC), difftime, gmtime, gmtime_r, localtime, localtime_r
// timespec_getres(TIME_UTC)
// mktime, timegm, strftime, strptime, asctime, asctime_r, ctime, ctime_r
// strftime_l
// clock_gettime, clock_getres, nanosleep, clock_nanosleep with CLOCK_MONOTONIC

#include <sys/time.h>
// gettimeofday, utimes

#include <sys/timeb.h>
// ftime

#include <sys/sysinfo.h>
// get_nprocs, get_nprocs_conf return the same CPU count as sysconf.
// Avoid get_phys_pages and get_avphys_pages. Both returned negative counts.

#include <sys/random.h>
// getentropy, getrandom
// All supported flags use the same WASI random source.

#include <poll.h>
// poll with zero descriptors and a timeout

#include <sys/select.h>
// select, pselect with zero descriptors and a timeout
// FD_ZERO, FD_SET, FD_ISSET, FD_CLR
// FD_COPY

// Local address conversion and byte order

#include <netinet/in.h>
// in_addr, in6_addr, AF_INET, AF_INET6

#include <arpa/inet.h>
// inet_pton, inet_ntop, inet_aton, inet_addr, inet_ntoa, htons, ntohs, htonl, ntohl
// inet_network
// Avoid inet_lnaof, inet_netof and inet_makeaddr. Byte order was reversed for 127.0.0.1.

#include <endian.h>
// htobe16, htobe32, htobe64, be16toh, be32toh, be64toh
// htole16, htole32, htole64, le16toh, le32toh, le64toh

#include <byteswap.h>
// bswap_16, bswap_32, bswap_64

// Atomics, locks and worker threads

#include <stdatomic.h>
// atomic_load, atomic_store, atomic_exchange, atomic_compare_exchange_strong
// atomic_fetch_add, atomic_fetch_sub, atomic_fetch_or, atomic_fetch_and, atomic_fetch_xor
// atomic_load_explicit, atomic_store_explicit, atomic_fetch_add_explicit
// atomic_flag_test_and_set, atomic_flag_clear, atomic_thread_fence
// atomic_is_lock_free, atomic_signal_fence, atomic_compare_exchange_weak
// atomic_exchange_explicit, atomic_compare_exchange_strong_explicit, atomic_compare_exchange_weak_explicit
// atomic_fetch_sub_explicit, atomic_fetch_and_explicit, atomic_fetch_or_explicit, atomic_fetch_xor_explicit
// atomic_flag_test_and_set_explicit, atomic_flag_clear_explicit

#include <threads.h>
// thrd_current, thrd_equal, thrd_yield, thrd_sleep, call_once
// mtx_init, mtx_lock, mtx_trylock, mtx_unlock, mtx_destroy
// mtx_timedlock
// cnd_init, cnd_signal, cnd_broadcast, cnd_destroy, tss_create, tss_set, tss_get, tss_delete
// Threaded builds only
//   thrd_create, thrd_join, thrd_detach, cnd_wait, cnd_timedwait
//   thrd_exit ends the calling thread. thrd_join receives its integer result.

#include <pthread.h>
// pthread_self, pthread_equal, pthread_once, pthread_getname_np, pthread_setname_np
// pthread_attr_init, pthread_attr_destroy, pthread_getattr_np, pthread_attr_getstack
// pthread_attr_getstacksize, pthread_attr_setstacksize
// pthread_attr_getdetachstate, pthread_attr_setdetachstate
// pthread_attr_getguardsize, pthread_attr_setguardsize
//   Guard size is 0. Setting it to 0 succeeds. Sizes 4096 and 65536 return EINVAL.
// pthread_getattr_default_np, pthread_setattr_default_np
// pthread_key_create, pthread_setspecific, pthread_getspecific, pthread_key_delete
// pthread_mutexattr_init, pthread_mutexattr_gettype, pthread_mutexattr_settype
// pthread_mutexattr_destroy, pthread_mutex_init, pthread_mutex_destroy
// pthread_mutex_lock, pthread_mutex_trylock, pthread_mutex_timedlock, pthread_mutex_unlock
// pthread_cond_init, pthread_cond_signal, pthread_cond_broadcast, pthread_cond_destroy
// pthread_rwlock_init, pthread_rwlock_rdlock, pthread_rwlock_tryrdlock, pthread_rwlock_wrlock
// pthread_rwlock_trywrlock, pthread_rwlock_unlock, pthread_rwlock_destroy
// pthread_spin_init, pthread_spin_lock, pthread_spin_unlock, pthread_spin_destroy
// pthread_barrier_init, pthread_barrier_wait, pthread_barrier_destroy
// pthread_spin_trylock, pthread_rwlock_timedrdlock, pthread_rwlock_timedwrlock
// pthread_condattr_init, pthread_condattr_destroy, pthread_condattr_getpshared, pthread_condattr_setpshared
// pthread_mutexattr_getpshared, pthread_mutexattr_setpshared, pthread_mutexattr_getprotocol
// pthread_mutexattr_setprotocol, pthread_mutexattr_getrobust, pthread_mutexattr_setrobust
// pthread_barrierattr_init, pthread_barrierattr_destroy, pthread_barrierattr_getpshared, pthread_barrierattr_setpshared
// pthread_rwlockattr_init, pthread_rwlockattr_destroy, pthread_rwlockattr_getpshared, pthread_rwlockattr_setpshared
// Use process-private locks with the default protocol and robustness.
// Setting a condition variable clock to CLOCK_MONOTONIC did not round-trip.
// Threaded builds only
//   pthread_create, pthread_join, pthread_cond_wait, pthread_cond_timedwait
//   pthread_timedjoin_np, pthread_tryjoin_np, pthread_detach
//   Use join for reliable cleanup. A detached stack may still be live at exit.
//   pthread_exit, pthread_cancel, pthread_testcancel
//   pthread_setcancelstate, pthread_setcanceltype, pthread_cleanup_push, pthread_cleanup_pop
//   Cancellation starts enabled and deferred. Sleep, stdin reads, sigwait,
//   condition waits, sem_wait and blocking joins can observe a request.
//   Use pthread_testcancel in compute loops. Mutex lock is not a cancellation point.
//   Cleanup handlers run last-in, first-out. Join receives PTHREAD_CANCELED.
//   Only PTHREAD_CANCEL_DEFERRED is supported. PTHREAD_CANCEL_ASYNCHRONOUS
//   is a compile error. Selecting it at runtime returns ENOTSUP.

#include <sched.h>
// sched_yield

// Clang defines _REENTRANT when the runner builds with -pthread. Both targets
// accept <semaphore.h>, but only the threaded runtime supplies these sem_*
// functions. Guard calls the same way. Defining the macro cannot enable threads.
#ifdef _REENTRANT
#include <semaphore.h>
// Unnamed semaphores shared within this program
//   sem_init, sem_post, sem_getvalue, sem_trywait, sem_wait, sem_destroy
//   sem_timedwait
#endif // _REENTRANT

// WebAssembly

#include <wasi/api.h>
// __wasi_random_get, __wasi_clock_time_get
// __wasi_args_sizes_get, __wasi_args_get, __wasi_environ_sizes_get, __wasi_environ_get
// __wasi_clock_res_get, __wasi_sched_yield, __wasi_fd_prestat_get, __wasi_fd_prestat_dir_name
// __wasi_fd_fdstat_get, __wasi_fd_advise, __wasi_fd_allocate, __wasi_fd_filestat_get
// __wasi_fd_filestat_set_size, __wasi_fd_tell, __wasi_fd_seek, __wasi_fd_read, __wasi_fd_write
// __wasi_fd_pread, __wasi_fd_pwrite, __wasi_fd_readdir, __wasi_fd_sync, __wasi_fd_datasync
// __wasi_fd_close, __wasi_path_create_directory, __wasi_path_remove_directory
// __wasi_path_open, __wasi_path_filestat_get, __wasi_path_link, __wasi_path_rename
// __wasi_path_unlink_file, __wasi_path_symlink, __wasi_path_readlink
// __wasi_fd_filestat_set_times, __wasi_path_filestat_set_times

#include <wasm_simd128.h>
// Baseline SIMD128 is enabled throughout the program. No target attribute needed.
// Append a suffix to the prefix above it. For example, wasm_i32x4_add.
// wasm_v128_
//   load, load8_splat, load16_splat, load32_splat, load64_splat, load32_zero, load64_zero
//   load8_lane, load16_lane, load32_lane, load64_lane, store, store8_lane, store16_lane
//   store32_lane, store64_lane, not, and, or, xor, andnot, any_true, bitselect
// wasm_i16x8_
//   load8x8, make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt
//   le, ge, abs, neg, all_true, bitmask, shl, shr, add, add_sat, sub, sub_sat, mul, min
//   max, narrow_i32x4, extend_low_i8x16, extend_high_i8x16, extadd_pairwise_i8x16
//   extmul_low_i8x16, extmul_high_i8x16, q15mulr_sat, shuffle
// wasm_u16x8_
//   load8x8, make, const, const_splat, splat, extract_lane, replace_lane, lt, gt, le, ge
//   shr, add_sat, sub_sat, min, max, avgr, narrow_i32x4, extend_low_u8x16
//   extend_high_u8x16, extadd_pairwise_u8x16, extmul_low_u8x16, extmul_high_u8x16
// wasm_i32x4_
//   load16x4, make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt
//   le, ge, abs, neg, all_true, bitmask, shl, shr, add, sub, mul, min, max, dot_i16x8
//   trunc_sat_f32x4, trunc_sat_f64x2_zero, extend_low_i16x8, extend_high_i16x8
//   extadd_pairwise_i16x8, extmul_low_i16x8, extmul_high_i16x8, shuffle
// wasm_u32x4_
//   load16x4, make, const, const_splat, splat, extract_lane, replace_lane, lt, gt, le, ge
//   shr, min, max, trunc_sat_f32x4, trunc_sat_f64x2_zero, extend_low_u16x8
//   extend_high_u16x8, extadd_pairwise_u16x8, extmul_low_u16x8, extmul_high_u16x8
// wasm_i64x2_
//   load32x2, make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt
//   le, ge, abs, neg, all_true, bitmask, shl, shr, add, sub, mul, extend_low_i32x4
//   extend_high_i32x4, extmul_low_i32x4, extmul_high_i32x4, shuffle
// wasm_u64x2_
//   load32x2, make, const, const_splat, splat, extract_lane, replace_lane, shr
//   extend_low_u32x4, extend_high_u32x4, extmul_low_u32x4, extmul_high_u32x4
// wasm_i8x16_
//   make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt, le, ge
//   abs, neg, all_true, bitmask, popcnt, shl, shr, add, add_sat, sub, sub_sat, min, max
//   swizzle, narrow_i16x8, shuffle
// wasm_u8x16_
//   make, const, const_splat, splat, extract_lane, replace_lane, lt, gt, le, ge, shr
//   add_sat, sub_sat, min, max, avgr, narrow_i16x8
// wasm_f32x4_
//   make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt, le, ge
//   abs, neg, sqrt, ceil, floor, trunc, nearest, add, sub, mul, div, min, max, pmin, pmax
//   convert_i32x4, convert_u32x4, demote_f64x2_zero
// wasm_f64x2_
//   make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt, le, ge
//   abs, neg, sqrt, ceil, floor, trunc, nearest, add, sub, mul, div, min, max, pmin, pmax
//   convert_low_i32x4, convert_low_u32x4, promote_low_f32x4

#endif // PLAYGROUND_HEADERS_H

#ifdef PLAYGROUND_HEADERS_H
int main(void) { return 0; }
#endif
`,
);
add(
  "cpp",
  "Headers",
  "Supports",
  { output: /^$/ },
  String.raw`// C++23 in the WebAssembly playground (Clang 22.1.6, wasm32 WASI)
// Find the type or function you need and copy its #include into your program.
// The notes describe supported uses. Some overloads may have additional limits.
//
// Platform
//   Clang compiles one source file with -O0, debug information and _GNU_SOURCE.
//   Supported POSIX functions such as getline need no extra feature macro.
//   Pointers, size_t, int and long are 32 bits. long long is 64 bits.
//   Both builds enable SIMD128, AddressSanitizer and UndefinedBehaviorSanitizer.
//   C++ exceptions work in both builds. A catch block cannot handle a Wasm
//   trap or a fatal sanitizer report.
//   This reference targets C++23, the default. The toolbar also offers C++11,
//   C++14, C++17, C++20 and a C++26 preview. Legacy declarations can warn.
//   Select C++17 for result_of_t and shared_ptr::unique().
//
// Arguments, streams and files
//   Use int main(int argc, char **argv). argv[0] is "program.wasm".
//   The Arguments field supplies UTF-8 strings. Empty arguments are valid.
//   The editor sends UTF-8 to stdin and adds one newline per submission.
//   Flush a prompt before reading. Without interactive input, reads return EOF.
//   The working directory starts at / with /tmp available. The environment
//   starts empty. Use #include "path.h" for project headers. Only main is
//   compiled as a translation unit. Each exercise has its own files, shared
//   across languages. Examples have separate temporary files.
//   Programs have no access to host files, network sockets, subprocesses or host signals.
//
// Program memory
//   At startup the runner tries a 512 MiB RAM limit, then 256 MiB and 128 MiB if
//   reservation fails. Once user code starts, the runner never retries it.
//   Main has a 32 MiB stack at every limit. Each child defaults to 2 MiB.
//   Threaded runs reserve a separate 2 MiB signal stack before main.
//   The signal worker uses none of the configured child slots.
//   Stacks and the shared heap use the same linear memory. Each configured
//   child slot reserves another 128 KiB even when idle. AddressSanitizer
//   reserves 1/8 of the limit plus 6 MiB. Freed user blocks stay quarantined
//   until exit. With eight default children, the heap, globals and other data
//   have at most 391, 167 or 55 MiB at the three limits respectively.
//
// Browser runner
//   Threads and interactive stdin require cross-origin isolation and shared
//   Wasm memory. Configure 0 to 64 child workers. Zero disables threading.
//   CPU queries report the configured child limit (8 by default), excluding
//   main. Busy workers still count. Single-threaded builds report 1.
//   A spawn can fail earlier if memory is low. Join workers before main exits.
//   The runner checks some lock errors and deadlocks. It cannot detect data races.
//   One job runs at a time. Interrupt sends SIGINT. Force kill sends SIGKILL
//   directly from the page, even if a handler is stuck. It ends the program
//   and its threads, drops unsaved file changes and keeps cached builds.
//   Compile shows the original build time on a cache hit. Run includes time
//   waiting for input. Both times appear on the Build and Output tabs.
//   There is no compile or run deadline and no fixed stdin or output size cap.
//   Queued input and displayed output consume browser memory.
//   Up to 8 builds share a 24 MiB cache. Changing the language standard
//   or project files requires a matching build. Arguments and stdin can change.
//   The compiler worker expires after 5 idle minutes by default.

#ifndef PLAYGROUND_HEADERS_HPP
#define PLAYGROUND_HEADERS_HPP

// Containers and views
// Names in the C++ sections belong to std unless a nested namespace is shown.

#include <version>
// Library feature-test macros, including __cpp_lib_ranges and __cpp_lib_expected
// Legacy headers <ccomplex>, <ciso646>, <cstdalign>, <cstdbool> and <ctgmath>
// can produce deprecation warnings. Use <complex>, <cmath> and <version>.

#include <array>
// array<T, N>  data, at, begin, end
// operator[], front, back, size, max_size, empty, fill, swap, get, to_array
// Iteration for array, vector, deque, list, map, set, flat_map and flat_set
// includes begin, end, cbegin, cend, rbegin, rend, crbegin, crend.

#include <vector>
// vector<T>  reserve, capacity, resize, size, empty, clear, data, at, front, back
//            push_back, emplace_back, pop_back, insert, erase, begin, end
// operator[], max_size, shrink_to_fit, get_allocator, swap
// assign, assign_range, insert_range, append_range, emplace, erase_if

#include <deque>
// deque<T>  push_front, push_back, pop_front, pop_back, front, back, empty
// assign, assign_range, insert, insert_range, emplace, emplace_front, emplace_back
// append_range, prepend_range, erase, erase_if, clear, swap, resize, shrink_to_fit
// size, max_size, get_allocator, at, operator[]

#include <list>
// list<T>  push_front, push_back, front, back, sort, unique, size
// assign, assign_range, insert, insert_range, emplace, emplace_front, emplace_back
// append_range, prepend_range, erase, erase_if, clear, swap, resize, empty, max_size
// get_allocator, pop_front, pop_back, splice, reverse, merge, remove, remove_if

#include <forward_list>
// forward_list<T>  push_front, front, begin, insert_after, reverse
// assign, assign_range, prepend_range, before_begin, cbefore_begin, end, cbegin, cend
// emplace_after, emplace_front, insert_range_after, erase_after, pop_front, empty
// get_allocator, max_size, clear, resize, swap, splice_after, sort, unique, merge, remove, remove_if

#include <queue>
// queue<T>  push, emplace, pop, front, back, size
// priority_queue<T>  push, pop, top
// Both queues support emplace, push_range, size, empty, swap.

#include <stack>
// stack<T>  push, emplace, pop, top, size, empty

#include <map>
// map<K, V>  insert, emplace, operator[], at, find, end, contains, erase, size, clear, empty
// at throws out_of_range for a missing key.
// multimap also supports the shared associative container operations below.
// map, unordered_map and flat_map support try_emplace, insert_or_assign, operator[] and at.
// All the maps and sets below (including the multi variants) support
// insert, insert_range, emplace, emplace_hint, begin, end, cbegin, cend, find,
// count, contains, equal_range, erase, clear, empty, size, max_size and swap.
// Ordered containers also provide lower_bound, upper_bound, key_comp and value_comp.
// The node-based containers support get_allocator, extract(key) and merge.

#include <unordered_map>
// unordered_map<K, V>  insert, emplace, operator[], at, find, end, contains, erase, size, clear, empty
// unordered_multimap. Unordered maps and sets support bucket, bucket_count,
// max_bucket_count, bucket_size, load_factor, max_load_factor, key_eq, hash_function, reserve, rehash.

#include <set>
// set<K>  insert, emplace, begin, end, find, contains, erase, size, clear, empty
// multiset

#include <unordered_set>
// unordered_set<K>  insert, emplace, end, find, contains, erase, size, clear, empty
// unordered_multiset

#include <flat_map>
// flat_map<K, V>  insert, at
// keys, values, extract and replace. Insertion can invalidate references to existing elements.

#include <flat_set>
// flat_set<K>  insert, contains
// extract and replace

#include <span>
// span<T>  begin, end, size, front, back, first, last, subspan, operator[]
// rbegin, rend, empty, data, size_bytes, as_bytes, as_writable_bytes

#include <mdspan>
// mdspan over a 2D array, with multidimensional operator[]
// rank, rank_dynamic, extent, static_extent, empty, size, data_handle, stride
// is_unique, is_strided, is_exhaustive, mapping, extents, accessor
// extents::extent, mapping::required_span_size, default_accessor::access

#include <initializer_list>
// initializer_list<T>  begin, size

// Algorithms and numeric operations

#include <algorithm>
// Legacy algorithm random_shuffle
// sort, stable_sort, is_sorted, reverse, copy, fill, transform, equal
// find, count, all_of, any_of, none_of, binary_search, lower_bound, upper_bound
// min, max, min_element, max_element, clamp, ranges::sort
// for_each, for_each_n, count_if, find_if, find_if_not, find_end, find_first_of
// adjacent_find, search, search_n, mismatch, is_permutation, copy_if, copy_n
// copy_backward, move, move_backward, iter_swap, swap_ranges, fill_n, generate, generate_n
// replace, replace_if, replace_copy, replace_copy_if, remove, remove_if, remove_copy
// remove_copy_if, unique, unique_copy, reverse_copy, rotate, rotate_copy, shift_left, shift_right
// sample, shuffle, partition, partition_copy, stable_partition, is_partitioned, partition_point
// is_sorted_until, equal_range, partial_sort, partial_sort_copy, nth_element, merge, inplace_merge
// includes, set_union, set_intersection, set_difference, set_symmetric_difference
// make_heap, push_heap, pop_heap, sort_heap, is_heap, is_heap_until, minmax, minmax_element
// lexicographical_compare, lexicographical_compare_three_way, next_permutation, prev_permutation
// ranges::contains, ranges::contains_subrange, ranges::starts_with, ranges::ends_with

#include <execution>
// std::execution::seq, unseq, par, par_unseq
// sequenced_policy, unsequenced_policy, parallel_policy, parallel_unsequenced_policy
// std::is_execution_policy, std::is_execution_policy_v
// The bundled libc++ uses a serial backend even in threaded builds.
// Tested with sort, transform, for_each and reduce. Use thread or jthread
// for actual workers. An exception escaping a policy callback can terminate the program.

#include <iterator>
// back_inserter, distance, next, prev
// advance, inserter, make_reverse_iterator, make_move_iterator, size, ssize, empty, data
// front_inserter, counted_iterator, reverse_iterator, move_iterator
// istream_iterator, ostream_iterator, istreambuf_iterator, ostreambuf_iterator
// contiguous_iterator, random_access_iterator, bidirectional_iterator, forward_iterator
// input_iterator, output_iterator, indirectly_readable, indirectly_writable
// sentinel_for, sized_sentinel_for, sortable, permutable, indirectly_swappable
// begin, end, cbegin, cend, rbegin, rend, crbegin, crend

#include <ranges>
// views::filter, views::transform, views::take
// views::all, views::single, views::iota, views::repeat, views::drop, views::reverse, views::zip
// ranges::to, ranges::size, ranges::distance
// views::empty, views::counted, views::take_while, views::drop_while, views::common
// views::as_rvalue, views::split, views::lazy_split, views::join, views::join_with
// views::chunk_by, views::adjacent, views::pairwise, views::adjacent_transform
// views::pairwise_transform, views::zip_transform, views::keys, views::values
// views::elements, views::istream
// In namespace ranges
//   begin, end, cbegin, cend, rbegin, rend, crbegin, crend, data, cdata, ssize, empty
//   advance, next, prev, iter_move, iter_swap, swap, subrange
//   range, view, borrowed_range, input_range, output_range, forward_range
//   bidirectional_range, random_access_range, contiguous_range, common_range
//   sized_range, viewable_range

#include <numeric>
// accumulate, inner_product, iota, gcd, lcm, midpoint
// reduce, transform_reduce, partial_sum, adjacent_difference, inclusive_scan, exclusive_scan
// transform_inclusive_scan, transform_exclusive_scan

#include <functional>
// Legacy adapters include unary_function, binary_function, bind1st, bind2nd, ptr_fun,
// mem_fun, mem_fun_ref, not1, not2 and the old function object typedefs
// function, invoke, ref, reference_wrapper::get, identity
// Calling an empty function throws bad_function_call.
// invoke_r, cref, plus, equal_to, bind, bind_front, bind_back, not_fn
// minus, multiplies, divides, modulus, negate, bit_and, bit_or, bit_xor, bit_not
// logical_and, logical_or, logical_not, not_equal_to, less, greater, less_equal, greater_equal
// function::swap, target_type, target, default_searcher, boyer_moore_searcher, boyer_moore_horspool_searcher
// mem_fn worked with a data member. Using &vector<int>::size triggered a compiler assertion.

#include <bit>
// bit_cast, byteswap, popcount, has_single_bit, bit_width, bit_floor, bit_ceil, rotl, rotr
// countl_one, countl_zero, countr_one, countr_zero, endian::native

#include <bitset>
// bitset<N>  set, flip, reset, test, count, none, to_ulong
// operator[], size, any, all, to_ullong, to_string
// to_ulong throws overflow_error if the value needs more than 32 bits.

#include <complex>
// complex<double>, abs
// real, imag, norm, arg, conj, proj, polar, sqrt, pow, exp, log, log10
// sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, asinh, acosh, atanh

#include <numbers>
// numbers::pi
// numbers::e, log2e, log10e, inv_pi, inv_sqrtpi, ln2, ln10, sqrt2, sqrt3, inv_sqrt3, egamma, phi

#include <limits>
// numeric_limits<int>::max
// numeric_limits<float>  min, max, lowest, epsilon, denorm_min, round_error
// infinity, quiet_NaN, signaling_NaN

#include <ratio>
// ratio<N, D>::num
// den, ratio_add, ratio_subtract, ratio_multiply, ratio_divide, ratio_equal,
// ratio_not_equal, ratio_less, ratio_less_equal, ratio_greater, ratio_greater_equal

#include <valarray>
// valarray<T>  sum, min, max, size
// operator[], shift, cshift, apply, swap, resize

#include <random>
// random_device, mt19937, uniform_int_distribution<int> with operator()
// random_device::entropy, seed_seq::size, param, generate, generate_canonical
// Engines with seed, discard, operator(), min and max
//   default_random_engine, minstd_rand0, minstd_rand, mt19937, mt19937_64
//   ranlux24_base, ranlux48_base, ranlux24, ranlux48, knuth_b, independent_bits_engine
// Distributions with param, reset, operator(), min and max
//   uniform_int_distribution, uniform_real_distribution, bernoulli_distribution
//   binomial_distribution, geometric_distribution, negative_binomial_distribution
//   poisson_distribution, exponential_distribution, gamma_distribution, weibull_distribution
//   extreme_value_distribution, normal_distribution, lognormal_distribution, chi_squared_distribution
//   cauchy_distribution, fisher_f_distribution, student_t_distribution, discrete_distribution
//   piecewise_constant_distribution, piecewise_linear_distribution

// Strings, formatting and pattern matching

#include <string>
// string  append, push_back, insert, erase, replace, at, length, size, c_str, data
//         find, substr, contains
// assign, assign_range, append_range, insert_range, replace_with_range, operator+=
// pop_back, clear, resize, resize_and_overwrite, reserve, capacity, shrink_to_fit, max_size
// empty, get_allocator, operator[], front, back, copy, swap, starts_with, ends_with
// begin, end, cbegin, cend, rbegin, rend, crbegin, crend
// compare, rfind, find_first_of, find_last_of, find_first_not_of, find_last_not_of
// Free functions include erase, erase_if, getline, to_string, to_wstring.
// Long double works with stold, to_string, to_wstring and string streams.
// stoi, stol, stoll, stoul, stoull, stof, stod and stold throw invalid_argument
// if no number can be read and out_of_range if the result is out of range.
// string::at and wstring::at throw out_of_range for an invalid index, as
// does string::substr for a position past size(). reserve can throw length_error.
// Use from_chars for a checked conversion without exceptions.

#include <string_view>
// string_view  starts_with, ends_with, contains, find, substr, remove_prefix
//              remove_suffix, front, back, size
// at and substr use the same out_of_range checks as string.
// length, max_size, empty, operator[], at, data, copy, swap, compare, rfind
// begin, end, cbegin, cend, rbegin, rend, crbegin, crend
// find_first_of, find_last_of, find_first_not_of, find_last_not_of

#include <charconv>
// to_chars, from_chars for integer and floating-point values

#include <format>
// format, format_to
// formatted_size, format_to_n, make_format_args, vformat, vformat_to
// vformat throws format_error for an invalid runtime format string.

#include <print>
// print, println

#include <locale>
// locale::classic, locale::name, isalpha with a locale
// use_facet throws bad_cast if the requested facet is missing.
// has_facet, use_facet, ctype<char>::toupper, tolower, isdigit, isspace, isupper
// islower, isxdigit, isalnum, isprint, isgraph, iscntrl, isblank, ispunct

#include <codecvt>
// Legacy conversions with codecvt_utf8, codecvt_utf16, codecvt_utf8_utf16
// and wstring_convert::from_bytes, to_bytes, converted. Deprecated in C++17.
// With the default error handling, invalid UTF-8 in from_bytes throws range_error.

#include <regex>
// regex, regex_match, regex_search, regex_replace
// An invalid pattern throws regex_error.

// Streams and virtual files

#include <iosfwd>
// Forward declarations of the standard stream types.

#include <syncstream>
// basic_syncbuf, syncbuf, wsyncbuf  emit, get_wrapped, get_allocator, set_emit_on_sync, swap
// basic_osyncstream, osyncstream, wosyncstream  emit, get_wrapped, rdbuf
// Buffer output until emit() or destruction. Use synchronized streams for
// every writer to the same destination buffer to keep records together.
// No std::emit_on_flush, std::noemit_on_flush or std::flush_emit manipulators.

#include <iostream>
// cin, cout, cerr, operator>>, operator<<, endl

#include <iomanip>
// setw, setfill, hex
// setbase, setprecision, quoted, dec, oct, fixed, scientific, hexfloat, defaultfloat
// boolalpha, noboolalpha, ws, flush
// put_time, get_time, setiosflags, resetiosflags, left, right, internal
// showbase, noshowbase, showpoint, noshowpoint, showpos, noshowpos
// uppercase, nouppercase, unitbuf, nounitbuf, skipws, noskipws, ends

#include <ios>
// good, fail, bad, clear, eof on stream objects
// rdstate, setstate, exceptions (get or set the mask), flags, setf, unsetf, copyfmt
// width, precision, fill, tie, rdbuf, imbue, getloc, widen, narrow, xalloc, iword, pword
// By default, check the stream state after a failed read or open.
// With exceptions(ios_base::failbit), invalid integer input or opening a
// missing file for reading throws ios_base::failure with code io_errc::stream.

#include <istream>
// get, read, gcount, peek, ignore, unget, putback, seekg, tellg, operator>>
// getline, readsome, sync
// On a file stream, unget immediately after reading. Calling tellg in
// between can discard the putback area.

#include <ostream>
// put, write, flush, seekp, tellp, operator<<

#include <sstream>
// stringstream, istringstream, ostringstream, str, stringbuf
// view on string streams and stringbuf

#include <strstream>
// Legacy istrstream, ostrstream and strstream. Output supports pcount,
// str and freeze. Prefer <sstream> for new code.

#include <streambuf>
// sputc, sgetc, sbumpc on a string buffer
// in_avail, snextc, sungetc, sgetn, sputbackc, sputn, pubsync, pubseekpos
// pubseekoff, pubimbue, getloc

#include <fstream>
// ifstream, ofstream, fstream  open, is_open, close with relative paths
// Binary, append and combined read/write modes work.
// fstream::rdbuf, swap, filebuf::open, is_open, sputc, close

#include <filesystem>
// Names below belong to std::filesystem.
// path
//   assign, append, concat, operator/, operator/=, operator+=, clear, swap
//   make_preferred, remove_filename, replace_filename, replace_extension
//   native, c_str, string, wstring, u8string, u16string, u32string
//   generic_string, generic_wstring, generic_u8string, generic_u16string, generic_u32string
//   compare, begin, end, empty, is_absolute, is_relative
//   root_name, root_directory, root_path, relative_path, parent_path, filename,
//   stem, extension and the corresponding has_... queries
//   lexically_normal, lexically_relative, lexically_proximate
// Free functions
//   hash_value, swap, u8path (deprecated), current_path (get and set), absolute
//   canonical, weakly_canonical, relative, proximate
//   create_directory, create_directories, rename, remove, remove_all, resize_file
//   copy (recursive, copy_symlinks, create_hard_links), copy_file, create_hard_link
//   hard_link_count, create_symlink, create_directory_symlink, read_symlink, copy_symlink
//   exists, equivalent, file_size, is_empty, status, status_known, symlink_status
//   is_regular_file, is_directory, is_symlink, is_other, is_block_file,
//   is_character_file, is_fifo, is_socket. The virtual tree contains files,
//   directories and symbolic links. Links cannot leave the virtual root.
//   last_write_time (get and set), permissions, space, temp_directory_path (/tmp)
// file_status  type, permissions (changing the object only)
// directory_entry
//   assign, replace_filename, refresh, path, exists, file_size, last_write_time, hard_link_count
//   status, symlink_status and the file type queries above
// directory_iterator and recursive_directory_iterator
//   begin, end, operator*, operator->, operator++, increment
//   The recursive iterator adds depth, options, pop, recursion_pending, disable_recursion_pending
// Errors and limits
//   Catch std::filesystem::filesystem_error for failed operations. Use code(),
//   path1(), path2() and what() to inspect the error. This works in workers too.
//   If the destination already exists, copy_file(src, dst) throws. Passing
//   std::error_code ec as a third argument returns false and sets ec.
//   copy_options::skip_existing skips the copy without an error.
//   copy_options::overwrite_existing replaces contents and mode.
//   copy_options::update_existing copies only when the source is newer.
//   A new copy starts at 0666. Use permissions() to change it after creation.
//   Permission changes update metadata only. There are no users or access checks.
//   space reports the 512 MiB virtual file quota. Hard links share storage.
//   Browser memory may run out sooner. Path lookup follows at most 40 symbolic links.

// Values, memory and exceptions

#include <optional>
// optional<T>  has_value, value, value_or, emplace, reset, operator*
// make_optional, swap, transform, and_then, or_else
// value() throws bad_optional_access when the optional is empty.

#include <expected>
// expected<T, E>  value
// unexpected, has_value, error, value_or, operator*, swap, emplace
// and_then, or_else, transform, transform_error, bad_expected_access::error

#include <variant>
// variant, get, get_if, holds_alternative, visit
// index, emplace, valueless_by_exception, swap, bad_variant_access

#include <any>
// any, any_cast, type, has_value, reset
// make_any, emplace, swap, bad_any_cast

#include <tuple>
// tuple, make_tuple, get, tie, apply
// tuple_cat, make_from_tuple, forward_as_tuple

#include <utility>
// make_pair, swap, exchange
// as_const, in_range, cmp_equal, cmp_not_equal, cmp_less, cmp_greater
// forward, forward_like, move_if_noexcept, declval, to_underlying
// make_integer_sequence, make_index_sequence, index_sequence_for, integer_sequence::size
// cmp_less_equal, cmp_greater_equal

#include <compare>
// is_lt with a three-way comparison result
// is_eq, is_neq, is_gt, is_gteq, is_lteq
// strong_order, weak_order, partial_order, compare_three_way
// three_way_comparable, three_way_comparable_with

#include <concepts>
// integral<T>
// same_as, derived_from, convertible_to, common_reference_with, common_with
// signed_integral, unsigned_integral, floating_point, assignable_from, swappable, swappable_with
// destructible, constructible_from, default_initializable, move_constructible, copy_constructible
// equality_comparable, equality_comparable_with, totally_ordered, totally_ordered_with
// movable, copyable, semiregular, regular, invocable, regular_invocable, predicate
// relation, equivalence_relation, strict_weak_order

#include <type_traits>
// result_of and is_literal_type are available through C++17.
// Use C++14 or C++17 for result_of_t and C++17 for is_literal_type_v.
// In C++20 and later, use invoke_result_t for the result of a call.
// is_integral_v<T>
// Use the _v suffix for a trait value and _t for the type from a transformation.
// is_void, is_null_pointer, is_integral, is_floating_point, is_array, is_bounded_array
// is_unbounded_array, is_enum, is_scoped_enum, is_union, is_class, is_function
// is_pointer, is_lvalue_reference, is_rvalue_reference, is_member_object_pointer
// is_member_function_pointer, is_member_pointer, is_fundamental, is_arithmetic
// is_scalar, is_object, is_compound, is_reference, is_const, is_volatile, is_trivial
// is_trivially_copyable, is_standard_layout, is_empty, is_polymorphic, is_abstract
// is_final, is_aggregate, is_signed, is_unsigned, is_implicit_lifetime
// has_unique_object_representations, has_virtual_destructor
// is_constructible, is_default_constructible, is_copy_constructible, is_move_constructible
// is_assignable, is_copy_assignable, is_move_assignable, is_destructible
// These eight also work with is_trivially_ and is_nothrow_ prefixes.
// is_same, is_base_of, is_convertible, is_swappable, is_swappable_with, is_invocable, is_invocable_r
// is_nothrow_convertible, is_nothrow_swappable, is_nothrow_swappable_with
// is_nothrow_invocable, is_nothrow_invocable_r, is_constant_evaluated(), rank, extent, alignment_of
// add_const, add_volatile, add_cv, add_pointer, add_lvalue_reference, add_rvalue_reference
// remove_const, remove_volatile, remove_cv, remove_cvref, remove_pointer, remove_reference
// remove_extent, remove_all_extents, make_unsigned, make_signed, decay, underlying_type
// type_identity, void_t, enable_if, conditional, invoke_result, common_type, common_reference
// true_type, false_type, conjunction, disjunction, negation

#include <typeinfo>
// typeid, type_info comparisons
// type_info::name, hash_code, before
// Failed dynamic_cast to a reference throws bad_cast. For a polymorphic
// type, typeid(*p) throws bad_typeid if p is null.

#include <typeindex>
// type_index constructed from typeid
// type_index::name, hash_code

#include <source_location>
// source_location::current, line
// file_name, function_name, column

#include <coroutine>
// noop_coroutine, resume
// address, done, destroy on the no-op handle
// suspend_never::await_ready, suspend_always::await_ready

#include <memory>
// Legacy support includes auto_ptr, raw_storage_iterator, get_temporary_buffer
// and return_temporary_buffer. shared_ptr::unique is available through C++17.
// make_unique, make_shared, construct_at, destroy_at
// unique_ptr and shared_ptr  operator*, reset
// shared_ptr::get, weak_ptr::lock, weak_ptr::expired
// Constructing shared_ptr from an expired weak_ptr throws bad_weak_ptr.
// make_unique_for_overwrite, make_shared_for_overwrite, static_pointer_cast
// unique_ptr::get, get_deleter, release, shared_ptr::use_count
// weak_ptr::owner_before, use_count, reset, addressof, to_address
// allocator::allocate, deallocate, uninitialized_fill_n, destroy_n

#include <memory_resource>
// pmr::monotonic_buffer_resource with pmr::vector
// pmr::get_default_resource, pmr::new_delete_resource, memory_resource::is_equal
// monotonic_buffer_resource  allocate, deallocate, upstream_resource, release
// Allocating from pmr::null_memory_resource() throws bad_alloc.

#include <scoped_allocator>
// scoped_allocator_adaptor  allocate, deallocate

#include <new>
// Global operator new and operator delete
// An oversized allocation throws bad_alloc. The nothrow form returns nullptr.
// launder

#include <exception>
// Legacy uncaught_exception is available. get_unexpected and set_unexpected
// are available through C++20. C++23 uses unexpected<E> from <expected>.
// current_exception, exception::what
// uncaught_exceptions
// make_exception_ptr, rethrow_exception
// Both builds support typed catches, rethrow and destructor cleanup.
// Catch exceptions inside each worker. Use a promise to pass one to its caller.

#include <stdexcept>
// runtime_error and catching out_of_range from vector::at
// logic_error, invalid_argument, domain_error, length_error, range_error, overflow_error, underflow_error

#include <system_error>
// make_error_code, error_code::value, error_code::message, system_error::code
// generic_category, system_category, error_category::name, make_error_condition
// error_code::category, default_error_condition, assign, clear

// Clocks and concurrency

#include <chrono>
// chrono::steady_clock::now, chrono::system_clock::now, chrono::system_clock::to_time_t
// chrono::duration_cast, duration::count, year_month_day::ok
// chrono::system_clock::from_time_t, time_point_cast, time_since_epoch, abs, floor, round, ceil
// year_month_day::year, month, day, year::is_leap, weekday, sys_days
// hh_mm_ss::hours, minutes, seconds, is_negative

#include <atomic>
// atomic<int>  load, store, exchange, fetch_add, fetch_sub, compare_exchange_strong, notify_all
// is_lock_free, compare_exchange_weak, fetch_and, fetch_or, fetch_xor, wait, notify_one
// atomic_flag  test_and_set, test, clear, wait, notify_one, notify_all
// atomic_ref<int>  fetch_add, load on aligned data
// atomic_thread_fence, atomic_signal_fence
// Wait tests used a value that was already different.

#include <thread>
// this_thread::get_id, this_thread::yield, this_thread::sleep_for, this_thread::sleep_until
// thread::hardware_concurrency returns the configured child worker limit
// (8 by default, excluding main) or 1 in single-threaded builds.
// thread::joinable, get_id, swap
// join or detach on a default-constructed thread throws system_error
// with errc::invalid_argument. Destroying a joinable thread calls terminate().
// Construction throws system_error with errc::not_supported when threading
// is disabled or errc::resource_unavailable_try_again at the worker limit.
// Threaded builds only
//   thread construction and join, jthread construction and request_stop
//   Join before program exit to let the worker finish releasing its stack.
//   jthread::get_stop_source, get_stop_token, get_id, joinable, join
//   A jthread needs C++20 or later. Have the worker check stop_requested()
//   on its stop token. A stop request alone cannot interrupt a running loop.
// A returning worker runs its thread_local destructors before join returns.
// On normal exit, main runs its thread_local destructors before atexit handlers.

#include <stop_token>
// stop_source::get_token, stop_source::request_stop, stop_callback
// stop_source::stop_possible, stop_source::stop_requested
// stop_token::stop_possible, stop_token::stop_requested

#include <mutex>
// mutex::lock, try_lock, unlock, lock_guard, unique_lock, scoped_lock, call_once
// lock, try_lock on multiple mutexes
// unique_lock  owns_lock, mutex, lock, try_lock, unlock, release
// lock() without an associated mutex throws system_error (operation_not_permitted).
// If the initializer throws, the next call_once with that flag can retry it.
// timed_mutex::try_lock_for, recursive_timed_mutex::try_lock_until when uncontended
// Use a threaded build for recursive_mutex. A second try_lock by the
// owning thread failed on the single-threaded target.

#include <shared_mutex>
// shared_mutex::lock_shared, unlock_shared, shared_lock
// shared_mutex  lock, try_lock, unlock, try_lock_shared
// shared_lock  lock, try_lock, unlock, owns_lock, mutex
// shared_timed_mutex::try_lock_shared_for when uncontended

#include <condition_variable>
// condition_variable::notify_one, notify_all, wait with an already satisfied predicate
// wait_for, wait_until with an already satisfied predicate
// condition_variable_any  notify_one, notify_all, wait with an already satisfied predicate

#include <future>
// promise::get_future, set_value, future::wait, get, async with launch::deferred
// future  valid, share, wait_for, wait_until
// shared_future  valid, wait, wait_for, wait_until, get
// packaged_task  get_future, valid, operator(), reset
// promise<int> and promise<void> support set_exception(current_exception()).
// future::get rethrows the stored exception, even after the worker exits.
// Repeating get_future throws future_error (future_already_retrieved).
// Setting a result twice throws future_error (promise_already_satisfied).
// If the promise is destroyed without a result, get throws future_error
// (broken_promise).
// Exceptions from packaged_task and async reach the caller through get().
// shared_future::get rethrows the stored exception on each call.
// launch::async requires a threaded build. Otherwise it throws system_error.

#include <barrier>
// barrier::arrive_and_wait with one participant
// arrive, wait, arrive_and_drop with one participant

#include <latch>
// latch::count_down, try_wait, wait
// arrive_and_wait, max

#include <semaphore>
// binary_semaphore::release, try_acquire
// counting_semaphore  acquire, release, try_acquire_for, try_acquire_until, max

// C library wrappers in the std namespace

#include <cerrno>
// errno and EINVAL

#include <cstdarg>
// va_list and the va_start, va_arg, va_copy, va_end macros

#include <cassert>
// assert macro

#include <csetjmp>
// std::jmp_buf, std::longjmp and the setjmp macro. Stay in the same thread
// and never jump across a nontrivial destructor or into a returned function.

#include <cstddef>
// size_t

#include <cstdint>
// uint32_t

#include <cinttypes>
// imaxabs, imaxdiv, strtoimax, strtoumax, wcstoimax, wcstoumax

#include <climits>
// INT_MAX

#include <cfloat>
// FLT_MAX

#include <cstdio>
// fclose, fflush, setbuf, setvbuf, fprintf, fscanf, snprintf, sprintf, sscanf, vfprintf
// vfscanf, vsscanf, vsnprintf, vsprintf, fgetc, fgets, fputc, fputs, getc, putc, ungetc
// fread, fwrite, fgetpos, fseek, fsetpos, ftell, rewind, clearerr, feof, ferror, perror
// fopen, freopen, remove, rename, getchar, scanf, vscanf, printf, putchar, puts, vprintf
// tmpfile, tmpnam

#include <cstdlib>
// atof, atoi, atol, atoll, strtod, strtof, strtold, strtol, strtoll, strtoul, strtoull, rand
// srand, calloc, free, malloc, realloc, atexit, exit, _Exit, getenv, bsearch, qsort, abs
// labs, llabs, div, ldiv, lldiv, mblen, mbtowc, wctomb, mbstowcs, wcstombs, at_quick_exit
// quick_exit, aligned_alloc

#include <cstring>
// memcpy, memmove, strcpy, strncpy, strcat, strncat, memcmp, strcmp, strncmp, strcoll
// strxfrm, memchr, strchr, strcspn, strpbrk, strrchr, strspn, strstr, strtok, memset
// strerror, strlen

#include <cctype>
// isalnum, isalpha, isblank, iscntrl, isdigit, isgraph, islower, isprint, ispunct
// isspace, isupper, isxdigit, tolower, toupper

#include <clocale>
// setlocale, localeconv

#include <cwchar>
// fwprintf, fwscanf, swprintf, vfwprintf, vswprintf, swscanf, vfwscanf, vswscanf, fgetwc
// fgetws, fputwc, fputws, fwide, getwc, putwc, ungetwc, wcstod, wcstof, wcstold, wcstol, wcstoll
// wcstoul, wcstoull, wcscpy, wcsncpy, wcscat, wcsncat, wcscmp, wcscoll, wcsncmp, wcsxfrm
// wcschr, wcspbrk, wcsrchr, wcsstr, wmemchr, wcscspn, wcslen, wcsspn, wcstok, wmemcmp
// wmemcpy, wmemmove, wmemset, wcsftime, btowc, wctob, mbsinit, mbrlen, mbrtowc, wcrtomb
// mbsrtowcs, wcsrtombs, getwchar, vwscanf, wscanf, putwchar, vwprintf, wprintf

#include <cwctype>
// iswalnum, iswalpha, iswblank, iswcntrl, iswdigit, iswgraph, iswlower, iswprint
// iswpunct, iswspace, iswupper, iswxdigit, iswctype, wctype, towlower, towupper
// towctrans, wctrans

#include <cuchar>
// mbrtoc16, c16rtomb, mbrtoc32, c32rtomb
// For UTF-8 use <uchar.h> and ::mbrtoc8 or ::c8rtomb.
// This libc++ lacks std::mbrtoc8 and std::c8rtomb.

#include <ctime>
// difftime, mktime, time, asctime, ctime, gmtime, localtime, strftime, timespec_get

#include <cfenv>
// feclearexcept, fegetexceptflag, feraiseexcept, fesetexceptflag, fetestexcept
// fegetround, fesetround, fegetenv, feholdexcept, fesetenv, feupdateenv

#include <cmath>
// signbit, fpclassify, isfinite, isinf, isnan, isnormal, isgreater, isgreaterequal
// isless, islessequal, islessgreater, isunordered, abs, acos, asin, atan, atan2, ceil
// cos, cosh, exp, fabs, floor, fmod, frexp, frexpf, ldexp, log, log10, modf, modff, pow
// sin, sinh, sqrt, tan, tanh, acosh, asinh, atanh, cbrt, copysign, erf, erfc, exp2, expm1
// fdim, fma, fmax, fmin, hypot, ilogb, ilogbf, lgamma, llrint, llrintf, llround, llroundf
// log1p, log2, logb, lrint, lrintf, lround, lroundf, nan, nanf, nearbyint, nextafter
// nexttoward, nexttowardf, remainder, remquo, remquof, rint, round, scalbln, scalbn
// tgamma, trunc, frexpl, modfl, ilogbl, llrintl, llroundl, lrintl, lroundl, nanl
// nexttowardl, remquol

// C and POSIX interfaces in the global namespace

// Input, output and memory

#include <stdio.h>
// Console and streams
//   printf, fprintf, vprintf, vfprintf, puts, fputs, putchar, putc, fputc
//   scanf, fscanf, vscanf, vfscanf, getchar, getc, fgetc, ungetc, fgets, getline, getdelim
//   sprintf, snprintf, asprintf, vsprintf, vsnprintf, sscanf, vsscanf
// Use %Lf for long double, including with snprintf and sscanf.
// Binary output accepts %b and %B. For binary input use %b.
// Virtual files and memory streams
//   fopen, fdopen, fmemopen, open_memstream, fileno, fread, fwrite, fflush, fclose
//   fseek, fseeko, ftell, ftello, fgetpos, fsetpos, rewind, feof, ferror, clearerr
//   setbuf, setvbuf, rename, renameat, remove, dprintf, getc_unlocked
// freopen, setbuffer, setlinebuf, getw, putw, fgetln, fopencookie, vasprintf, vdprintf
// getchar_unlocked, putchar_unlocked, putc_unlocked, fgetc_unlocked, fputc_unlocked
// fgets_unlocked, fputs_unlocked, fread_unlocked, fwrite_unlocked, fflush_unlocked
// feof_unlocked, ferror_unlocked, clearerr_unlocked, fileno_unlocked
// perror
// tmpfile, tmpnam
// Temporary files use the virtual directory. tmpfile removes its name on open.
// No popen or pclose.
// Threaded builds only
//   flockfile, ftrylockfile, funlockfile

#include <stdarg.h>
// va_start, va_arg, va_copy, va_end

#include <stdlib.h>
// malloc, calloc, realloc, reallocarray, aligned_alloc, posix_memalign, free
// free_sized, free_aligned_sized, strfromd, strfromf, strfroml
// Use the original allocation size and alignment. The runtime trusts these arguments.
// Floating conversions accept a single conversion with optional precision.
// Integer parsing with base 0 or 2 accepts 0b and 0B prefixes.
// atoi, atol, atoll, atof, strtol, strtoul, strtoll, strtoull, strtof, strtod, strtold
// abs, labs, llabs, div, ldiv, lldiv, qsort, bsearch
// rand, srand, random, srandom, arc4random, arc4random_buf, arc4random_uniform
// mbstowcs, wcstombs
// mblen, mbtowc, wctomb, strtod_l, strtof_l, strtold_l, a64l, l64a, ecvt, fcvt, gcvt, getsubopt
// rand_r, initstate, setstate, drand48, srand48, erand48, lrand48, mrand48
// nrand48, jrand48, seed48, lcong48
// atexit, exit, at_quick_exit, quick_exit, _Exit
// mkstemp, mkostemp, mkstemps, mkostemps, mkdtemp, mktemp
// Use a writable template ending in XXXXXX before any suffix.
// Prefer mkstemp for exclusive creation. Neither mktemp nor tmpnam reserves a name.
// realpath resolves existing virtual paths and follows symbolic links.
// No shell commands with system.
// Program-local environment, initially empty
//   getenv, secure_getenv, setenv, putenv, unsetenv
// clearenv

#include <malloc.h>
// malloc_usable_size
// Reports the requested size of a live allocation and zero for a null pointer.

#include <alloca.h>
// alloca

#include <assert.h>
// assert

#include <setjmp.h>
// setjmp, longjmp
// Jump only to a live frame in the same thread. No signal masks.
// In C++, never jump across a nontrivial destructor.

#include <errno.h>
// errno and error codes such as EINVAL, ERANGE, EBADF and ENOTDIR

// Program signals

#include <csignal>
// std::signal, std::raise, std::sig_atomic_t

#include <signal.h>
// signal, raise, sigaction, SIG_DFL, SIG_IGN, SIG_ERR
//   SIGHUP, SIGINT, SIGQUIT, SIGABRT, SIGUSR1, SIGUSR2, SIGALRM, SIGTERM
//   SIGKILL always ends the run. Registering it or an unsupported signal
//   with signal returns SIG_ERR and sets errno to EINVAL.
// sigemptyset, sigfillset, sigaddset, sigdelset, sigismember
// sigprocmask, sigpending, sigwait
//   The mask applies to the whole run. Block a signal before using sigwait.
//   raise calls an unblocked handler on the calling thread. With threads,
//   the menu and alarm share one worker. Repeated pending signals merge.
//   Use lock-free atomics to share data with the rest of the program.
//   An external handler runs alongside main. It cannot interrupt a read.
//   In single-threaded builds, sigwait can only take a pending signal.
//   Try Examples > I/O > Catch a signal.

// Strings and character conversion

#include <string.h>
// strsignal
// memcpy, memmove, memset, memcmp, memchr, memrchr, memmem
// memset_explicit
// strlen, strnlen, strcpy, strncpy, strlcpy, strcat, strncat, strlcat, strdup, strndup
// strcmp, strncmp, strcoll, strxfrm, strchr, strrchr, strstr, strcasestr, strpbrk
// strspn, strcspn, strtok, strtok_r, strsep, strerror
// explicit_bzero, memccpy, mempcpy, stpcpy, stpncpy, strchrnul, strverscmp
// strcoll_l, strxfrm_l, strerror_l, strerror_r

#include <strings.h>
// strcasecmp, strncasecmp, bcopy, bzero, bcmp, ffs
// ffsl, ffsll, index, rindex, strcasecmp_l, strncasecmp_l

#include <ctype.h>
// isalnum, isalpha, isblank, iscntrl, isdigit, isgraph, islower, isprint, ispunct
// isspace, isupper, isxdigit, tolower, toupper
// isascii, toascii, isalnum_l, isalpha_l, isblank_l, iscntrl_l, isdigit_l, isgraph_l
// islower_l, isprint_l, ispunct_l, isspace_l, isupper_l, isxdigit_l, tolower_l, toupper_l

#include <locale.h>
// setlocale, localeconv in the C locale
// newlocale, duplocale, uselocale, freelocale with the C locale

#include <langinfo.h>
// nl_langinfo(CODESET)
// nl_langinfo_l

#include <monetary.h>
// strfmon, strfmon_l with the C locale

#include <iconv.h>
// iconv_open, iconv, iconv_close for ASCII to UTF-8 conversion

#include <wchar.h>
// wcslen, wcscpy, wcscat, wcscmp, wcsncmp, wcschr, wcsstr, swprintf, wcstol, wcstod
// mbrtowc, wcrtomb, mbrlen, mbsinit, btowc, wctob in the C locale
// mbsnrtowcs, mbsrtowcs, wcsnrtombs, wcsrtombs, wmemchr, wmemcmp, wmemcpy, wmemmove, wmemset
// wcpcpy, wcpncpy, wcsncpy, wcsncat, wcsnlen, wcsdup, wcstok, wcspbrk, wcsrchr, wcswcs
// wcscspn, wcsspn, wcscasecmp, wcsncasecmp, wcscoll, wcsxfrm, wcwidth, wcswidth
// wcscasecmp_l, wcsncasecmp_l, wcscoll_l, wcsxfrm_l, wcsftime, wcsftime_l
// wcstof, wcstold, wcstoll, wcstoul, wcstoull, open_wmemstream, fwide, ungetwc
// fgetwc, fgetws, fputwc, fputws, getwc, getwchar, putwc, putwchar
// fgetwc_unlocked, fgetws_unlocked, fputwc_unlocked, fputws_unlocked
// getwc_unlocked, getwchar_unlocked, putwc_unlocked, putwchar_unlocked
// wprintf, wscanf, fwprintf, fwscanf, swscanf, vfwprintf, vfwscanf, vswprintf, vswscanf, vwprintf, vwscanf

#include <wctype.h>
// iswalnum, iswalpha, iswblank, iswcntrl, iswdigit, iswgraph, iswlower, iswprint
// iswpunct, iswspace, iswupper, iswxdigit, towlower, towupper, wctype, iswctype
// towctrans, wctrans, wctrans_l, towctrans_l, wctype_l, iswctype_l, towlower_l, towupper_l
// iswalnum_l, iswalpha_l, iswblank_l, iswcntrl_l, iswdigit_l, iswgraph_l, iswlower_l
// iswprint_l, iswpunct_l, iswspace_l, iswupper_l, iswxdigit_l

#include <uchar.h>
// mbrtoc16, c16rtomb, mbrtoc32, c32rtomb for ASCII round trips
// mbrtoc8, c8rtomb
// Use the C.UTF-8 locale for UTF-8 input and one mbstate_t per conversion stream.

#include <regex.h>
// regcomp, regexec, regerror, regfree

#include <fnmatch.h>
// fnmatch

// Numbers and object layout

#include <stddef.h>
// size_t, offsetof, NULL

#include <stdint.h>
// uint8_t, uint16_t, uint32_t, uint64_t, uintptr_t

#include <limits.h>
// INT_MAX is 2147483647 on wasm32.

#include <float.h>
// FLT_MAX

#include <inttypes.h>
// imaxabs, imaxdiv, strtoimax, strtoumax, PRIu32
// wcstoimax, wcstoumax

#include <stdckdint.h>
// ckd_add, ckd_sub, ckd_mul

#include <stdbit.h>
// stdc_leading_zeros, stdc_leading_ones, stdc_trailing_zeros, stdc_trailing_ones
// stdc_first_leading_zero, stdc_first_leading_one, stdc_first_trailing_zero, stdc_first_trailing_one
// stdc_count_zeros, stdc_count_ones, stdc_has_single_bit, stdc_bit_width, stdc_bit_floor, stdc_bit_ceil
// These macros accept the five standard unsigned integer types.
// Function suffixes are _uc, _us, _ui, _ul and _ull. No _BitInt dispatch.
// The native byte order is little endian (__STDC_ENDIAN_LITTLE__).

#include <math.h>
// Each function in this group also ran with its f and l suffixes.
//   acos, asin, atan, atan2, cos, sin, tan, acosh, asinh, atanh, cosh, sinh, tanh
//   exp, exp2, expm1, log, log10, log1p, log2, logb, ldexp, scalbn, scalbln
//   sqrt, cbrt, pow, hypot, fabs, fma, fmin, fmax, fdim, copysign, nextafter
//   ceil, floor, nearbyint, rint, round, trunc, fmod, remainder, erf, erfc, tgamma, lgamma
// Additional functions and classification macros
// roundeven, roundevenf, roundevenl, logp1, logp1f, logp1l
// fminimum, fminimumf, fminimuml, fmaximum, fmaximumf, fmaximuml
//   exp10, frexp, modf, remquo, ilogb, lrint, llrint, lround, llround
// exp10f, exp10l, frexpf, frexpl, modff, modfl, remquof, remquol, ilogbf, ilogbl
// lrintf, lrintl, llrintf, llrintl, lroundf, lroundl, llroundf, llroundl
// nan, nanf, nanl, nexttoward, nexttowardf, nexttowardl, pow10, pow10f, pow10l
// lgamma_r, lgammaf_r, lgammal_r, sincos, sincosf, sincosl
// j0, j0f, j1, j1f, jn, jnf, y0, y0f, y1, y1f, yn, ynf
// drem, dremf, finite, finitef, scalb, scalbf, significand, significandf
//   isfinite, isinf, isnan, isnormal, signbit, fpclassify
// isgreater, isgreaterequal, isless, islessequal, islessgreater, isunordered


#include <fenv.h>
// fegetround, fesetround(FE_TONEAREST), fegetenv, fesetenv
// feclearexcept, fetestexcept with FE_ALL_EXCEPT equal to zero
// fegetexceptflag, fesetexceptflag, feholdexcept, feraiseexcept, feupdateenv
// These calls accept the empty mask. Floating-point exceptions are unavailable.

#include <search.h>
// lfind, lsearch, tsearch, tfind, tdelete
// twalk, tdestroy, hcreate, hsearch, hdestroy, hcreate_r, hsearch_r, hdestroy_r, insque, remque

// Virtual filesystem and local process information

#include <sys/types.h>
// off_t, ssize_t, mode_t

#include <fcntl.h>
// open, openat, creat, fcntl(fd, F_GETFL), posix_fadvise, posix_fallocate

#include <unistd.h>
// alarm (seconds, threaded builds only)
// read, write, pread, pwrite, lseek, truncate, ftruncate, fsync, fdatasync, close, posix_close
// access, faccessat, getcwd, chdir, link, linkat, unlink, unlinkat, rmdir
// symlink, symlinkat, readlink, readlinkat
// gethostname, isatty, getpagesize, sysconf(_SC_NPROCESSORS_ONLN), sleep, usleep
// Both _SC_NPROCESSORS_ONLN and _SC_NPROCESSORS_CONF return the child worker limit.
// This excludes main and defaults to 8. Single-threaded builds report 1.
// swab, confstr(_CS_PATH), pathconf(_PC_NAME_MAX)
// fpathconf(_PC_NAME_MAX), _exit
// No fork, exec, pipes or host process IDs. Links stay inside the virtual root.
// Path lookup follows at most 40 symbolic links.

#include <sys/uio.h>
// readv, writev, preadv, pwritev

#include <sys/stat.h>
// mkdir, mkdirat, stat, fstat, fstatat
// lstat, chmod, fchmod, fchmodat, futimens, utimensat
// Permission bits are metadata only. New files start at 0666 and directories at 0777.
// Creation modes are ignored. Hard links share contents, times and mode.

#include <sys/statvfs.h>
// statvfs, fstatvfs
// Virtual file contents have a separate 512 MiB quota.
// Open unlinked files count until closed. Browser memory may run out sooner.

#include <utime.h>
// utime

#include <dirent.h>
// opendir, fdopendir, dirfd, readdir, rewinddir, telldir, seekdir, closedir, scandir, alphasort
// getdents returns complete WASI dirent records padded to an 8-byte boundary.
// opendirat, fdclosedir, scandirat, versionsort

#include <glob.h>
// glob, globfree

#include <fts.h>
// fts_open, fts_read, fts_children, fts_set, fts_close with FTS_PHYSICAL | FTS_NOCHDIR

#include <ftw.h>
// nftw with FTW_PHYS

#include <libgen.h>
// basename, dirname

#include <getopt.h>
// getopt, getopt_long with a program-supplied argument array
// getopt_long_only

#include <sys/utsname.h>
// uname describes the virtual WASI environment.

// Time, random bytes and timer waits

#include <time.h>
// time, timespec_get(TIME_UTC), difftime, gmtime, gmtime_r, localtime, localtime_r
// timespec_getres(TIME_UTC)
// mktime, timegm, strftime, strptime, asctime, asctime_r, ctime, ctime_r
// strftime_l
// clock_gettime, clock_getres, nanosleep, clock_nanosleep with CLOCK_MONOTONIC

#include <sys/time.h>
// gettimeofday, utimes

#include <sys/timeb.h>
// ftime

#include <sys/sysinfo.h>
// get_nprocs, get_nprocs_conf return the same CPU count as sysconf.
// Avoid get_phys_pages and get_avphys_pages. Both returned negative counts.

#include <sys/random.h>
// getentropy, getrandom
// All supported flags use the same WASI random source.

#include <poll.h>
// poll with zero descriptors and a timeout

#include <sys/select.h>
// select, pselect with zero descriptors and a timeout
// FD_ZERO, FD_SET, FD_ISSET, FD_CLR
// FD_COPY

// Local address conversion and byte order

#include <netinet/in.h>
// in_addr, in6_addr, AF_INET, AF_INET6

#include <arpa/inet.h>
// inet_pton, inet_ntop, inet_aton, inet_addr, inet_ntoa, htons, ntohs, htonl, ntohl
// inet_network
// Avoid inet_lnaof, inet_netof and inet_makeaddr. Byte order was reversed for 127.0.0.1.

#include <endian.h>
// htobe16, htobe32, htobe64, be16toh, be32toh, be64toh
// htole16, htole32, htole64, le16toh, le32toh, le64toh

#include <byteswap.h>
// bswap_16, bswap_32, bswap_64

// Atomics, locks and worker threads

#include <stdatomic.h>
// atomic_load, atomic_store, atomic_exchange, atomic_compare_exchange_strong
// atomic_fetch_add, atomic_fetch_sub, atomic_fetch_or, atomic_fetch_and, atomic_fetch_xor
// atomic_load_explicit, atomic_store_explicit, atomic_fetch_add_explicit
// atomic_flag_test_and_set, atomic_flag_clear, atomic_thread_fence
// atomic_is_lock_free, atomic_signal_fence, atomic_compare_exchange_weak
// atomic_exchange_explicit, atomic_compare_exchange_strong_explicit, atomic_compare_exchange_weak_explicit
// atomic_fetch_sub_explicit, atomic_fetch_and_explicit, atomic_fetch_or_explicit, atomic_fetch_xor_explicit
// atomic_flag_test_and_set_explicit, atomic_flag_clear_explicit

#include <threads.h>
// thrd_current, thrd_equal, thrd_yield, thrd_sleep, call_once
// mtx_init, mtx_lock, mtx_trylock, mtx_unlock, mtx_destroy
// mtx_timedlock
// cnd_init, cnd_signal, cnd_broadcast, cnd_destroy, tss_create, tss_set, tss_get, tss_delete
// Threaded builds only
//   thrd_create, thrd_join, thrd_detach, cnd_wait, cnd_timedwait
//   thrd_exit ends the calling thread. thrd_join receives its integer result.

#include <pthread.h>
// pthread_self, pthread_equal, pthread_once, pthread_getname_np, pthread_setname_np
// pthread_attr_init, pthread_attr_destroy, pthread_getattr_np, pthread_attr_getstack
// pthread_attr_getstacksize, pthread_attr_setstacksize
// pthread_attr_getdetachstate, pthread_attr_setdetachstate
// pthread_attr_getguardsize, pthread_attr_setguardsize
//   Guard size is 0. Setting it to 0 succeeds. Sizes 4096 and 65536 return EINVAL.
// pthread_getattr_default_np, pthread_setattr_default_np
// pthread_key_create, pthread_setspecific, pthread_getspecific, pthread_key_delete
// pthread_mutexattr_init, pthread_mutexattr_gettype, pthread_mutexattr_settype
// pthread_mutexattr_destroy, pthread_mutex_init, pthread_mutex_destroy
// pthread_mutex_lock, pthread_mutex_trylock, pthread_mutex_timedlock, pthread_mutex_unlock
// pthread_cond_init, pthread_cond_signal, pthread_cond_broadcast, pthread_cond_destroy
// pthread_rwlock_init, pthread_rwlock_rdlock, pthread_rwlock_tryrdlock, pthread_rwlock_wrlock
// pthread_rwlock_trywrlock, pthread_rwlock_unlock, pthread_rwlock_destroy
// pthread_spin_init, pthread_spin_lock, pthread_spin_unlock, pthread_spin_destroy
// pthread_barrier_init, pthread_barrier_wait, pthread_barrier_destroy
// pthread_spin_trylock, pthread_rwlock_timedrdlock, pthread_rwlock_timedwrlock
// pthread_condattr_init, pthread_condattr_destroy, pthread_condattr_getpshared, pthread_condattr_setpshared
// pthread_mutexattr_getpshared, pthread_mutexattr_setpshared, pthread_mutexattr_getprotocol
// pthread_mutexattr_setprotocol, pthread_mutexattr_getrobust, pthread_mutexattr_setrobust
// pthread_barrierattr_init, pthread_barrierattr_destroy, pthread_barrierattr_getpshared, pthread_barrierattr_setpshared
// pthread_rwlockattr_init, pthread_rwlockattr_destroy, pthread_rwlockattr_getpshared, pthread_rwlockattr_setpshared
// Use process-private locks with the default protocol and robustness.
// Setting a condition variable clock to CLOCK_MONOTONIC did not round-trip.
// Threaded builds only
//   pthread_create, pthread_join, pthread_cond_wait, pthread_cond_timedwait
//   pthread_timedjoin_np, pthread_tryjoin_np, pthread_detach
//   Use join for reliable cleanup. A detached stack may still be live at exit.
//   pthread_exit, pthread_cancel, pthread_testcancel
//   pthread_setcancelstate, pthread_setcanceltype, pthread_cleanup_push, pthread_cleanup_pop
//   Cancellation starts enabled and deferred. Sleep, stdin reads, sigwait,
//   condition waits, sem_wait and blocking joins can observe a request.
//   Use pthread_testcancel in compute loops. Mutex lock is not a cancellation point.
//   Cleanup handlers run last-in, first-out. Join receives PTHREAD_CANCELED.
//   Only PTHREAD_CANCEL_DEFERRED is supported. PTHREAD_CANCEL_ASYNCHRONOUS
//   is a compile error. Selecting it at runtime returns ENOTSUP.
//   Prefer std::jthread with a stop token. pthread_cancel and pthread_exit
//   can skip destructors of automatic C++ objects in this runtime.

#include <sched.h>
// sched_yield

// Clang defines _REENTRANT when the runner builds with -pthread. Both targets
// accept <semaphore.h>, but only the threaded runtime supplies these sem_*
// functions. Guard calls the same way. Defining the macro cannot enable threads.
#ifdef _REENTRANT
#include <semaphore.h>
// Unnamed semaphores shared within this program
//   sem_init, sem_post, sem_getvalue, sem_trywait, sem_wait, sem_destroy
//   sem_timedwait
#endif // _REENTRANT

// WebAssembly

#include <wasi/api.h>
// __wasi_random_get, __wasi_clock_time_get
// __wasi_args_sizes_get, __wasi_args_get, __wasi_environ_sizes_get, __wasi_environ_get
// __wasi_clock_res_get, __wasi_sched_yield, __wasi_fd_prestat_get, __wasi_fd_prestat_dir_name
// __wasi_fd_fdstat_get, __wasi_fd_advise, __wasi_fd_allocate, __wasi_fd_filestat_get
// __wasi_fd_filestat_set_size, __wasi_fd_tell, __wasi_fd_seek, __wasi_fd_read, __wasi_fd_write
// __wasi_fd_pread, __wasi_fd_pwrite, __wasi_fd_readdir, __wasi_fd_sync, __wasi_fd_datasync
// __wasi_fd_close, __wasi_path_create_directory, __wasi_path_remove_directory
// __wasi_path_open, __wasi_path_filestat_get, __wasi_path_link, __wasi_path_rename
// __wasi_path_unlink_file, __wasi_path_symlink, __wasi_path_readlink
// __wasi_fd_filestat_set_times, __wasi_path_filestat_set_times

#include <wasm_simd128.h>
// Baseline SIMD128 is enabled throughout the program. No target attribute needed.
// Append a suffix to the prefix above it. For example, wasm_i32x4_add.
// wasm_v128_
//   load, load8_splat, load16_splat, load32_splat, load64_splat, load32_zero, load64_zero
//   load8_lane, load16_lane, load32_lane, load64_lane, store, store8_lane, store16_lane
//   store32_lane, store64_lane, not, and, or, xor, andnot, any_true, bitselect
// wasm_i16x8_
//   load8x8, make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt
//   le, ge, abs, neg, all_true, bitmask, shl, shr, add, add_sat, sub, sub_sat, mul, min
//   max, narrow_i32x4, extend_low_i8x16, extend_high_i8x16, extadd_pairwise_i8x16
//   extmul_low_i8x16, extmul_high_i8x16, q15mulr_sat, shuffle
// wasm_u16x8_
//   load8x8, make, const, const_splat, splat, extract_lane, replace_lane, lt, gt, le, ge
//   shr, add_sat, sub_sat, min, max, avgr, narrow_i32x4, extend_low_u8x16
//   extend_high_u8x16, extadd_pairwise_u8x16, extmul_low_u8x16, extmul_high_u8x16
// wasm_i32x4_
//   load16x4, make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt
//   le, ge, abs, neg, all_true, bitmask, shl, shr, add, sub, mul, min, max, dot_i16x8
//   trunc_sat_f32x4, trunc_sat_f64x2_zero, extend_low_i16x8, extend_high_i16x8
//   extadd_pairwise_i16x8, extmul_low_i16x8, extmul_high_i16x8, shuffle
// wasm_u32x4_
//   load16x4, make, const, const_splat, splat, extract_lane, replace_lane, lt, gt, le, ge
//   shr, min, max, trunc_sat_f32x4, trunc_sat_f64x2_zero, extend_low_u16x8
//   extend_high_u16x8, extadd_pairwise_u16x8, extmul_low_u16x8, extmul_high_u16x8
// wasm_i64x2_
//   load32x2, make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt
//   le, ge, abs, neg, all_true, bitmask, shl, shr, add, sub, mul, extend_low_i32x4
//   extend_high_i32x4, extmul_low_i32x4, extmul_high_i32x4, shuffle
// wasm_u64x2_
//   load32x2, make, const, const_splat, splat, extract_lane, replace_lane, shr
//   extend_low_u32x4, extend_high_u32x4, extmul_low_u32x4, extmul_high_u32x4
// wasm_i8x16_
//   make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt, le, ge
//   abs, neg, all_true, bitmask, popcnt, shl, shr, add, add_sat, sub, sub_sat, min, max
//   swizzle, narrow_i16x8, shuffle
// wasm_u8x16_
//   make, const, const_splat, splat, extract_lane, replace_lane, lt, gt, le, ge, shr
//   add_sat, sub_sat, min, max, avgr, narrow_i16x8
// wasm_f32x4_
//   make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt, le, ge
//   abs, neg, sqrt, ceil, floor, trunc, nearest, add, sub, mul, div, min, max, pmin, pmax
//   convert_i32x4, convert_u32x4, demote_f64x2_zero
// wasm_f64x2_
//   make, const, const_splat, splat, extract_lane, replace_lane, eq, ne, lt, gt, le, ge
//   abs, neg, sqrt, ceil, floor, trunc, nearest, add, sub, mul, div, min, max, pmin, pmax
//   convert_low_i32x4, convert_low_u32x4, promote_low_f32x4

#endif // PLAYGROUND_HEADERS_HPP

#ifdef PLAYGROUND_HEADERS_HPP
int main(void) { return 0; }
#endif
`,
);
// End of the example catalog.
samples.rs = {};
examples.rs = {};
add(
  "rs",
  "Basics",
  "Hello, Rust",
  { output: /^Hello, Rust!\n$/ },
  'fn main() {\n    println!("Hello, Rust!");\n}',
);
add(
  "rs",
  "Basics",
  "Count words",
  { output: /^3\n$/ },
  'fn main() {\n    let line = "red green blue";\n    println!("{}", line.split_whitespace().count());\n}',
);

export { samples, examples, exampleGroups, safetySections };
