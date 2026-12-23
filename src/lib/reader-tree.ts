import { buildCatalog } from "./catalog";
import { outline } from "./outline";

export const tree = outline(buildCatalog());
