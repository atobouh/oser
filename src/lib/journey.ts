import type { Path } from "./knowledge";
const storageKey = "oser.path.v1";
export function currentPath() {
  try {
    return sessionStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}
export function remember(id: string) {
  try {
    sessionStorage.setItem(storageKey, id);
  } catch {
    /* Plain links still work. */
  }
}
export function selected(paths: Path[], route: string, id: string) {
  return paths.find((p) => p.id === id && p.steps.includes(route));
}
export function neighbor(
  paths: Path[],
  route: string,
  id: string,
  local: string[],
  delta: number,
) {
  const choices = selected(paths, route, id)?.steps ?? local;
  return choices[choices.indexOf(route) + delta];
}
