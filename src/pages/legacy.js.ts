import legacy from "../../site/legacy.json";
import { ordered } from "../lib/curriculum";

export function GET() {
  const routes = new Set(ordered.map((page) => page.route));
  for (const [old, id] of Object.entries(legacy)) {
    if (!routes.has("/" + id + "/"))
      throw Error("Unknown legacy destination " + old);
  }
  const script = `const routes = new Map(Object.entries(${JSON.stringify(legacy)}));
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
