// Every drawing in the sticker book, made from plain SVG.
const INK = "#1c1a2b";

const eyes = (x, y, gap = 20, r = 8) =>
  [x - gap / 2, x + gap / 2].map((cx) => `<circle class="eye" cx="${cx}" cy="${y}" r="${r}" fill="#fff"/><circle class="eye" cx="${cx + 1}" cy="${y + 1.5}" r="${r * 0.58}" fill="${INK}" stroke="none"/><circle class="x" cx="${cx + 3}" cy="${y - 1}" r="${r * 0.2}" fill="#fff" stroke="none"/>`).join("");
const smile = (x, y) => `<path class="x" d="M${x - 6} ${y}q6 7 12 0" fill="none"/>`;
const cheeks = (x, y, gap) => [x - gap / 2, x + gap / 2].map((cx) => `<ellipse class="x" cx="${cx}" cy="${y}" rx="6" ry="3.5" fill="#ff5d7e" opacity=".55" stroke="none"/>`).join("");
const shine = (d) => `<path class="x" d="${d}" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/>`;
const shade = (d) => `<path class="x" d="${d}" fill="#000" opacity=".13" stroke="none"/>`;
const face = (x, y, gap = 24, r = 8) => `${eyes(x, y, gap, r)}${smile(x, y + r + 5)}${cheeks(x, y + r + 5, gap + 14)}`;

