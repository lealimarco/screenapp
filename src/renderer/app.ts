// src/renderer/app.ts
import { createActor } from "xstate";
import { machine } from "./renderer";

const actor = createActor(machine).start();

// Forward speechstate events back to the machine
actor.getSnapshot().context.spstRef.subscribe((snap: any) => {
  if (snap.matches?.("recognising") && snap.context?.message) {
    actor.send({ type: "ASK_DONE", transcript: snap.context.message });
  }
  if (snap.matches?.("speakingDone") || snap.matches?.("done")) {
    actor.send({ type: "SPEECH_DONE" });
  }
});

// UI bindings
document.getElementById("lookBtn")!.addEventListener("click", () => {
  document.getElementById("status")!.textContent = "Capturing…";
  actor.send({ type: "LOOK" });
});

document.getElementById("askBtn")!.addEventListener("click", () => {
  actor.send({ type: "ASK" });
});

// Enable the "ask" button once we have seen at least one frame
actor.subscribe((snap) => {
  const btn = document.getElementById("askBtn") as HTMLButtonElement;
  btn.disabled = !snap.context.lastImage;
});