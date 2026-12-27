export interface KeyCraftBridge {
  loadProgress: () => Promise<unknown | null>;
  saveProgress: (data: unknown) => Promise<{ ok: boolean }>;
}

declare global {
  interface Window {
    keycraft?: KeyCraftBridge;
  }
}

export {};
