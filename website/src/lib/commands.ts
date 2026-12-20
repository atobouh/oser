import type { Project } from "./roadmap";

// The prompt understands roadmap navigation only. It never executes system commands.
export function interpret(
  text: string,
  projects: Project[],
  resume: (p: Project) => string,
  next: string,
) {
  const cmd = text.trim().toLowerCase();
  const palette = cmd.match(/^:?(?:themes?|colorscheme|colo)(?: +(.+))?$/);
  if (palette) return { theme: palette[1] ?? "" };
  const shortcuts: Record<string, string> = {
    ls: "roadmap",
    review: "review",
    guide: "guide",
    paths: "guide",
    techniques: "techniques",
    dsa: "dsa",
    library: "library",
    saved: "saved",
    start: next,
    next,
  };
  if (Object.hasOwn(shortcuts, cmd)) return { route: shortcuts[cmd] };
  if (cmd === "search" || cmd === "/") return { search: true };
  if (cmd === "help" || cmd === "?") return { help: true };
  const dest = cmd.replace(/^(?:open|cd) +/, "").replace(/\s+final$/, "final");
  const display = dest.replace(
    /^([a-z]?)([0-9])(?=\D|$)/,
    (_, prefix: string, n: string) => prefix + "0" + n,
  );
  const p = projects.find(
    (p) => p.id === dest || p.code.toLowerCase() === display,
  );
  if (p) return { route: resume(p) };
  const build = projects
    .flatMap((p) => p.builds)
    .find(
      (b) => b.id === dest || b.code.replace(" ", "").toLowerCase() === display,
    );
  if (build) return { route: build.id };
  return { error: "Unknown command. Type help for commands." };
}
