import legacy from "../../site/legacy.json";
import paths from "../../site/paths.json";
import { ordered } from "../lib/curriculum";

export function GET() {
  const routes = new Set(ordered.map((page) => page.route));
  const aliases = new Map(Object.entries(paths));
  const destinations: Record<string, string> = {};
  for (const [old, code] of Object.entries(legacy)) {
    const id = aliases.get(code) ?? code;
    destinations[old] = id;
    if (!routes.has("/" + id + "/"))
      throw Error("Unknown legacy destination " + old);
  }
  const script = `const routes = new Map(Object.entries(${JSON.stringify(destinations)}));
function followOldLink() {
  const id = routes.get(location.hash.slice(1));
  if (id) location.replace("/" + id + "/");
}
followOldLink();
window.addEventListener("hashchange",followOldLink);\n`;
  return new Response(script, {
    headers: { "Content-Type": "text/javascript" },
  });
}