// One character per project, in a 120 by 120 box.
export const CHARACTERS = {
  unix: `<path d="M40 44V30q0-12 12-12h16q12 0 12 12v14H69V31q0-3-3-3H54q-3 0-3 3v13z" fill="#ffd93d"/><rect x="12" y="40" width="96" height="64" rx="14" fill="#ff6b57"/>${shade("M15 88h90v3q0 12-13 12H28q-13 0-13-12z")}<path d="M12 59h96"/><rect x="51" y="52" width="18" height="14" rx="4" fill="#ffd93d"/>${shine("M22 52V50q0-3 5-3h12")}${face(60, 76, 30, 8)}`,
  text: `<g transform="rotate(42 60 60)"><path d="M43 24V12q0-9 9-9h16q9 0 9 9v12z" fill="#ff7fb0"/><rect x="43" y="24" width="34" height="68" fill="#4db8ff"/>${shade("M65 26h10v64H65z")}<rect x="43" y="24" width="34" height="9" fill="#fff"/><path d="M43 92h34L60 119z" fill="#ffd9ab"/><path d="M54 109h12L60 119z" fill="${INK}"/>${shine("M50 40v38")}<g transform="rotate(-42 60 58)">${face(60, 55, 17, 7.5)}</g></g>`,
  lru: `<path d="M16 50Q22 14 60 10q28-1 43 22l11-7-3 35-31-13 11-6Q80 27 61 27 40 28 33 52z" fill="#ffd93d"/><path d="M104 70q-6 36-44 40-28 1-43-22l-11 7 3-35 31 13-11 6q11 14 30 14 21-1 28-25z" fill="#ffd93d"/><circle cx="60" cy="60" r="29" fill="#9b7bff"/>${shade("M36 74q24 20 48 0-7 15-24 15t-24-15z")}${shine("M42 46q6-8 15-9")}${face(60, 55, 22, 8)}`,
  shell: `<path d="M8 104q0-18 16-22l8-3V52q0-12 13-12t13 12v30h50q10 0 10 11t-10 11z" fill="#ffdcae"/><path d="M39 46L31 22M52 46l8-24" fill="none"/><circle cx="76" cy="62" r="34" fill="#3ecfb2"/>${shade("M52 86q26 18 52-6-6 16-28 17-15 0-24-11z")}<path d="M76 63q0-7 7-7 10 0 10 11 0 15-16 15-20 0-20-21 0-25 27-25" fill="none"/>${shine("M55 45q8-10 20-11")}${eyes(45, 20, 29, 10)}${smile(45, 62)}${cheeks(45, 63, 24)}`,
  alloc: `<rect x="10" y="60" width="49" height="48" rx="9" fill="#ffc44d"/><rect x="61" y="60" width="49" height="48" rx="9" fill="#4db8ff"/><rect x="32" y="12" width="54" height="48" rx="9" fill="#ff7fb0"/>${shade("M13 94h43v4q0 7-9 7H22q-9 0-9-7zM64 94h43v4q0 7-9 7H73q-9 0-9-7z")}${shine("M40 32V24q0-4 5-4h10")}${face(59, 32, 22, 8)}`,
  vm: `<rect x="34" y="8" width="70" height="84" rx="10" fill="#c9b8ff"/><rect x="24" y="18" width="70" height="84" rx="10" fill="#9b7bff"/><path d="M14 38q0-10 10-10h40l20 20v54q0 10-10 10H24q-10 0-10-10z" fill="#fff"/><path d="M64 28v12q0 8 8 8h12z" fill="#e4dcff"/>${face(49, 66, 25, 8.5)}<path class="x" d="M28 96h42M28 104h28" fill="none"/>`,
  broker: `<path d="M38 96v16M82 96v16M30 112h10M80 112h10" fill="none" stroke-width="6"/><rect x="8" y="24" width="104" height="74" rx="12" fill="#ffd93d"/>${shade("M11 86h98q0 9-10 9H21q-10 0-10-9z")}<path d="M10 33l50 35 50-35" fill="none"/>${face(60, 76, 40, 8)}<path d="M60 58c-16-10-12-22-4-20q3 1 4 4 1-3 4-4c8-2 12 10-4 20z" fill="#ff6b57"/>`,
  records: `<rect x="17" y="12" width="86" height="100" rx="11" fill="#5fd07a"/>${shade("M88 15h8q4 0 4 6v82q0 6-6 6h-6z")}<path d="M17 62h86" fill="none"/><rect x="31" y="3" width="34" height="18" rx="4" fill="#fff"/><rect x="43" y="78" width="34" height="14" rx="6" fill="#fff"/>${shine("M26 32v-8q0-3 4-3")}${face(60, 38, 28, 8.5)}`,
  search: `<path d="M76 76l32 32" stroke-width="22"/><path d="M78 78l29 29" stroke="#ff8f4d" stroke-width="11"/><circle cx="50" cy="50" r="42" fill="#4db8ff"/><circle cx="50" cy="50" r="30" fill="#e2f5ff"/>${shine("M28 40q5-12 17-14")}${face(50, 45, 23, 9)}`,
  tcp: `<rect x="70" y="3" width="11" height="34" rx="5" fill="#ffd93d"/><rect x="30" y="28" width="60" height="86" rx="15" fill="#ff7fb0"/>${shade("M74 31h2q11 2 11 14v52q0 14-13 14z")}<rect x="40" y="39" width="40" height="36" rx="9" fill="#fff"/><path d="M45 87h30M45 96h30M45 105h30" fill="none"/>${face(60, 53, 19, 7)}<path class="x" d="M18 44q-14 24 0 48M102 44q14 24 0 48" fill="none"/>`,
};

