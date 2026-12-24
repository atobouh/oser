import { PROJECTS } from "./projects.js";
import { islandHome, islandWatch } from "./island.js";
import { stickerHome, stickerWatch } from "./stickers.js";
import { duskHome, duskWatch } from "./dusk.js";
import { xrayHome, xrayWatch } from "./xray.js";

export const STYLES = {
  island: { label: "Island", home: islandHome, watch: islandWatch },
  stickers: { label: "Stickers", home: stickerHome, watch: stickerWatch },
  dusk: { label: "Dusk", home: duskHome, watch: duskWatch },
  xray: { label: "X-ray", home: xrayHome, watch: xrayWatch },
};

const params = new URLSearchParams(location.search);
const style = STYLES[params.get("view")] ? params.get("view") : "island";
const screen = params.get("screen") === "watch" ? "watch" : "home";
const total = PROJECTS.reduce((n, p) => n + p.n, 0);
const done = Math.max(0, Math.min(total, Number(params.get("done") ?? 33)));

const url = (next) => `?${new URLSearchParams({ view: style, screen, done, ...next })}`;
export const go = (next) => (location.search = url(next));

document.body.dataset.view = style;
document.body.dataset.screen = screen;
const root = document.querySelector(screen === "home" && style === "island" ? "#map-view" : "#view");
root.hidden = false;

STYLES[style][screen]({ root, done, total, params, go, width: innerWidth, height: innerHeight });

const nav = document.createElement("nav");
nav.className = "switch";
nav.innerHTML =
  Object.entries(STYLES).map(([id, s], i) => `<a href="${url({ view: id })}" class="${id === style ? "on" : ""}"><b>${i + 1}</b>${s.label}</a>`).join("") +
  `<i></i><a href="${url({ screen: "home" })}" class="${screen === "home" ? "on" : ""}">Progress</a><a href="${url({ screen: "watch" })}" class="${screen === "watch" ? "on" : ""}">Watch it run</a>`;
document.body.append(nav);

addEventListener("keydown", (e) => {
  const next = Object.keys(STYLES)[Number(e.key) - 1];
  if (next) go({ view: next });
});

window.ready = document.fonts.ready;
