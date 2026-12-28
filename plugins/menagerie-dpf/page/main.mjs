// Menagerie inside the plugin and the app (plugins/menagerie-dpf). The page is the browser's (apps/menagerie/page.mjs);
// this file gives it the shell: its sound goes to the C++ engines, which play through the host or the app's audio
// device; the slow work (matching a recording, building a bridge) runs in a worker built into the page; files come
// through the shell's dialogs. The session (the preset, drift and a morph) comes back when the page opens.
import { startPage } from "../../../apps/menagerie/page.mjs";
import { shellLibrary } from "../../../packages/ui/handoff.js";
import { createShell, b64ToBytes, workletMessages, unwirePreset, libraryFileName } from "./shell.mjs";

const bridge = (window.__ENKERLI__ ??= {});
// the frame (packages/ui/components/plugin-frame.js) reads this: no links to other pages here, handoffs save files
window.__ENKERLI_SHELL__ = true;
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
// the host moved one of its parameters (Morph comes as menagerieT): the page shows it
shell.on("menagerieMacroMoved", (p) => hear({ macro: { index: p.index, u: p.u } }));
shell.on("menagerieDriftMoved", (p) => hear({ hostDrift: p.drift ?? null }));
shell.on("menagerieLevelMoved", (p) => hear({ level: p.db }));

const page = startPage({
  // Continue with… keeps a copy in the suite library for the other piece (packages/ui/handoff.js)
  handoffs: shellLibrary(shell.ask),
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
  // kept sounds go to the suite library folder, where every piece of the suite finds them
  library: {
    async list() {
      // Menagerie's own sounds, and Fieldwork's studies, which play as study sounds
      const r = await shell.ask("enkerliLibraryList", { kinds: ["preset", "patch"], formats: ["menagerie-preset", "fieldwork-study"] }, "enkerliLibrary");
      return (r.items || []).map((i) => ({ id: i.id, title: i.title, facets: i.facets || {}, format: i.format, file: i.file }));
    },
    async load(entry) {
      const r = await shell.ask("enkerliLibraryLoad", { file: entry.file }, "enkerliLibraryItem", (m) => m.file === entry.file);
      if (r.error || !r.text) throw new Error(r.error || "nothing in that file");
      return JSON.parse(r.text);
    },
    async save(item) {
      const file = libraryFileName(item.title, item.id);
      return shell.ask("enkerliLibrarySave", { file, text: JSON.stringify(item) }, "enkerliLibrarySaved", (m) => m.file === file);
    },
  },
  last: null, // the host's project keeps the sound (the session)
});

// what a Sounds browser (and the tests) reach the page by
window.__MENAGERIE_PAGE__ = page;

// Downloads are save dialogs here.
const saveButton = document.getElementById("save");
if (saveButton) saveButton.textContent = "Export sound file…";

// The session: what the host kept with its project. The sound is already playing it; the page shows it.
// The page asks first and starts its sound after, so what it sends on starting is the session's own preset.
shell.on("menagerieSession", (p) => {
  const session = p.session || {};
  page.drift(session.drift || null);
  if (typeof session.level === "number") page.level(session.level);
  if (session.rig) page.rig(session.rig);
  if (session.tuning) page.tuning(session.tuning);
  // the session's play settings are the preset's from now on (the page sends them with it)
  if (typeof p.preset === "string" && p.preset) { try { page.load({ ...unwirePreset(JSON.parse(p.preset)), ...(session.play ? { play: session.play } : {}) }); } catch { /* not a preset: leave the page as it is */ } }
  if (session.plan) page.morph({ ...session.plan, a: unwirePreset(session.plan.a), b: unwirePreset(session.plan.b), ...(session.plan.bridge ? { bridge: unwirePreset(session.plan.bridge) } : {}) }, session.t ?? 0);
  else page.start();
  page.checkArrivals();   // what another piece left for Menagerie in the suite library
});
shell.send("menagerieHello");
