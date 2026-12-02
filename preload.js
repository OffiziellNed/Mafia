// Jembatan aman antara game (index.html) dan sistem file PC untuk save game
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  isApp: true,
  save: (slot, json) => ipcRenderer.sendSync('save', slot, json),
  load: slot => ipcRenderer.sendSync('load', slot)
});
