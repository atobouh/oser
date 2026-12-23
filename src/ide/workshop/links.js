export function findExercise(catalog, reference) {
  const query = reference
    .trim()
    .toLowerCase()
    .replace(/^\/|\/$/g, "");
  const path = "/" + query + "/";
  if (catalog.ordered.includes(path)) return path;
  return catalog.ordered.find((route) => {
    const page = catalog.pages[route];
    return (
      page.thread === query ||
      page.title.toLowerCase() === query ||
      route.split("/")[2] === query
    );
  });
}

export function snippet(source, lang) {
  const size = Math.max(
    3,
    ...Array.from(source.matchAll(/`+/g), (match) => match[0].length + 1),
  );
  const fence = "`".repeat(size);
  return (
    "\n" + fence + lang + "\n" + source.replace(/\n$/, "") + "\n" + fence + "\n"
  );
}
