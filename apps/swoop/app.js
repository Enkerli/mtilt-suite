// SPDX-License-Identifier: CC0-1.0
// Swoop in a browser: the page (page.mjs) with Menagerie's sound in one AudioWorklet (apps/menagerie/worklet.js,
// the same engines the plugin plays in C++), Web MIDI out, takes as downloads and the session in this browser.
// Run from the built page (node apps/swoop/build.mjs, then dist/index.html), which carries the worklet inside it.
import { startPage } from "./page.mjs";

let ac = null, loaded = null;
const gains = {};

// Browsers let sound start only from a gesture, and for a finger that is the lift, not the touch: a resume() asked
// for on the way down can wait forever. So nothing here waits for resume(), and every gesture asks again until the
// sound runs (which also brings it back after a phone call or a locked screen suspends it).
const wake = () => { if (ac && ac.state !== "running") ac.resume().catch(() => { /* the next gesture asks again */ }); };
for (const type of ["pointerdown", "pointerup", "touchend", "keydown", "click"]) window.addEventListener(type, wake, { capture: true, passive: true });

async function context() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
  wake();
  if (!loaded) {
    const code = window.__SWOOP_WORKLET__;
    const url = code ? URL.createObjectURL(new Blob([code], { type: "text/javascript" })) : new URL("../menagerie/worklet.js", import.meta.url);
    loaded = ac.audioWorklet.addModule(url);
    loaded.catch(() => { loaded = null; });   // so the next touch tries again
  }
  await loaded;
  return ac;
}

startPage({
  async connect(part) {
    const c = await context();
    const node = new AudioWorkletNode(c, "menagerie-voice", { outputChannelCount: [2] });
    gains[part] = c.createGain();
    node.connect(gains[part]).connect(c.destination);
    return { post: (m) => node.port.postMessage(m) };
  },
  level(part, v) { if (gains[part]) gains[part].gain.setTargetAtTime(v * v * 1.6, ac.currentTime, 0.02); },
  out: "web",
  saveBytes(name, bytes) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "audio/midi" }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  },
  store: (() => { try { return window.localStorage; } catch { return null; } })(),
  hostChords: false,
  // the suite's messages in this browser: a progression from ProgGenie or the Workspace, a band's bar plans
  suiteBus: "enkerli-workspace",
});
