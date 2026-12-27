// SPDX-License-Identifier: CC0-1.0
// The Lab inside the plugin and the app (plugins/lab-dpf). The page is the browser's (apps/lab/page.mjs); this file
// gives it the shell: its sounds go to Menagerie's C++ (the Lab's plugin is Menagerie's core behind the Lab's
// shell), which plays them through the host or the app's audio device, in Menagerie's own messages
// (menagerie-dpf/page/shell.mjs translates); the slow work (matching, bridges) runs in a worker built into the page
// (WebUI/build.mjs bundles work.js as text, window.__LAB_WORK__); files come through the shell's dialogs; sounds
// are kept in the suite library, and Continue with… leaves copies there for other pieces. When the page opens, the sound the host kept with its project comes back to the
// bench.
window.__ENKERLI_SHELL__ = true;
import { startPage } from "../../../apps/lab/page.mjs";
import { createShell, b64ToBytes, workletMessages, unwirePreset, libraryFileName } from "../../menagerie-dpf/page/shell.mjs";
import { shellLibrary } from "../../../packages/ui/handoff.js";

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);

let onFile = null;
shell.on("fileOpened", (p) => {
  if (!onFile || !p.b64) return;
  const bytes = b64ToBytes(p.b64), fn = onFile; onFile = null;
  fn({ name: p.name || "file", size: bytes.length, type: "", text: async () => new TextDecoder().decode(bytes), arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
});

const page = startPage({
  async makeVoice() { return { post: (m) => { for (const [id, payload] of workletMessages(m)) shell.send(id, payload); } }; },
  voiceNeedsContext: false,
  worker() {
    const url = URL.createObjectURL(new Blob([window.__LAB_WORK__ || ""], { type: "text/javascript" }));
    const w = new Worker(url);
    const end = w.terminate.bind(w);
    w.terminate = () => { end(); URL.revokeObjectURL(url); };
    return w;
  },
  save(name, data) {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    shell.send("enkerliSaveFile", { name, b64: btoa(s) });
  },
  async keepPreset(item) {
    const file = libraryFileName(item.title, item.id);
    try {
      const got = await shell.ask("enkerliLibrarySave", { file, text: JSON.stringify(item) }, "enkerliLibrarySaved", (m) => m.file === file);
      return got.ok ? { ok: true, where: "the suite library", file } : { ok: false, error: got.error || "the library didn't take it" };
    } catch (e) { return { ok: false, error: e.message }; }
  },
  pickFile(patterns, fn) { onFile = fn; shell.send("enkerliOpenFile", { patterns }); },
  // Continue with… keeps a copy in the suite library for the other piece (packages/ui/handoff.js, decision 16)
  handoffs: shellLibrary(shell.ask),
});
// what the tests reach the page by
window.__LAB_PAGE__ = page;

// The session: the sound the host kept with its project. Menagerie's core already plays it; the page shows it.
shell.on("menagerieSession", (p) => {
  if (typeof p.preset === "string" && p.preset) {
    try { page.bench(unwirePreset(JSON.parse(p.preset)), "this project", { toVoice: false }); } catch { /* not a sound: the bench stays empty */ }
  }
  page.checkArrivals();   // what another piece left for the Lab in the suite library
});
shell.send("menagerieHello");
