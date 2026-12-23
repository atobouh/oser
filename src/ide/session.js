// A workspace must be loaded beside the tree. Keep explicit deep links intact.
export function workshopAddress(href, ordered, last) {
  const url = new URL(href);
  if (url.pathname !== "/") return url;
  url.pathname = "/split" + (ordered.includes(last) ? last : ordered[0]);
  if (!url.searchParams.get("read") && !url.hash)
    url.searchParams.set("read", "projects");
  return url;
}

// Loading a file behind the roadmap is not a visit to the exercise itself.
export function exerciseHistory(userId, ordered, browser = globalThis) {
  const key = "oser.lab:last-opened:" + (userId || "guest");
  let last = "";
  try {
    const saved = browser.localStorage.getItem(key);
    if (ordered.includes(saved)) last = saved;
  } catch {
    // In-memory navigation still works when storage is blocked.
  }
  return {
    get last() {
      return last;
    },
    opened(route) {
      last = route;
      try {
        browser.localStorage.setItem(key, route);
      } catch {
        // Retain the route for this visit.
      }
    },
  };
}

export const refs = {
  "/prerequisites/": "Prerequisites",
  "/guide/": "Guide",
  "/study-paths/": "Study paths",
  "/toolchain/": "Development toolchain",
  "/books/": "Books",
  "/dsa/": "DSA",
  "/techniques/": "Techniques",
};
export const store = {
  get(k, f) {
    try {
      return JSON.parse(sessionStorage.getItem("oser.lab:" + k)) ?? f;
    } catch {
      return f;
    }
  },
  set(k, v) {
    try {
      sessionStorage.setItem("oser.lab:" + k, JSON.stringify(v));
    } catch {}
  },
};
export const fixtures = {
  "/unix/echo/": {
    args: "hello world",
    source: `#include <stdio.h>

int main(int argc, char **argv) {
    // argv[0] is the program name.
    printf("Program: %s\\n", argv[0]);
    printf("Words: %d\\n", argc - 1);

    // TODO: print the words instead.
    return 0;
}`,
    hint: "Use input sets the arguments to hello world. Run your program to compare its output.",
  },
  "/unix/tests/": {
    args: "one two",
    source: `#include <stdio.h>

int main(int argc, char **argv) {
    for (int i = 1; i < argc; ++i) {
        printf("%s ", argv[i]);
    }
    putchar('\\n');
    return 0;
}`,
    hint: "Try the arguments one two and check for a trailing space. Run the shell and Git steps locally.",
  },
  "/unix/cat/": {
    input: "red\nblue\n",
    source: `#include <stdio.h>

int main(void) {
    int ch = getchar();
    if (ch != EOF) {
        putchar(ch);
    }
    // TODO: continue reading until EOF.
    return 0;
}`,
    hint: "Run, then send the text from Standard input. Use EOF to end a read loop.",
  },
  "/unix/wc/": {
    input: "one  two\n",
    source: `#include <stdio.h>
#include <ctype.h>

int main(void) {
    unsigned lines = 0, words = 0, bytes = 0;
    int ch;
    while ((ch = getchar()) != EOF) {
        ++bytes;
        // TODO: count newlines and word boundaries.
    }
    printf("%u %u %u\\n", lines, words, bytes);
    return 0;
}`,
    hint: "Run, send the sample line, then press EOF to finish counting.",
  },
};
// Recognize the untouched starter text from the previous preview so we can
// recover actual edits without reintroducing prewritten solutions.
function legacyStarter(lang, route, page) {
  const test = fixtures[route],
    comment = page.title.replaceAll("\n", " ");
  const source =
    lang === "zig"
      ? `const std = @import("std");\n\npub fn main() void {\n    // ${comment}\n    std.debug.print("Ready\\n", .{});\n}\n`
      : lang === "cpp"
        ? `#include <iostream>\n\nint main() {\n    // ${comment}\n    std::cout << "Ready\\n";\n    return 0;\n}\n`
        : test?.source ||
          `#include <stdio.h>\n\nint main(void) {\n    // ${comment}\n    puts("Ready");\n    return 0;\n}\n`;
  return { source, input: test?.input || "", args: test?.args || "" };
}
export function recoverEdits(route, page) {
  const buffers = {};
  for (const lang of ["c", "cpp", "zig"]) {
    const old = store.get(route + lang, null);
    if (!old) continue;
    const initial = legacyStarter(lang, route, page);
    if (
      old.source !== initial.source &&
      old.source !== initial.source.trimEnd() + "\n"
    ) {
      buffers[lang] = old;
    } else if (
      (old.args || "") !== initial.args ||
      (old.input || "") !== initial.input
    ) {
      buffers[lang] = { args: old.args, input: old.input };
    }
  }
  const last = store.get(route + "lang", "c");
  return {
    lang: buffers[last] ? last : Object.keys(buffers)[0] || "c",
    buffers,
  };
}
