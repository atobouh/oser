const { app, BrowserWindow, ipcMain, nativeTheme, screen, session, shell } = require("electron");
const path = require("node:path");
const runner = require("./runner.cjs");
const makeStore = require("./store.cjs");

// The window's colour before the page is drawn, so opening never flashes.
const paper = () => (nativeTheme.shouldUseDarkColors ? "#1f1c19" : "#f1ede5");
const theme = (name) => (nativeTheme.themeSource = ["light", "dark"].includes(name) ? name : "system");

// `--looks` opens the earlier visual prototypes instead of the learning app.
const looks = process.argv.includes("--looks");

function openStudy() {
  // OSER_DATA lets tests use a throwaway folder.
  const store = makeStore(process.env.OSER_DATA || app.getPath("userData"));
  theme(store.load().theme);
  ipcMain.handle("setTheme", (_, name) => theme(name));
  ipcMain.handle("load", () => store.load());
  ipcMain.handle("saveProgress", (_, data) => store.saveProgress(data));
  ipcMain.handle("readCode", (_, id, language) => store.readCode(id, language));
  ipcMain.handle("saveCode", (_, id, language, text) => store.saveCode(id, language, text));
  ipcMain.handle("showCode", (_, id, language) => shell.showItemInFolder(store.codePath(id, language)));
  ipcMain.handle("run", (_, source, language, cases) => runner.run(source, language, cases));
  ipcMain.handle("trace", (_, source, language, input) => runner.trace(source, language, input));

  const win = new BrowserWindow({ show: false, backgroundColor: paper(), width: 1360, height: 860, minWidth: 960, minHeight: 620, autoHideMenuBar: true, titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default", webPreferences: { preload: path.join(__dirname, "preload.cjs") } });
  // Reading links go to the system browser; the app window never leaves its page.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("file:")) event.preventDefault();
  });
  win.once("ready-to-show", () => win.show());
  win.loadFile(path.join(__dirname, "dist", "study.html"));
}

function openLooks() {
  // Every prototype screen is drawn at 1440 by 900 and shrunk to fit smaller displays.
  const area = screen.getPrimaryDisplay().workAreaSize;
  const scale = Math.min(1, area.width / 1440, (area.height - 40) / 900);
  const win = new BrowserWindow({ width: Math.round(1440 * scale), height: Math.round(900 * scale), useContentSize: true, autoHideMenuBar: true, backgroundColor: "#2a2f3a" });
  win.webContents.on("did-finish-load", () => win.webContents.setZoomFactor(scale));
  win.loadFile(path.join(__dirname, "dist", "index.html"));
}

app.whenReady().then(() => {
  // The app is offline by design: refuse every network request.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] }, (_, done) => done({ cancel: true }));
  (looks ? openLooks : openStudy)();
});
app.on("window-all-closed", () => app.quit());