// Small drawings for the exercise stickers, in a 48 by 48 box.
const ICONS = {
  horn: `<path d="M6 19h9l19-11v32L15 29H6z" fill="#fff"/><path d="M40 17q5 7 0 14" fill="none"/>`,
  check: `<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M14 25l7 7 14-15" fill="none" stroke="#12a150" stroke-width="6"/>`,
  cat: `<path d="M8 8l10 7q6-2 12 0l10-7v20q0 14-16 14T8 28z" fill="#fff"/><circle cx="18" cy="25" r="2.5" fill="${INK}"/><circle cx="30" cy="25" r="2.5" fill="${INK}"/><path d="M20 33q4 3 8 0M3 29h9M36 29h9" fill="none"/>`,
  tally: `<path d="M10 9v30M19 9v30M28 9v30M37 9v30M4 34L43 14" fill="none"/>`,
  hex: `<path d="M24 4l17 10v20L24 44 7 34V14z" fill="#fff"/><path d="M17 18l14 12M31 18L17 30" fill="none"/>`,
  lines: `<rect x="7" y="6" width="34" height="36" rx="5" fill="#fff"/><path d="M14 15h20M14 24h20M14 33h12" fill="none"/>`,
  copy: `<rect x="6" y="6" width="26" height="30" rx="4" fill="#fff"/><rect x="16" y="13" width="26" height="30" rx="4" fill="#fff"/><path d="M23 24h12M23 32h8" fill="none"/>`,
  glass: `<circle cx="20" cy="20" r="14" fill="#fff"/><path d="M30 30l13 13" fill="none" stroke-width="7"/>`,
  box: `<path d="M5 16l19-9 19 9v19l-19 9-19-9z" fill="#fff"/><path d="M5 16l19 9 19-9M24 25v19" fill="none"/>`,
  blocks: `<rect x="5" y="25" width="17" height="17" rx="3" fill="#fff"/><rect x="26" y="25" width="17" height="17" rx="3" fill="#fff"/><rect x="15" y="6" width="17" height="17" rx="3" fill="#fff"/>`,
  scissors: `<circle cx="11" cy="35" r="7" fill="#fff"/><circle cx="37" cy="35" r="7" fill="#fff"/><path d="M15 30L35 6M33 30L13 6" fill="none"/>`,
  window: `<rect x="5" y="8" width="38" height="32" rx="5" fill="#fff"/><path d="M5 17h38M17 17v23M31 17v23" fill="none"/>`,
  plug: `<path d="M14 6v10M30 6v10" fill="none"/><path d="M8 16h28v7q0 11-14 11T8 23z" fill="#fff"/><path d="M22 34q0 10 12 9t9-12" fill="none"/>`,
  note: `<path d="M18 35V9l22-4v25" fill="none"/><ellipse cx="12" cy="36" rx="7" ry="6" fill="#fff"/><ellipse cx="34" cy="31" rx="7" ry="6" fill="#fff"/>`,
  grid: `<rect x="6" y="6" width="36" height="36" rx="5" fill="#fff"/><path d="M18 6v36M30 6v36M6 18h36M6 30h36" fill="none"/>`,
  arrows: `<path d="M6 16h30M28 7l10 9-10 9M42 33H12M20 24l-10 9 10 9" fill="none"/>`,
  loop: `<path d="M38 17A16 16 0 1 0 40 27" fill="none" stroke-width="6"/><path d="M28 17h15V3z" fill="#fff"/>`,
  fork: `<path d="M24 43V27L10 13M24 27l14-14" fill="none"/><circle cx="10" cy="11" r="6" fill="#fff"/><circle cx="38" cy="11" r="6" fill="#fff"/><circle cx="24" cy="41" r="6" fill="#fff"/>`,
  pipe: `<path d="M4 15h24q11 0 11 11v18H27V29q0-3-3-3H4z" fill="#fff"/><path d="M10 12v17M24 43h18" fill="none"/>`,
  tree: `<path d="M24 11L11 34M24 11l13 23" fill="none"/><circle cx="24" cy="11" r="7" fill="#fff"/><circle cx="11" cy="37" r="7" fill="#fff"/><circle cx="37" cy="37" r="7" fill="#fff"/>`,
  gear: `<path d="M20 4h8l1 7 5 2 6-4 5 6-4 5 2 5 6 1v8l-7 1-2 5 4 6-6 5-5-4-5 2-1 6h-8l-1-7-5-2-6 4-5-6 4-5-2-5-6-1" fill="#fff" transform="translate(5 4) scale(.8)"/><circle cx="24" cy="23" r="6" fill="none"/>`,
  clock: `<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M24 13v12l9 5" fill="none"/>`,
  map: `<path d="M5 11l13-5 12 5 13-5v31l-13 5-12-5-13 5z" fill="#fff"/><path d="M18 6v31M30 11v31" fill="none"/>`,
  folder: `<path d="M5 11h13l5 6h20v24H5z" fill="#fff"/>`,
  shell: `<path d="M5 9h38v30H5z" fill="#fff"/><path d="M12 18l7 6-7 6M23 31h12" fill="none"/>`,
  ruler: `<path d="M4 17h40v15H4z" fill="#fff"/><path d="M11 17v7M18 17v10M25 17v7M32 17v10M39 17v7" fill="none"/>`,
  stairs: `<path d="M5 43V31h12V19h12V7h14v36z" fill="#fff"/>`,
  puzzle: `<path d="M7 15h10q-4-10 7-10t7 10h10v10q10-4 10 7t-10 7v5H7V34q10 3 10-6T7 25z" fill="#fff"/>`,
  book: `<path d="M24 12Q15 5 5 9v30q10-4 19 3 9-7 19-3V9q-10-4-19 3z" fill="#fff"/><path d="M24 12v30" fill="none"/>`,
  chart: `<path d="M6 6v36h37" fill="none"/><path d="M12 34l9-13 8 7 12-18" fill="none"/>`,
  bolt: `<path d="M27 3L9 27h12l-3 18 21-26H26z" fill="#ffd93d"/>`,
  alert: `<path d="M24 6l20 35H4z" fill="#ffd93d"/><path d="M24 18v11M24 35v1" fill="none" stroke-width="5"/>`,
  flag: `<path d="M11 44V6" fill="none"/><path d="M11 8q8-4 14 0t14 0v18q-8 4-14 0t-14 0z" fill="#fff"/>`,
  envelope: `<rect x="5" y="11" width="38" height="27" rx="4" fill="#fff"/><path d="M6 14l18 13 18-13" fill="none"/>`,
  lock: `<path d="M14 22v-7q0-10 10-10t10 10v7" fill="none"/><rect x="8" y="22" width="32" height="21" rx="6" fill="#fff"/><path d="M24 29v7" fill="none"/>`,
  shield: `<path d="M24 5l17 6v12q0 14-17 21C7 37 7 23 7 23V11z" fill="#fff"/><path d="M15 23l7 7 12-13" fill="none"/>`,
  eye: `<path d="M3 24q21-26 42 0-21 26-42 0z" fill="#fff"/><circle cx="24" cy="24" r="7" fill="${INK}"/>`,
  atom: `<ellipse cx="24" cy="24" rx="21" ry="8" fill="none"/><ellipse cx="24" cy="24" rx="21" ry="8" fill="none" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="8" fill="none" transform="rotate(120 24 24)"/><circle cx="24" cy="24" r="4" fill="#fff"/>`,
  upload: `<path d="M8 30v12h32V30" fill="none"/><path d="M24 4l13 14h-7v15H18V18h-7z" fill="#fff"/>`,
  antenna: `<path d="M24 20L13 44M24 20l11 24M18 34h12" fill="none"/><circle cx="24" cy="17" r="5" fill="#fff"/><path d="M13 7q-8 10 0 20M35 7q8 10 0 20" fill="none"/>`,
};

