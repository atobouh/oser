import { currentPath, remember } from "./journey";
import { lookup } from "./outline";

// Progressive enhancement. All destinations and project steps are also plain anchors.
const finder = document.querySelector<HTMLElement>(".finder");
if (finder) {
  finder.hidden = false;
  const input = finder.querySelector("input")!;
  const list = finder.querySelector("ul")!;
  const status = finder.querySelector("small")!;
  async function search() {
    const query = input.value.trim().toLowerCase();
    list.replaceChildren();
    status.textContent = "";
    if (!query) return;
    try {
      const matches = await lookup(query);
      if (query !== input.value.trim().toLowerCase()) return;
      status.textContent = matches.length
        ? (matches.length > 12 ? "First 12 of " : "") +
          matches.length +
          " results"
        : "No results. Try a shorter term.";
      for (const item of matches.slice(0, 12)) {
        const li = document.createElement("li"),
          a = document.createElement("a"),
          label = document.createElement("small");
        a.href = item.href;
        a.textContent = item.title;
        label.textContent = " · " + item.kind;
        li.append(a, label);
        list.append(li);
      }
    } catch {
      status.textContent = "Search is unavailable. Browse the links below.";
    }
  }
  input.oninput = search;
  input.onkeydown = (e) => {
    if (e.key === "Escape") {
      input.value = "";
      void search();
    }
  };
  if (input.value) void search();
}

document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  const a = e.target.closest("a");
  const id = a?.closest<HTMLElement>("[data-path]")?.dataset.path;
  if (id !== undefined && a?.origin === location.origin) remember(id);
});
type Journey = {
  goal: boolean;
  id: string;
  name: string;
  at: number;
  size: number;
  before?: string;
  after?: string;
};
const host = document.querySelector<HTMLElement>("[data-journey]");
if (host) {
  const choices: Journey[] = JSON.parse(host.dataset.journey!);
  if (choices.length) {
    host.hidden = false;
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Follow a path");
    select.add(new Option("Project order", ""));
    for (const p of choices) select.add(new Option(p.name, p.id));
    const status = document.createElement("small");
    const links =
      document.querySelectorAll<HTMLAnchorElement>(".neighbors > a");
    const defaults = [...links].map((a) => ({
      href: a.href,
      label: a.textContent,
    }));
    const docs = document.body.classList.contains("docs");
    const chosen = () =>
      choices.find((p) => p.id === currentPath()) ??
      (docs ? choices.find((p) => !p.goal) : undefined);
    function apply() {
      const active = choices.find((p) => p.id === select.value);
      status.textContent = active ? active.at + " / " + active.size : "";
      document
        .querySelectorAll<HTMLElement>(".choices a")
        .forEach((a) => (a.hidden = !!active));
      for (const [i, a] of [...links].entries()) {
        a.textContent = defaults[i].label;
        a.href = defaults[i].href;
      }
      for (const nav of document.querySelectorAll(".neighbors")) {
        nav.querySelector("[data-extra]")?.remove();
        if (!active) continue;
        const first = nav.firstElementChild;
        let before = first instanceof HTMLAnchorElement ? first : null;
        if (active.before && !before) {
          before = document.createElement("a");
          before.dataset.extra = "";
          nav.prepend(before);
        }
        if (before) {
          before.hidden = !active.before;
          if (active.before) {
            before.href = active.before;
            before.textContent = "← Previous";
          }
        }
        const next = nav.lastElementChild as HTMLAnchorElement;
        next.href =
          active.after ?? (active.goal ? "/goals/" : docs ? "/guide/" : "/");
        next.textContent = active.after ? "Next →" : "End · Browse";
      }
      if (!active) for (const a of links) a.hidden = false;
    }
    select.value = chosen()?.id ?? "";
    select.onchange = () => {
      remember(select.value);
      apply();
    };
    if (!docs) host.append(select, status);
    apply();
    function updatePath() {
      select.value = chosen()?.id ?? "";
      apply();
    }
    window.addEventListener("pageshow", updatePath);
    window.addEventListener("oser:path", updatePath);
  }
}
