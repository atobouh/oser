// The reading list is the source of truth for editions. Most citations use the
// exact title, the subtitle-free title, or the abbreviation in parentheses.
export function bookIndex(body) {
  const root = document.createElement("div");
  root.innerHTML = body;
  const books = new Map();
  for (const title of root.querySelectorAll("tbody tr td:first-child em")) {
    const name = title.textContent.trim();
    const short = name.match(/\(([^()]+)\)$/)?.[1];
    const alias =
      short && !name.startsWith("Algorithms") ? short : name.split(": ")[0];
    const key = alias === "The Linux Programming Interface" ? "TLPI" : alias;
    const edition = title.closest("td").nextElementSibling.cloneNode(true);
    edition.querySelector(".cell-label")?.remove();
    const book = { name, key, edition: edition.textContent.trim() };
    books.set(name, book);
    books.set(alias, book);
  }
  return books;
}

export function citationPage(text) {
  return Number(text.match(/\bpp?\.\s*(\d+)/i)?.[1]) || null;
}

// A user-supplied first page takes precedence over a publisher's page labels.
export function locatePage(printed, labels, first, total) {
  if (!printed) return null;
  const label = labels?.indexOf(String(printed)) ?? -1;
  const page =
    first != null ? first + printed - 1 : label >= 0 ? label + 1 : printed;
  return page >= 1 && page <= total ? page : null;
}

export function bookLinks(root, books) {
  for (const em of root.querySelectorAll("em")) {
    const book = books.get(em.textContent.trim());
    if (!book || em.closest("[data-book], pre, code, button")) continue;
    const cell = em.closest("td:first-child");
    if (cell && cell.querySelector(".bookActions")) continue;
    const link = em.closest("a");
    if (link?.dataset.printedBook) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.book = book.name;
    if (cell) {
      const actions = document.createElement("div");
      actions.className = "bookActions";
      const manage = button.cloneNode();
      manage.dataset.manage = "";
      manage.textContent = "Manage";
      actions.append(button, manage);
      cell.append(actions);
    } else {
      // Keep free web editions reachable alongside a linked local copy.
      const next = em.nextSibling;
      const locator =
        next?.nodeType === Node.TEXT_NODE
          ? next.textContent.match(/^\s*·\s*([^·\n]+)/)?.[1].trimEnd() || ""
          : "";
      if (!locator && !em.closest('li[id^="use-"]')) continue;
      button.className = "bookCitation";
      button.dataset.locator = locator;
      if (link) {
        link.dataset.printedBook = book.name;
        button.classList.add("localCopy");
        button.textContent = "PDF";
        link.after(button);
      } else {
        em.replaceWith(button);
        button.append(em);
        if (locator) {
          const end = next.textContent.indexOf(locator) + locator.length;
          button.append(next.textContent.slice(0, end));
          next.textContent = next.textContent.slice(end);
          let more;
          while ((more = next.textContent.match(/^\s*·\s*(§[^·\n]+)/))) {
            const part = button.cloneNode();
            part.dataset.locator = more[1].trim();
            part.textContent = part.dataset.locator;
            part.setAttribute(
              "aria-label",
              book.key + " · " + part.textContent,
            );
            next.before(" · ", part);
            next.textContent = next.textContent.slice(more[0].trimEnd().length);
          }
        }
      }
    }
  }
}

export function updateBookLinks(root, books, keys) {
  for (const button of root.querySelectorAll("button[data-book]")) {
    const book = books.get(button.dataset.book);
    if (!book) continue;
    const attached = keys.has(book.key);
    if (button.hasAttribute("data-manage")) {
      button.hidden = !attached;
      continue;
    }
    if (button.classList.contains("localCopy")) button.hidden = !attached;
    if (button.closest(".bookActions"))
      button.textContent = attached ? "Open PDF" : "Attach PDF";
    button.title =
      (attached ? "Open " : "Attach your copy of ") +
      book.key +
      (button.dataset.locator ? " · " + button.dataset.locator : "");
  }
}

// Dedicated, device-only store. Files and page adjustments never enter the
// synced workspace database. Only keys are read during a normal workshop visit.
export function localShelf(userId, idb = globalThis.indexedDB) {
  let pending;
  function open() {
    return (pending ??= new Promise((resolve, reject) => {
      const request = idb.open("oser-books:" + (userId || "guest"), 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("files");
        request.result.createObjectStore("pages");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }));
  }
  async function request(mode, operation) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(["files", "pages"], mode);
      const result = operation(
        tx.objectStore("files"),
        tx.objectStore("pages"),
      );
      tx.oncomplete = () => resolve(result?.result);
      tx.onabort = () => reject(tx.error ?? Error("Storage unavailable"));
    });
  }
  return {
    keys: () => request("readonly", (files) => files.getAllKeys()),
    file: (key) => request("readonly", (files) => files.get(key)),
    first: (key) => request("readonly", (_, pages) => pages.get(key)),
    position: (key) =>
      request("readonly", (_, pages) => pages.get(["position", key])),
    remember: (key, page) =>
      request("readwrite", (_, pages) => pages.put(page, ["position", key])),
    calibrate: (key, first) =>
      request("readwrite", (_, pages) =>
        first == null ? pages.delete(key) : pages.put(first, key),
      ),
    replace: (key, file) =>
      request("readwrite", (files, pages) => {
        pages.delete(key);
        pages.delete(["position", key]);
        return file ? files.put(file, key) : files.delete(key);
      }),
  };
}
