// Everything the screens ask of the Rust side.
import { invoke } from "@tauri-apps/api/core";

export const api = {
  load: () => invoke("load"),
  saveProgress: (data) => invoke("save_progress", { data }),
  readCode: (id, language) => invoke("read_code", { id, language }),
  saveCode: (id, language, code) => invoke("save_code", { id, language, code }),
  showCode: (id, language) => invoke("show_code", { id, language }),
  run: (source, language, cases) => invoke("run_code", { source, language, cases }),
  trace: (source, language, input) => invoke("trace", { source, language, ...input }),
  setTheme: (theme) => invoke("set_theme", { theme }),
  openLink: (url) => invoke("open_link", { url }),
  ready: () => invoke("ready"),
};