// Short names and drawings for the 74 exercises, in the same order as the curriculum.
const NAMES = {
  unix: "echo:horn,tests:check,cat:cat,wc:tally,hexdump:hex,head:lines,cp:copy,grep:glass,toolbox:box",
  text: "byte array:blocks,long lines:lines,fields:scissors,window:window,plug-ins:plug,libbytes:box",
  lru: "playlist:note,word count:tally,slot map:grid,probing:arrows,LRU cache:loop",
  shell: "fork:fork,dup2:arrows,pipe:pipe,parser:scissors,built-ins:gear,jobs:clock,ELF maps:map,ls:folder,syntax tree:tree,msh:shell",
  alloc: "aligned:ruler,bump:stairs,pool:grid,first fit:puzzle,interface:plug,word index:book",
  vm: "loads:chart,page table:lines,TLB:bolt,copy on write:copy,swapping:loop,ranges:ruler,red-black:tree,page faults:alert",
  broker: "signals:flag,shared mem:blocks,sockets:plug,ring:loop,topics:envelope",
  records: "RAII:lock,moves:arrows,mmap:window,templates:scissors,dispatch:fork,safety:shield,visitors:eye,librecords:box",
  search: "reverse:arrows,streams:glass,queue:pipe,atomics:atom,work queue:lines,rw locks:lock,SPSC ring:loop,fuzzy:glass,lock-free:bolt,parallel:blocks",
  tcp: "loopback:loop,echo:horn,framing:ruler,partial:puzzle,upload:upload,relay:arrows,poll:antenna",
};
export const EXERCISES = Object.fromEntries(Object.entries(NAMES).map(([id, list]) => [id, list.split(",").map((pair) => { const [name, icon] = pair.split(":"); return { name, icon }; })]));

