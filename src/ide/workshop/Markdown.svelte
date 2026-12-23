<script>
  import { Marked } from "marked";
  import DOMPurify from "dompurify";
  import { findExercise } from "./links.js";
  import { manualReference } from "../manual.js";
  let { studio, text, show } = $props();
  let host;
  const md = new Marked({
    breaks: true,
    renderer: { html: () => "", image: ({ text }) => text.replace(/[<>&]/g, "") },
  });
  function action(title, run, tooltip) {
    const button = document.createElement("button");
    button.textContent = title;
    button.title = tooltip;
    button.onclick = run;
    return button;
  }
  function jump(path) {
    const note = studio.storage.notes.get(studio.catalog.pages[path].thread);
    if (note) show(note, true);
    else studio.choose(path);
  }
  function man(title, ref) {
    return action(title, () => studio.editor.openManual(ref), "Open " + ref + " in editor");
  }
  $effect(() => {
    const body = DOMPurify.sanitize(md.parse(text), {
      ALLOWED_TAGS: [
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "p",
        "ul",
        "ol",
        "li",
        "strong",
        "em",
        "del",
        "pre",
        "code",
        "a",
        "blockquote",
        "hr",
        "br",
        "table",
        "thead",
        "tbody",
        "tr",
        "th",
        "td",
      ],
      ALLOWED_ATTR: ["href", "title", "class"],
      ALLOW_DATA_ATTR: false,
      RETURN_DOM_FRAGMENT: true,
    });
    for (const a of body.querySelectorAll("a")) {
      const ref = manualReference(a);
      if (ref) a.replaceWith(man(a.textContent, ref));
      else if (!["http:", "https:"].includes(a.protocol)) a.replaceWith(a.textContent);
      else if (a.origin !== location.origin) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
    }
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (node.parentElement?.closest("pre,code,a,button")) continue;
      const content = node.textContent;
      const parts = [];
      let cursor = 0;
      for (const match of content.matchAll(
        /\[\[([^\]\n|]+)(?:\|([^\]\n]+))?\]\]|\b[\w.+:-]+\([1-8][a-z]*\)/g,
      )) {
        const [full, ref, label] = match;
        const path = ref && findExercise(studio.catalog, ref);
        parts.push(content.slice(cursor, match.index));
        if (path)
          parts.push(action(label || studio.catalog.pages[path].title, () => jump(path), path));
        else parts.push(ref ? full : man(full, full));
        cursor = match.index + full.length;
      }
      if (parts.length) node.replaceWith(...parts, content.slice(cursor));
    }
    for (const pre of body.querySelectorAll("pre")) {
      const label = pre.querySelector("code")?.className.replace("language-", "") || "Code";
      const copy = action(
        "Copy",
        async () => {
          try {
            await navigator.clipboard.writeText(pre.textContent);
            copy.textContent = "Copied";
          } catch {
            copy.textContent = "Select code to copy";
          }
        },
        "Copy code",
      );
      const bar = document.createElement("div");
      bar.className = "snippetBar";
      bar.append(label, copy);
      pre.before(bar);
    }
    host.replaceChildren(body);
    host.scrollTop = 0;
  });
</script>

<article class="markdown" aria-label="Note preview" bind:this={host}></article>
{#if !text.trim()}<p class="noteHelp">
    Write Markdown in Edit. Link an exercise with [[unix/echo]], open a manual with printf(3), or
    embed code from the editor.
  </p>{/if}
