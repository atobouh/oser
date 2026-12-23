import { citationPage, locatePage } from "./books.js";

// Section numbers belong to the edition in the reader. Match an entire
// identifier so §1.2 can never jump to §1.20 or §1.2.1.
export function sectionNumber(text) {
  return text
    ?.match(
      /^\s*(?:§+|(?:chapters?|chs?|sections?|sec)\.?)?\s*(\d+(?:\s*\.\s*\d+)*)\b/i,
    )?.[1]
    .replace(/\s/g, "");
}

export function contents(nodes, depth = 0) {
  return (nodes || []).flatMap(({ title, dest, items }) => [
    { title: title.trim(), dest, depth },
    ...contents(items, depth + 1),
  ]);
}

export async function destinationPage(doc, destination) {
  if (!destination) return null;
  try {
    const dest =
      typeof destination === "string"
        ? await doc.getDestination(destination)
        : destination;
    if (!dest?.length || dest[0] == null) return null;
    const index = Number.isInteger(dest[0])
      ? dest[0]
      : await doc.getPageIndex(dest[0]);
    return index >= 0 && index < doc.numPages ? index + 1 : null;
  } catch {
    // A broken bookmark shouldn't prevent navigation by printed number.
    return null;
  }
}

// Look for repeated running page numbers, never a single number in the text.
// A small sample also finds front matter in exports that lack page labels.
export async function scanFrontMatter(doc, signal) {
  const offsets = new Map(),
    entries = [];
  let first = null;
  for (let n = 1; n <= Math.min(48, doc.numPages); n++) {
    signal?.throwIfAborted();
    const page = await doc.getPage(n);
    const { items } = await page.getTextContent();
    const [, bottom, , top] = page.view;
    const margin = (top - bottom) * 0.11;
    const candidates = new Set();
    let line = "";
    for (const item of items) {
      if (typeof item.str !== "string") continue;
      const y = item.transform[5];
      if (y <= bottom + margin || y >= top - margin) {
        const number = item.str.trim().match(/^(\d{1,4})(?:\s|$)|\s(\d{1,4})$/);
        const printed = Number(number?.[1] || number?.[2]);
        if (printed > 0 && printed <= n) candidates.add(n - printed + 1);
      }
      line += item.str + " ";
      if (item.hasEOL || item === items.at(-1)) {
        const row = line
          .trim()
          .replace(/\.{2,}/g, " ")
          .match(/^((?:chapter\s+)?(\d+(?:\.\d+)*)\s+[^\d].*?)\s+(\d{1,4})$/i);
        if (row && Number(row[3]) <= doc.numPages) {
          entries.push({
            title: row[1].trim(),
            printed: Number(row[3]),
            depth: row[2].split(".").length - 1,
            source: n,
          });
        }
        line = "";
      }
    }
    for (const offset of candidates) {
      const count = (offsets.get(offset) || 0) + 1;
      offsets.set(offset, count);
      if (count >= 3) first = offset;
    }
    if (first !== null) break;
  }
  const rows = entries.filter(
    (e) =>
      (first == null || e.source < first) &&
      entries.some((other) => other !== e && other.source === e.source),
  );
  return { first, rows };
}

export function printedLabel(page, labels, first) {
  if (first != null) return page >= first ? String(page - first + 1) : null;
  return labels?.[page - 1] || null;
}

export async function resolveCitation(
  doc,
  locator,
  { outline, labels, first, detected },
) {
  const printed = citationPage(locator);
  const section = sectionNumber(locator);
  const match =
    section &&
    outline.find(
      (row) =>
        sectionNumber(row.title) === section && (row.dest || row.printed),
    );
  // Explicit calibration always wins for printed citations. The actual
  // section bookmark is more useful than a PDF's default 1..N page labels.
  if (match?.dest && !(first != null && printed)) {
    const page = await destinationPage(doc, match.dest);
    if (page) return { page, dest: match.dest, method: "bookmark" };
  }
  const number = printed || match?.printed;
  if (!number) return null;
  const label = labels?.indexOf(String(number)) ?? -1;
  const offset =
    first ?? (label >= 0 && label !== number - 1 ? null : detected);
  const page = locatePage(number, labels, offset, doc.numPages);
  if (!page) return null;
  return {
    page,
    method:
      offset != null
        ? "offset"
        : label >= 0 && label !== number - 1
          ? "label"
          : "estimate",
  };
}
