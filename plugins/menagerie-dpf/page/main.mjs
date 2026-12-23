// Menagerie inside the plugin and the app (plugins/menagerie-dpf). The page is the browser's (apps/menagerie/page.mjs);
// this file gives it the shell: its sound goes to the C++ engines, which play through the host or the app's audio
// device; the slow work (matching a recording, building a bridge) runs in a worker built into the page; files come
// through the shell's dialogs. The session (the preset, drift and a morph) comes back when the page opens.
import { startPage } from "../../../apps/menagerie/page.mjs";
import { createShell, b64ToBytes, workletMessages, unwirePreset } from "./shell.mjs";

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);

let onFile = null;
shell.on("fileOpened", (p) => {
  if (!onFile || !p.b64) return;
  const bytes = b64ToBytes(p.b64), fn = onFile; onFile = null;
  fn({ name: p.name || "file", size: bytes.length, type: "", text: async () => new TextDecoder().decode(bytes), arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
});

let hear = () => {};
shell.on("menagerieT", (p) => hear({ t: p.t }));
shell.on("menagerieTuningState", (p) => page.tuningState(p));
shell.on("menagerieWandered", (p) => hear({ params: p.params }));

const page = startPage({
  async connect(onMessage) {
    hear = onMessage;
    return { post: (m) => { for (const [id, payload] of workletMessages(m)) shell.send(id, payload); } };
  },
  // work.js, bundled into this page by WebUI/build.mjs: a worker from its text (no files beside the page here)
  worker() {
    const url = URL.createObjectURL(new Blob([window.__MENAGERIE_WORK__ || ""], { type: "text/javascript" }));
    const w = new Worker(url);
    const end = w.terminate.bind(w);
    w.terminate = () => { end(); URL.revokeObjectURL(url); };
    return w;
  },
  saveText(name, text) {
    const bytes = new TextEncoder().encode(text);
    let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    shell.send("enkerliSaveFile", { name, b64: btoa(s) });
  },
  pickFile(patterns, fn) { onFile = fn; shell.send("enkerliOpenFile", { patterns }); },
  midi: false, // the host's MIDI (or the app's MIDI inputs) reach the engines directly
});

// Downloads are save dialogs here.
const saveButton = document.getElementById("save");
if (saveButton) saveButton.textContent = "Save preset…";

// The session: what the host kept with its project. The sound is already playing it; the page shows it.
// The page asks first and starts its sound after, so what it sends on starting is the session's own preset.
shell.on("menagerieSession", (p) => {
  const session = p.session || {};
  page.drift(session.drift || null);
  if (session.rig) page.rig(session.rig);
  if (session.tuning) page.tuning(session.tuning);
  // the session's play settings are the preset's from now on (the page sends them with it)
  if (typeof p.preset === "string" && p.preset) { try { page.load({ ...unwirePreset(JSON.parse(p.preset)), ...(session.play ? { play: session.play } : {}) }); } catch { /* not a preset: leave the page as it is */ } }
  if (session.plan) page.morph({ ...session.plan, a: unwirePreset(session.plan.a), b: unwirePreset(session.plan.b), ...(session.plan.bridge ? { bridge: unwirePreset(session.plan.bridge) } : {}) }, session.t ?? 0);
  else page.start();
});
shell.send("menagerieHello");