const ring = (n, outer, inner) => `M${Array.from({ length: n }, (_, k) => {
  const a = (k * Math.PI * 2) / n;
  const b = a + Math.PI / n;
  return `${(60 + Math.cos(a) * outer).toFixed(1)} ${(58 + Math.sin(a) * outer).toFixed(1)}Q${(60 + Math.cos(b) * inner).toFixed(1)} ${(58 + Math.sin(b) * inner).toFixed(1)} `;
}).join("")}${60 + outer} 58z`;

const SHAPES = [
  `<circle cx="60" cy="58" r="52"/>`,
  `<path d="${ring(12, 50, 62)}"/>`,
  `<path d="M60 4l48 26v56l-48 26-48-26V30z"/>`,
  `<rect x="11" y="9" width="98" height="98" rx="30"/>`,
  `<path d="${ring(9, 58, 40)}"/>`,
  `<path d="M60 5l50 15v40q0 36-50 55C10 96 10 60 10 60V20z"/>`,
];
export const HUES = ["#4db8ff", "#ffd93d", "#5fd07a", "#c9a4ff", "#ff9d5c", "#ff7fb0", "#5eddd0"];

const die = (outline, ink, cls, hint = "") =>
  `<svg class="die ${cls}" viewBox="-12 -12 144 144"><g class="rim">${outline}</g>${cls.includes("gold") ? `<g class="foil">${outline}</g>` : ""}<g class="ink">${ink}</g>${hint}</svg>`;

export const character = (id, cls = "") => die(CHARACTERS[id], CHARACTERS[id], cls);

export function badge(id, k, cls = "") {
  const { name, icon } = EXERCISES[id][k];
  const width = Math.max(58, name.length * 8.4 + 20);
  const shape = SHAPES[(k + id.length) % SHAPES.length];
  const ribbon = `<rect x="${60 - width / 2}" y="76" width="${width}" height="26" rx="13" fill="#fff"/>`;
  const art = `<g fill="${HUES[(k * 3 + id.length) % HUES.length]}">${shape}</g>${shine("M28 40q6-16 20-20")}<g transform="translate(36 24)" stroke-width="3.5">${ICONS[icon]}</g>${ribbon}<text x="60" y="94">${name}</text>`;
  return die(shape + ribbon, art, cls, cls.includes("empty") ? `<text class="hint" x="60" y="94">${name}</text>` : "");
}

// Gradient used by the foil on finished stickers.
export const DEFS = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".25" stop-color="#ff9ecf"/><stop offset=".5" stop-color="#b7a4ff"/><stop offset=".75" stop-color="#7fe3ff"/><stop offset="1" stop-color="#a5f5a0"/></linearGradient></defs></svg>`;

export function confetti(into, count = 90) {
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.innerHTML = Array.from({ length: count }, (_, k) => `<i style="left:${(k * 37.7) % 100}%;background:${HUES[k % HUES.length]};animation-delay:${((k * 13) % 50) / 100}s;--drift:${((k * 29) % 140) - 70}px;--spin:${((k * 53) % 720) - 360}deg;${k % 3 ? "" : "border-radius:50%"}"></i>`).join("");
  into.append(layer);
  setTimeout(() => layer.remove(), 2600);
}
