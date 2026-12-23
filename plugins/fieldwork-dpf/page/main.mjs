// Fieldwork inside the plugin and the app (plugins/fieldwork-dpf). The page is the browser's (apps/fieldwork/page.mjs);
// this file gives it the shell: the study goes to the C++ voice, which plays it through the host or the app's
// audio device; files come through the shell's dialogs; a study can be kept in the suite library. The session
// (the study and its settings) comes back when the page opens.
import { startPage } from "../../../apps/fieldwork/page.mjs";
import { createShell, b64ToBytes, bytesToB64, voiceMessages, libraryFileFor } from "./shell.mjs";
import sample from "../../../packages/fieldwork/examples/clair-air-choir.study.json";

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);
const SOUNDS = "*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf";

let onFile = null;
shell.on("fileOpened", (p) => {
  if (!onFile || !p.b64) return;
  const bytes = b64ToBytes(p.b64);
  onFile({ name: p.name || "sound", size: bytes.length, type: "", arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
});

const page = startPage({
  async makeVoice() { return { post: (m) => { for (const [id, payload] of voiceMessages(m)) shell.send(id, payload); } }; },
  async sampleStudy() { return sample; },
  save(name, data) {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    shell.send("enkerliSaveFile", { name, b64: bytesToB64(bytes) });
  },
  canProbe: false,
  openFiles(fn) { onFile = fn; shell.send("enkerliOpenFile", { patterns: SOUNDS }); },
  async keepInLibrary(item) {
    const file = libraryFileFor(item);
    const got = await shell.ask("enkerliLibrarySave", { file, text: JSON.stringify(item, null, 1) }, "enkerliLibrarySaved", (p) => p.file === file);
    if (!got.ok) throw new Error(got.error || "the library didn't take it");
    return file;
  },
});

// Downloads are save dialogs here.
for (const [id, text] of [["saveStudy", "Save the study…"], ["saveEntries", "Save catalogue entries…"], ["saveProbe", "Save the probe recording…"]]) {
  const b = document.getElementById(id); if (b) b.textContent = text;
}

// The session: the study the host kept with its project, and how it was set.
shell.on("fieldworkSession", (p) => {
  if (p.settings) page.setSettings(p.settings);
  if (typeof p.study === "string" && p.study) { try { page.openStudy(JSON.parse(p.study)); } catch { /* not a study: leave the page empty */ } }
});
shell.send("fieldworkHello");
