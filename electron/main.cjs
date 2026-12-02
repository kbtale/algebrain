const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { createDatabase } = require('./database.cjs');
const { registerIpcHandlers } = require('./ipc.cjs');

let mainWindow = null;
let database = null;

function isDevMode() {
  return process.argv.includes('--dev') || process.env.ALGEBRAIN_DEV === '1';
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 390,
    minHeight: 640,
    backgroundColor: '#e8f4fc',
    title: 'Algebrain',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.platform === 'win32' && typeof mainWindow.setBackgroundMaterial === 'function') {
    mainWindow.setBackgroundMaterial('mica');
  }

  if (isDevMode()) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  const dbPath = path.join(app.getPath('userData'), 'algebrain.db');
  database = createDatabase(dbPath);
  registerIpcHandlers(ipcMain, database);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', () => {
  if (database) {
    database.close();
    database = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
