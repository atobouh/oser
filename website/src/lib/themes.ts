// UI adaptations. The swatches keep the palette colors while text gets a contrast floor.
const palettes = [
  // Name, background, text, primary, path, secondary, highlight
  ["Phosphor", "090f0e", "d8e6e0", "6df7a1", "7ddae8", "c8aaff", "f3c981"],
  // Monokai Astro uses Spectrum green for functions and pink for control flow.
  ["Gabe’s Theme", "11100f", "f7f1ff", "7bd88f", "5ad4e6", "948ae3", "fce566"],
  ["Monokai", "272822", "f8f8f2", "a6e22e", "66d9ef", "f92672", "e6db74"],
  ["Gruvbox Dark", "282828", "ebdbb2", "fabd2f", "83a598", "fb4934", "b8bb26"],
  [
    "Catppuccin Mocha",
    "1e1e2e",
    "cdd6f4",
    "cba6f7",
    "89dceb",
    "f38ba8",
    "a6e3a1",
  ],
  [
    "Catppuccin Macchiato",
    "24273a",
    "cad3f5",
    "8aadf4",
    "8bd5ca",
    "f5bde6",
    "eed49f",
  ],
  [
    "Catppuccin Frappé",
    "303446",
    "c6d0f5",
    "ef9f76",
    "99d1db",
    "ca9ee6",
    "a6d189",
  ],
  ["Tokyo Night", "1a1b26", "c0caf5", "7aa2f7", "7dcfff", "bb9af7", "9ece6a"],
  ["Dracula", "282a36", "f8f8f2", "bd93f9", "8be9fd", "ff79c6", "50fa7b"],
  ["Nord", "2e3440", "eceff4", "88c0d0", "81a1c1", "b48ead", "a3be8c"],
  ["One Dark", "282c34", "abb2bf", "61afef", "56b6c2", "c678dd", "98c379"],
  ["Kanagawa Wave", "1f1f28", "dcd7ba", "7e9cd8", "7fb4ca", "d27e99", "e6c384"],
  ["Rosé Pine", "191724", "e0def4", "ebbcba", "9ccfd8", "c4a7e7", "f6c177"],
  [
    "Everforest Dark",
    "2d353b",
    "d3c6aa",
    "a7c080",
    "83c092",
    "d699b6",
    "dbbc7f",
  ],
  [
    "Solarized Dark",
    "002b36",
    "93a1a1",
    "2aa198",
    "268bd2",
    "d33682",
    "b58900",
  ],
  ["GitHub Dark", "0d1117", "e6edf3", "58a6ff", "79c0ff", "d2a8ff", "7ee787"],
  ["Ayu Mirage", "1f2430", "cccac2", "ffcc66", "73d0ff", "ffad66", "bae67e"],
  ["Nightfox", "192330", "cdcecf", "ae81ce", "63cdcf", "cdce67", "81b29a"],
  ["SynthWave '84", "262335", "ffffff", "ff7edb", "36f9f6", "fede5d", "72f1b8"],
  [
    "Catppuccin Latte",
    "eff1f5",
    "4c4f69",
    "8839ef",
    "1e66f5",
    "d20f39",
    "40a02b",
  ],
  ["Gruvbox Light", "fbf1c7", "3c3836", "9d0006", "076678", "8f3f71", "79740e"],
  [
    "Solarized Light",
    "fdf6e3",
    "586e75",
    "268bd2",
    "2aa198",
    "d33682",
    "859900",
  ],
  [
    "Rosé Pine Dawn",
    "faf4ed",
    "575279",
    "b4637a",
    "286983",
    "907aa9",
    "ea9d34",
  ],
  ["GitHub Light", "ffffff", "1f2328", "0969da", "0550ae", "8250df", "116329"],
  ["One Light", "fafafa", "383a42", "4078f2", "0184bc", "a626a4", "50a14f"],
];
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "")
    .replace(/^catpuccin/, "catppuccin");
function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
function mix(a: string, b: string, t: number) {
  const end = rgb(b);
  return (
    "#" +
    rgb(a)
      .map((v, i) =>
        Math.round(v + (end[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function luminance(hex: string) {
  const [r, g, b] = rgb(hex)
    .map((v) => v / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const ratio = (luminance(a) + 0.05) / (luminance(b) + 0.05);
  return Math.max(ratio, 1 / ratio);
}
export const themes = palettes.map(([name, ...colors]) => {
  const [bg, ink, ...swatches] = colors.map((hex) => "#" + hex);
  const dark = luminance(bg) < 0.3;
  const astro = normalize(name) === "gabestheme";
  const surface = astro ? "#181614" : mix(bg, ink, 0.04);
  const active = astro ? "#2b2724" : mix(bg, swatches[0], 0.105);
  function readable(hex: string) {
    for (let i = 0; i <= 100; i += 2) {
      const c = mix(hex, dark ? "#ffffff" : "#000000", i / 100);
      if ([bg, surface, active].every((base) => contrast(base, c) >= 4.6))
        return c;
    }
    throw new Error("Insufficient theme contrast for " + name);
  }
  const [accent, path, alt, warm] = swatches.map(readable);
  const tokens = {
    bg,
    surface,
    active,
    ink: readable(ink),
    muted: readable(astro ? "#a89984" : mix(bg, ink, 0.67)),
    line: astro ? "#2b2724" : mix(bg, ink, 0.23),
    float: astro ? "#211e1b" : bg,
    success: accent,
    ...(astro && { keyword: readable("#fc618d") }),
    param: astro ? "#fd9353" : alt,
    accent,
    path,
    alt,
    warm,
  };
  return { id: normalize(name), name, dark, swatches, tokens };
});
export type Theme = (typeof themes)[number];
export const defaultTheme = themes[0];
export const themeKey = "ser:theme";
export function findTheme(name: string) {
  const key =
    normalize(name) === "monokaiastro" ? "gabestheme" : normalize(name);
  return key
    ? (themes.find((t) => t.id === key) ??
        themes.find((t) => t.id.startsWith(key)))
    : undefined;
}
export const themeCSS = themes
  .map(
    (t) =>
      'html[data-theme="' +
      t.id +
      '"]{color-scheme:' +
      (t.dark ? "dark" : "light") +
      ";" +
      Object.entries(t.tokens)
        .map(([k, v]) => "--" + k + ":" + v)
        .join(";") +
      "}",
  )
  .join("\n");
