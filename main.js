// Mafia: Kota Kecil — jendela aplikasi PC (Electron)
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Simpan file save di %APPDATA%\Mafia Kota Kecil\saves
const saveDir = () => {
  const d = path.join(app.getPath('userData'), 'saves');
  fs.mkdirSync(d, { recursive: true });
  return d;
};
const safe = s => String(s).replace(/[^a-z0-9_-]/gi, '');

ipcMain.on('save', (e, slot, json) => {
  try { fs.writeFileSync(path.join(saveDir(), safe(slot) + '.json'), json); e.returnValue = true; }
  catch (err) { e.returnValue = false; }
});
ipcMain.on('load', (e, slot) => {
  try { e.returnValue = fs.readFileSync(path.join(saveDir(), safe(slot) + '.json'), 'utf8'); }
  catch (err) { e.returnValue = null; }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, backgroundColor: '#EFE6D2', title: 'Mafia: Kota Kecil',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.removeMenu();
  win.maximize();
  win.loadFile('index.html');
  // Mode pengembangan (2-main.bat): game otomatis dimuat ulang begitu file kode berubah
  if (!app.isPackaged) {
    let t = null;
    const reload = () => { clearTimeout(t); t = setTimeout(() => { if (!win.isDestroyed()) win.webContents.reload(); }, 400); };
    for (const d of ['src', 'css']) { try { fs.watch(path.join(__dirname, d), { recursive: true }, reload); } catch (e) {} }
    try { fs.watch(path.join(__dirname, 'index.html'), reload); } catch (e) {}
  }
  // F11 = layar penuh, F12 = alat developer, F5 = muat ulang
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12') win.webContents.toggleDevTools();
    if (input.key === 'F5') win.webContents.reload();
  });
}

app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
