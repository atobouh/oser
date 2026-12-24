const { contextBridge, ipcRenderer } = require("electron");

const call = (name) => (...args) => ipcRenderer.invoke(name, ...args);
contextBridge.exposeInMainWorld("oser", Object.fromEntries(["load", "saveProgress", "readCode", "saveCode", "showCode", "run", "trace", "setTheme"].map((n) => [n, call(n)])));
