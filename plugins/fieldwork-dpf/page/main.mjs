// SPDX-License-Identifier: CC0-1.0
// Fieldwork inside the plugin and the app (plugins/fieldwork-dpf). The page is the browser's (apps/fieldwork/page.mjs);
// this file gives it the shell: the study goes to the C++ voice, which plays it through the host or the app's
// audio device; files come through the shell's dialogs; a study, and the Sound lab's sounds, can be saved in the
// suite library. The session (the study and its settings) comes back when the page opens; with none, the sample
// study opens. The Sound lab's matcher runs in a worker built into the page (WebUI/build.mjs bundles work.js as
// text, window.__FIELDWORK_WORK__). Its sounds can't be heard here: the C++ voice plays studies only.
window.__ENKERLI_SHELL__ = true;
import { startPage } from "../../../apps/fieldwork/page.mjs";
import { createShell, b64ToBytes, bytesToB64, voiceMessages, libraryFileFor, presetFileFor } from "./shell.mjs";
import { shellLibrary } from "../../../packages/ui/handoff.js";
import sample from "../../../packages/fieldwork/examples/vsco-solo-violin.study.json";

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);
const SOUNDS = "*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf";

let onFile = null;
shell.on("fileOpened", (p) => {
  if (!onFile || !p.b64) return;
  const bytes = b64ToBytes(p.b64);
  onFile({ name: p.name || "file", size: bytes.length, type: "", text: async () => new TextDecoder().decode(bytes), arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
});

async function librarySave(file, item) {
  const got = await shell.ask("enkerliLibrarySave", { file, text: JSON.stringify(item, null, 1) }, "enkerliLibrarySaved", (p) => p.file === file);
  if (!got.ok) throw new Error(got.error || "the library didn't take it");
  return file;
}

const page = startPage({
  async makeVoice() { return { post: (m) => { for (const [id, payload] of voiceMessages(m)) shell.send(id, payload); } }; },
  voiceNeedsContext: false,
  autoSample: false,
  async sampleStudy() { return structuredClone(sample); },
  save(name, data) {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    shell.send("enkerliSaveFile", { name, b64: bytesToB64(bytes) });
  },
  canProbe: false,
  openFiles(fn) { onFile = fn; shell.send("enkerliOpenFile", { patterns: SOUNDS }); },
  keepInLibrary: (item) => librarySave(libraryFileFor(item), item),
  // Continue with… keeps a copy in the suite library for the other piece (packages/ui/handoff.js)
  handoffs: shellLibrary(shell.ask),
  lab: {
    // work.js, bundled into this page by WebUI/build.mjs: a worker from its text (no files beside the page here)
    worker() {
      const url = URL.createObjectURL(new Blob([window.__FIELDWORK_WORK__ || ""], { type: "text/javascript" }));
      const w = new Worker(url);
      const end = w.terminate.bind(w);
      w.terminate = () => { end(); URL.revokeObjectURL(url); };
      return w;
    },
    async keepPreset(item) {
      try { const file = await librarySave(presetFileFor(item), item); return { ok: true, where: "the suite library", file }; }
      catch (e) { return { ok: false, error: e.message }; }
    },
    pickFile(patterns, fn) { onFile = fn; shell.send("enkerliOpenFile", { patterns }); },
  },
});
window.__FIELDWORK_PAGE__ = page;

// The session: the study the host kept with its project, and how it was set; with none, the sample study.
let sessionCame = false;
shell.on("fieldworkSession", async (p) => {
  sessionCame = true;
  let opened = false;
  if (typeof p.study === "string" && p.study) { try { opened = await page.openStudy(JSON.parse(p.study)); } catch { opened = false; } }
  if (!opened && !page.study()) await page.openSample();
  if (p.settings) page.setSettings(p.settings);
  page.checkArrivals();   // what another piece left for Fieldwork in the suite library
});
shell.send("fieldworkHello");
// a shell that never answers (an older build): the sample study, so the first screen still plays
setTimeout(() => { if (!sessionCame && !page.study()) page.openSample(); }, 2500);
