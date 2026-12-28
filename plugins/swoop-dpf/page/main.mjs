// SPDX-License-Identifier: CC0-1.0
// Swoop inside the plugin and the app (plugins/swoop-dpf). The page is the browser's (apps/swoop/page.mjs); this
// file gives it the shell: its sound plays in C++ (Menagerie's engines, core/SwoopCore.hpp) through the host or
// the app's audio device, its MPE goes out on the plugin's MIDI output, the chords held on the plugin's MIDI input
// lead, takes are saved through the shell's dialog, and the session comes back with the host's project. Swoop MIDI,
// the MIDI-effect version, says so in its answer to swoopHello (midiOnly): the page then shows no sound of its own.
import { startPage } from "../../../apps/swoop/page.mjs";
import { shellLibrary } from "../../../packages/ui/handoff.js";
import { createShell, soundMessages, outMessage, b64ToBytes, bytesToB64 } from "./shell.mjs";

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);

let onFile = null;
shell.on("fileOpened", (p) => {
  if (!onFile || !p.b64) return;
  const fn = onFile; onFile = null;
  fn({ name: p.name || "file", bytes: b64ToBytes(p.b64) });
});

const page = startPage({
  // Continue with… keeps a copy in the suite library for the other piece (packages/ui/handoff.js)
  handoffs: shellLibrary(shell.ask),
  async connect(part) {
    return { post: (m) => { for (const [id, payload] of soundMessages(part, m)) shell.send(id, payload); } };
  },
  level(part, level) { shell.send("swoopLevel", { part, level }); },
  out: "host",
  send(bytes) { const [id, payload] = outMessage(bytes); shell.send(id, payload); },
  saveBytes(name, bytes) { shell.send("enkerliSaveFile", { name, b64: bytesToB64(bytes) }); },
  openFile: () => new Promise((ok) => { onFile = ok; shell.send("enkerliOpenFile", { patterns: "*.mid;*.midi" }); }),
  store: null,
  keep(session) { shell.send("swoopKeep", { session }); },
  hostChords: true,
});
window.__SWOOP_PAGE__ = page;

// the chords held on the plugin's MIDI input
shell.on("swoopHeard", (p) => page.heard({ mask: p.mask | 0, bass: p.bass | 0 }));
// the suite's messages as SysEx on the plugin's MIDI input (a shared progression, a bar plan with its next chord)
shell.on("swoopSuite", (p) => { if (Array.isArray(p.bytes)) page.suiteFrame(p.bytes); });
// Swoop's part added to a group take (core/SwoopTakes.hpp)
shell.on("swoopTakeAnswered", (p) => page.answered(p ?? {}));
// a keep call Swoop read and added nothing to, and why
shell.on("swoopTakeNote", (p) => { if (p?.text) page.frame.say(p.text); });
// what the host kept with its project
shell.on("swoopSession", (p) => {
  if (p.midiOnly) page.midiOnly(true);
  if (p.session) page.restore(p.session);
  page.checkArrivals();   // what another piece left for Swoop in the suite library
});
shell.send("swoopHello");
