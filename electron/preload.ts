import { contextBridge, ipcRenderer } from 'electron';

export interface KeyCraftBridge {
  loadProgress: () => Promise<unknown | null>;
  saveProgress: (data: unknown) => Promise<{ ok: boolean }>;
}

const api: KeyCraftBridge = {
  loadProgress: () => ipcRenderer.invoke('progress:load'),
  saveProgress: (data: unknown) => ipcRenderer.invoke('progress:save', data),
};

contextBridge.exposeInMainWorld('keycraft', api);
