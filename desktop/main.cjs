const { app, BrowserWindow, session } = require("electron");
const path = require("node:path");

app.whenReady().then(() => {
  // The app is offline by design: refuse every network request.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] }, (_, done) => done({ cancel: true }));
  const win = new BrowserWindow({ width: 1440, height: 900, useContentSize: true, autoHideMenuBar: true, backgroundColor: "#58bcc6" });
  win.loadFile(path.join(__dirname, "dist", "index.html"));
});
app.on("window-all-closed", () => app.quit());
