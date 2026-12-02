// src/config.ts

export const GROQ_API_KEY = process.env.GROQ_API_KEY ?? "xxxxx";
export const GROQ_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";

export const AZURE_SPEECH_KEY = process.env.AZURE_SPEECH_KEY ?? "xxx";
export const AZURE_REGION = "northeurope";

// Capture settings
export const CROP_WIDTH = 600;
export const CROP_HEIGHT = 400;
export const CAPTURE_INTERVAL_MS = 3000;   // throttle: one capture every 3 s