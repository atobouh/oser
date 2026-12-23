// Read preferences before the editor starts. Keep distinct playground ports
// separate, even though cookies on the same host normally share ports.
export function preferences() {
  const prefix =
    "playground_" + (location.port || location.protocol.slice(0, -1)) + "=";
  const path = "/";
  const read = () =>
    document.cookie
      .split(/;\s*/)
      .find((s) => s.startsWith(prefix))
      ?.slice(prefix.length);
  let saved;
  try {
    saved = JSON.parse(decodeURIComponent(read() || "null"));
  } catch {}
  const prefs = {
    language: ["zig", "c", "cpp", "rs"].includes(saved?.language)
      ? saved.language
      : "zig",
    mode: saved?.mode === "vim" ? "vim" : "standard",
    theme: saved?.theme === "light" ? "light" : "dark",
    inlays: saved?.inlays,
    shortcuts: saved?.shortcuts ?? {},
    save() {
      try {
        const { language, mode, theme, shortcuts, inlays } = this;
        const value = encodeURIComponent(
          JSON.stringify({ language, mode, theme, shortcuts, inlays }),
        );
        document.cookie =
          prefix +
          value +
          "; Path=" +
          path +
          "; Max-Age=34560000; SameSite=Strict" +
          (location.protocol === "https:" ? "; Secure" : "");
        this.blocked = read() !== value;
      } catch {
        this.blocked = true;
      }
    },
  };
  // Keep the original palette on upgrade. Only an explicit Vim choice in
  // the new settings can switch the editor away from Standard.
  if (!saved) {
    try {
      if (localStorage.getItem("playground.theme") === "light")
        prefs.theme = "light";
    } catch {}
  } else {
    // Renew the cookie on return visits.
    prefs.save();
  }
  return prefs;
}
