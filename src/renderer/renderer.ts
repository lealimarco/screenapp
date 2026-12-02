// src/renderer/renderer.ts
import { assign, setup, fromPromise } from "xstate";
import { createActor } from "xstate";
import { speechstate } from "speechstate";
import type { Settings } from "speechstate";
import { GROQ_API_KEY, GROQ_MODEL, AZURE_SPEECH_KEY, AZURE_REGION } from "../config";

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

// ----------------------------------------------------------------
// Types
// ----------------------------------------------------------------
type Ctx = {
  spstRef: any;
  description: string;
  lastImage: string | null;
  lastCursor: { x: number; y: number } | null;
  error: string | null;
};

// ----------------------------------------------------------------
// Speechstate settings (Azure)
// ----------------------------------------------------------------
const settings: Settings = {
  azureCredentials: {
    endpoint: `https://${AZURE_REGION}.api.cognitive.microsoft.com/sts/v1.0/issuetoken`,
    key: AZURE_SPEECH_KEY,
  },
  azureRegion: AZURE_REGION,
  asrDefaultCompleteTimeout: 0,
  asrDefaultNoInputTimeout: 20000,
  locale: "en-US",
  ttsDefaultVoice: "en-US-AvaNeural",
  bargeIn: false,
};

// ----------------------------------------------------------------
// Groq vision call (OpenAI-compatible)
// ----------------------------------------------------------------
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

async function describeScreen(imageBase64: string, question?: string): Promise<string> {
  const systemPrompt = question
    ? "You are a screen-reading assistant. The cursor is at the centre of the image. " +
      "Answer the user's question about what is near the cursor in 2–3 short sentences."
    : "You see a crop of the user's screen. The cursor is exactly at the centre. " +
      "Describe what is near the cursor in 2–3 short sentences. " +
      "Name any visible text, buttons, or UI elements. Do not speculate beyond what is visible.";

  const userText = question
    ? `Question: ${question}\nDescribe and answer.`
    : "Describe what is at the centre of the image.";

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: userText },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
            },
          ],
        },
      ],
      max_tokens: 250,
      temperature: 0.4,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.choices[0].message.content.trim();
}

// ----------------------------------------------------------------
// Actors
// ----------------------------------------------------------------
const screenWatcher = fromPromise(async () => {
  const { imageBase64, cursor } = await window.api.captureScreen();
  const description = await describeScreen(imageBase64);
  return { description, imageBase64, cursor };
});

const answerAboutScreen = fromPromise(
  async ({ input }: { input: { imageBase64: string; question: string } }) => {
    const answer = await describeScreen(input.imageBase64, input.question);
    return answer;
  }
);

// ----------------------------------------------------------------
// Machine
// ----------------------------------------------------------------
export const machine = setup({
  types: {
    context: {} as Ctx,
    events: {} as
      | { type: "LOOK" }
      | { type: "ASK" }
      | { type: "SPEECH_DONE" }
      | { type: "ASK_DONE"; transcript: string }
      | { type: "ERROR"; message: string },
  },
  actors: { screenWatcher, answerAboutScreen },
}).createMachine({
  id: "screen-voice",
  initial: "idle",
  context: ({ spawn }) => ({
    spstRef: spawn(speechstate, { input: settings }),
    description: "",
    lastImage: null,
    lastCursor: null,
    error: null,
  }),
  states: {
    idle: {
      on: {
        LOOK: "watching",
        ASK: { target: "listening", guard: ({ context }) => !!context.lastImage },
      },
    },

    // --- Look at cursor → describe → speak ---
    watching: {
      invoke: {
        src: "screenWatcher",
        onDone: {
          target: "speaking",
          actions: assign({
            description: ({ event }) => event.output.description,
            lastImage: ({ event }) => event.output.imageBase64,
            lastCursor: ({ event }) => event.output.cursor,
            error: null,
          }),
        },
        onError: {
          target: "idle",
          actions: assign({ error: ({ event }) => String(event.error) }),
        },
      },
    },

    speaking: {
      entry: ({ context }) => {
        context.spstRef.send({ type: "SPEAK", value: context.description });
        document.getElementById("transcript")!.textContent = context.description;
        document.getElementById("status")!.textContent = "Speaking…";
      },
      on: {
        SPEECH_DONE: "idle",
        // If the user speaks while the assistant is speaking, capture the next question
        ASK: "listening",
      },
    },

    // --- User asks a follow-up question about what they saw ---
    listening: {
      entry: () => {
        document.getElementById("status")!.textContent = "Listening…";
      },
      always: {
        // speechstate ASR start — see the note below on wiring this
      },
      on: {
        ASK_DONE: {
          target: "answering",
          actions: assign({ description: ({ event }) => event.transcript }),
        },
        ERROR: { target: "idle", actions: assign({ error: ({ event }) => event.message }) },
      },
    },

    answering: {
      invoke: {
        src: "answerAboutScreen",
        input: ({ context }) => ({
          imageBase64: context.lastImage!,
          question: context.description,
        }),
        onDone: {
          target: "speaking",
          actions: assign({ description: ({ event }) => event.output }),
        },
        onError: {
          target: "idle",
          actions: assign({ error: ({ event }) => String(event.error) }),
        },
      },
    },
  },
});