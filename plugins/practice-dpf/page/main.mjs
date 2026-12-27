// Practice inside the plugin and the app (plugins/practice-dpf). The page is the browser's (apps/practice/
// page.mjs); this file gives it the shell (core/PracticeCore.hpp): notes and breath coming into the plugin (or
// the app's MIDI inputs, core/HeardNotes.hpp, "practiceHeard"), your takes from the suite library and the takes
// folders, a MIDI file through the shell's dialog, GloriArp's score-line models for the partner's replies, the
// band (practice-band.mjs) for the relay's bar 4, a practice kept as a take in the library (private, and
// training material only if marked so, like every take), and the panel's settings kept with the host's project.
import { startPage } from "../../../apps/practice/page.mjs";
import { createShell } from "./shell.mjs";
import { shellLibrary } from "../../../packages/ui/handoff.js";
import { takeChoices, midiOfTake, practicePlan, sessionStore } from "./takes.mjs";
import { practiceModel } from "./practice-model.mjs";
import { bandBar } from "./practice-band.mjs";

// The frame (packages/ui/components/plugin-frame.js) reads this: Practice is in a shell, so its status row says
// what a plugin can observe (host MIDI in; the page's own sound and tempo, not the host's).
window.__ENKERLI_SHELL__ = true;
const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);
let page = null;

// Notes heard before the panel is up are dropped: they are too old to place by then.
shell.on("practiceHeard", (list) => {
  if (!page || !Array.isArray(list)) return;
  const origin = performance.timeOrigin;
  page.practice.heard(list.map(([ms, status, d1, d2]) => ({ ms: ms - origin, status, d1, d2 })));
});

async function start() {
  const kept = await shell.session();   // what the host's project kept, or {} (a new project, or no shell)
  let store = null;
  try { store = window.localStorage; } catch { /* no page storage: the project still keeps it */ }
  page = startPage({
    shell: true,
    // Continue with… keeps a copy in the suite library for the other piece (packages/ui/handoff.js)
    handoffs: shellLibrary(shell.ask),
    store: sessionStore(kept, store, (k, v) => shell.remember(k, v)),
    openMidi: () => shell.openFile("*.mid;*.midi"),
    takes: async () => {
      const choices = takeChoices(await shell.libraryTakes());
      let listing = null;
      const folders = async () => (listing ??= await shell.takeFolders());
      return choices.map((c) => ({
        label: c.label, detail: c.detail,
        load: async () => midiOfTake(c.take, { listing: c.take.folderName ? await folders() : null, read: (p, f) => shell.read(p, f) }),
      }));
    },
    // The shell's dialogs: saving a feel or a vocabulary, opening one (Motifs Exchange's and Relay's open here too).
    saveFile: async (blob, name) => shell.saveFile(name, new Uint8Array(await blob.arrayBuffer())),
    openFile: (patterns) => shell.openFile(patterns),
    band: bandBar,
    models: async () => {
      const out = [];
      for (const { title, text } of await shell.libraryScoreModels()) { try { out.push(practiceModel(text, title)); } catch { /* not one this reads */ } }
      return out;
    },
    keepTake: async (bytes, { title, parts }) => {
      const r = await shell.importTake(practicePlan(bytes, title, parts));
      if (!r.ok && !r.already) throw new Error(r.error || "the library didn't take it");
      return `${title} is kept in the library as a take, private to you. The Take Player lists it with the others.`;
    },
  });
}
start().then(() => page?.ready).then(() => page?.checkArrivals?.());   // then what another piece left for Practice in the library
