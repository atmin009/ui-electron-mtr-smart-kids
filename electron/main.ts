import { app, BrowserWindow, ipcMain, screen } from 'electron';

declare const __SHELL_URL__: string;
import fs from 'fs';
import path from 'path';

// ใช้ชื่อคงที่เพื่อให้ userData path ไม่เปลี่ยนเมื่อเปลี่ยนชื่อแอป (ป้องกันข้อมูลหาย)
app.setName('media-smart-kids');

const STORAGE_KEYS = ['mtr_smart_learning_admin_keys', 'mtr_smart_learning_admin_apps', 'mtr_smart_learning_auth'];

function getStoragePath(): string {
  return path.join(app.getPath('userData'), 'app-data.json');
}

function loadStorage(): Record<string, string> {
  try {
    const p = getStoragePath();
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf-8');
      const data = JSON.parse(raw) as Record<string, string>;
      return typeof data === 'object' && data !== null ? data : {};
    }
  } catch (e) {
    console.warn('Failed to load storage', e);
  }
  return {};
}

function saveStorage(data: Record<string, string>): void {
  try {
    const p = getStoragePath();
    const dir = path.dirname(p);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(p, JSON.stringify(data), 'utf-8');
  } catch (e) {
    console.warn('Failed to save storage', e);
  }
}

// Smart TV typical resolutions: 1920x1080 (Full HD), 3840x2160 (4K)
const DEFAULT_WIDTH = 1920;
const DEFAULT_HEIGHT = 1080;

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(DEFAULT_WIDTH, screenWidth);
  const height = Math.min(DEFAULT_HEIGHT, screenHeight);

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 1280,
    minHeight: 720,
    title: 'Media Smart Kids',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
    show: false,
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    // โหลด UI จาก URL ที่ deploy แล้ว — อัปเดต UI ได้ทันทีโดยไม่ต้อง build Electron ใหม่
    mainWindow.loadURL(__SHELL_URL__);
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('storage:load', () => {
  return loadStorage();
});

ipcMain.handle('storage:save', (_event, data: Record<string, string>) => {
  saveStorage(data);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
