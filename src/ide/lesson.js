import { icons } from "./icons.js";
import { fixtures } from "./session.js";
import { label } from "./catalog";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const ico = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[k] ? `<path d="${icons[k]}"/>` : `<use href="#i-${k}"/>`}</svg>`;
const nativeLimit =
  /kernel|guest|xv6|QEMU|Xcode|Apple silicon|VM|Linux tracing|Mach|loopback|shell/i;

// Adapt the trusted curriculum markup once per exercise. The three views
// share this content, including the disclosure and the guided steps.
export function lesson(route, page, project, split = false) {
  const reader = document.createElement("div");
  const part =
    page.position === "final"
      ? "Final project"
      : label(page) + " of " + (project.lessons.length - 1);
  reader.innerHTML = page.body;
  const title = reader.querySelector("h1");
  const platform = title.nextElementSibling;
  platform.className = "platform";
  platform.textContent = page.platform;
  if (split) {
    let first = 0;
    for (const group of reader.querySelectorAll("details.review")) {
      const count = group.querySelectorAll(".question").length;
      const quiz = document.createElement("button");
      quiz.dataset.quiz = String(first);
      quiz.textContent =
        "Take quiz · " +
        count +
        (count === 1 ? " question" : " questions") +
        " →";
      group.replaceWith(quiz);
      first += count;
    }
  } else
    title.insertAdjacentHTML(
      "beforebegin",
      `<div class="eyebrow">${esc(project.track)} <b>·</b> ${part}</div>`,
    );
  const task = reader.querySelector("#description");
  task.textContent = "Your task";
  const example = reader.querySelector("#example, #expected-behavior");
  const concepts = reader.querySelector("#concepts-to-learn");
  const test = fixtures[route];
  const native =
    !test &&
    (nativeLimit.test(page.platform) ||
      /^(\/(?:shell|broker|tcp|udp|http|macos-monitor|status-device|queue-driver|kernel-testing|linux-monitor|kernel-patch|xv6)\/|\/unix\/cp\/)/.test(
        route,
      ));
  if (test) {
    example.insertAdjacentHTML(
      "beforeend",
      `<button data-sample title="Load the sample arguments or input into the editor">${ico("terminal")} Use input</button>`,
    );
    concepts.insertAdjacentHTML(
      "beforebegin",
      `<div class="hint">${ico("code")}<span>${esc(test.hint)}</span></div>`,
    );
  } else if (!page.lang) {
    task.insertAdjacentHTML(
      "beforebegin",
      `<div class="hint">${ico("terminal")}<span>${native ? "This exercise needs a native system. You can try portable snippets here." : "The editor runs WebAssembly. Use the listed platform to verify system calls and command-line tools."}</span></div>`,
    );
  }
  const steps = [];
  const piece = (start, end) => {
    let out = "";
    for (
      let n = start.nextElementSibling;
      n && n !== end;
      n = n.nextElementSibling
    )
      out += n.outerHTML;
    return out;
  };
  const stepTitle = (text, body) => `<h2>${text}</h2>${body}`;
  steps.push({
    name: "Task",
    content: stepTitle(
      title.innerHTML,
      (native ? platform.outerHTML : "") +
        piece(platform, task) +
        piece(task, example),
    ),
  });
  steps.push({
    name: "Example",
    content: example.outerHTML + piece(example, concepts),
  });
  for (let n = concepts.nextElementSibling; n; n = n.nextElementSibling) {
    if (n.matches("ol")) {
      for (const li of n.children) {
        const copy = li.cloneNode(true),
          head = copy.querySelector("strong");
        const name = head?.textContent || "Concept";
        if (head?.parentElement?.textContent === name)
          head.parentElement.remove();
        steps.push({
          name,
          short: "Concept " + (steps.length - 1),
          content: stepTitle(head?.innerHTML || name, copy.innerHTML),
        });
      }
    } else {
      if (steps.at(-1).name !== "Scope")
        steps.push({ name: "Scope", content: "" });
      steps.at(-1).content += n.outerHTML;
    }
  }
  // The guided view above already presents one concept at a time.
  const list = concepts.nextElementSibling;
  if (list?.matches("ol")) {
    list.classList.add("conceptList");
    for (const li of list.children) {
      const title = li.firstElementChild;
      if (!title?.matches("p") || !title.querySelector("strong")) continue;
      const details = document.createElement("details");
      details.className = "lessonConcept";
      const summary = document.createElement("summary");
      const text = document.createElement("span");
      text.append(...title.childNodes);
      summary.append(text);
      title.remove();
      details.append(summary, ...li.childNodes);
      li.append(details);
    }
    concepts.insertAdjacentHTML(
      "beforeend",
      "<button data-concepts>Expand all</button>",
    );
  }

  // Preserve the full example step in Guided. In the lesson it is optional.
  if (example.id === "example") {
    const disclosure = document.createElement("details");
    disclosure.className = "lessonExample";
    disclosure.innerHTML = "<summary>Example</summary>";
    const load = example.querySelector("[data-sample]");
    if (load) disclosure.append(load);
    while (
      example.nextElementSibling &&
      example.nextElementSibling !== concepts &&
      !example.nextElementSibling.matches(".prepare, .hint") &&
      example.nextElementSibling.querySelector("strong")?.textContent !==
        "Try first"
    )
      disclosure.append(example.nextElementSibling);
    example.replaceWith(disclosure);
  }

  return { html: reader.innerHTML, steps };
}
