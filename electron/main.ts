import path from 'node:path';
import { app, BrowserWindow, ipcMain } from 'electron';
import { readJsonFile, writeJsonFileAtomic } from './storage';

const PROGRESS_FILENAME = 'progress.json';

function getProgressPath(): string {
  return path.join(app.getPath('userData'), PROGRESS_FILENAME);
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 920,
    minHeight: 660,
    backgroundColor: '#0f1117',
    title: 'KeyCraft',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.env.NODE_ENV === 'development') {
    void win.loadURL('http://localhost:5173');
  } else {
    void win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  ipcMain.handle('progress:load', async () => {
    return readJsonFile(getProgressPath());
  });

  ipcMain.handle('progress:save', async (_event, payload: unknown) => {
    await writeJsonFileAtomic(getProgressPath(), payload);
    return { ok: true };
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
