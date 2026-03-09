import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  platform: process.platform,
  storage: {
    load: () => ipcRenderer.invoke('storage:load') as Promise<Record<string, string>>,
    save: (data: Record<string, string>) => ipcRenderer.invoke('storage:save', data),
  },
});
