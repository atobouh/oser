import { ordered, prefix, resolve, slug } from "../lib/curriculum";

export function GET() {
  const single = ordered
    .map((current) =>
      current.source
        .replace(/^# /, "# " + prefix(current))
        .replace(/^(#+) /gm, "#$1 ")
        .replace(/\]\(([^)]+\.md(?:#[^)]*)?)\)/g, (m, dest) => {
          if (dest.startsWith("https://")) return m;
          const { page, fragment } = resolve(current.file, dest);
          const title = fragment
            ? page.source
                .split("\n")
                .map((s) => s.replace(/^#+ /, ""))
                .find((t) => slug(t) === fragment)
            : prefix(page) + page.title;
          if (!title) throw Error("Missing export heading: " + dest);
          return (
            "](#" +
            encodeURIComponent(title)
              .replaceAll("(", "%28")
              .replaceAll(")", "%29") +
            ")"
          );
        }),
    )
    .join("\n\n---\n\n")
    .replace(/^## /, "# ");
  return new Response(single + "\n", {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
