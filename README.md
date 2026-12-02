# Screen Voice Assistant

An Electron app that reads your screen, knows where your cursor is,
and talks to you about what it sees — powered by Groq vision + Azure speech.

## Requirements
- Node 18+
- A Groq API key (https://console.groq.com)
- An Azure Speech key (https://portal.azure.com)

## macOS permissions
1. System Settings → Privacy & Security → **Screen Recording** → enable Electron
2. System Settings → Privacy & Security → **Accessibility** → enable Electron

## Setup
1. `npm install`
2. Copy `.env.example` → `.env` and fill in your keys
3. `npm start`

## How it works
- `main.ts` captures the screen via `desktopCapturer` and crops a 600×400
  region centred on the cursor.
- `renderer.ts` sends that crop to Groq's `llama-4-scout` vision model,
  gets a 2–3 sentence description, and speaks it via Azure TTS.
- The XState machine handles `idle → watching → speaking → listening`.

## License
GPL-3.0 (because `speechstate` is GPL-3.0).