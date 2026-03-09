/// <reference types="vite/client" />

interface ElectronAPI {
  getAppVersion: () => Promise<string>;
  platform: string;
}

interface Window {
  electronAPI?: ElectronAPI;
}
