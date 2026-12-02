// src/preload.ts
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  captureScreen: (): Promise<{ imageBase64: string; cursor: { x: number; y: number } }> =>
    ipcRenderer.invoke("capture-screen"),
});