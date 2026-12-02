// src/main.ts
import { app, BrowserWindow, ipcMain, screen, desktopCapturer } from "electron";
import * as path from "path";
import { CROP_WIDTH, CROP_HEIGHT } from "./config";

let win: BrowserWindow | null = null;

function createWindow() {
  win = new BrowserWindow({
    width: 700,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "../src/renderer/index.html"));
  win.webContents.openDevTools();
}

/**
 * IPC handler — returns a JPEG crop centred on the cursor + cursor coords.
 * The cursor is ALWAYS at the centre of the returned image, so the VLM
 * never has to locate a tiny arrow.
 */
ipcMain.handle("capture-screen", async () => {
  const cursor = screen.getCursorScreenPoint();   // DIP coords, {x, y}

  const sources = await desktopCapturer.getSources({
    types: ["screen"],
    thumbnailSize: { width: 1920, height: 1080 },
  });
  const img = sources[0].thumbnail;

  // Crop a 600×400 region centred on the cursor
  const halfW = CROP_WIDTH / 2;
  const halfH = CROP_HEIGHT / 2;
  const cropX = Math.max(0, Math.round(cursor.x - halfW));
  const cropY = Math.max(0, Math.round(cursor.y - halfH));

  const cropRect = {
    x: Math.min(cropX, img.getSize().width - CROP_WIDTH),
    y: Math.min(cropY, img.getSize().height - CROP_HEIGHT),
    width: CROP_WIDTH,
    height: CROP_HEIGHT,
  };
  const cropped = img.crop(cropRect);

  return {
    imageBase64: cropped.toJPEG(80).toString("base64"),
    cursor,
  };
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});