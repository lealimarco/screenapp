// src/types.d.ts
export {};

declare global {
  interface Window {
    api: {
      captureScreen: () => Promise<{
        imageBase64: string;
        cursor: { x: number; y: number };
      }>;
    };
  }
}