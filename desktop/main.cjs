const { app, BrowserWindow, screen, session } = require("electron");
const path = require("node:path");

app.whenReady().then(() => {
  // The app is offline by design: refuse every network request.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] }, (_, done) => done({ cancel: true }));
  // Every screen is drawn at 1440 by 900 and shrunk to fit smaller displays.
  const area = screen.getPrimaryDisplay().workAreaSize;
  const scale = Math.min(1, area.width / 1440, (area.height - 40) / 900);
  const win = new BrowserWindow({ width: Math.round(1440 * scale), height: Math.round(900 * scale), useContentSize: true, autoHideMenuBar: true, backgroundColor: "#58bcc6" });
  win.webContents.on("did-finish-load", () => win.webContents.setZoomFactor(scale));
  win.loadFile(path.join(__dirname, "dist", "index.html"));
});
app.on("window-all-closed", () => app.quit());
