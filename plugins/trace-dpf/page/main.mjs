// Trace inside the plugin and the app (plugins/trace-dpf). The page is the browser's (apps/trace/page.mjs);
// this file gives it the shell: files through the shell's dialogs, the host's track recorded by the plug-in
// (core/TraceCore.hpp) and its input level in the status row, the last curve kept with the host's project, shown
// again when the page opens, and "Keep as a take", which puts the line (MPE MIDI, the recording, the curve) in the
// suite's takes.
import { startPage } from "../../../apps/trace/page.mjs";
import { shellLibrary } from "../../../packages/ui/handoff.js";
import { createShell, b64ToBytes, bytesToB64, takeCollector } from "./shell.mjs";

// The frame (packages/ui/components/plugin-frame.js) learns it is in a shell from this flag, set before startPage
// mounts it: Continue with… then saves files named for the piece that reads them, and the status row says
// Input · the track, Output · passes audio through, Clock · host.
window.__ENKERLI_SHELL__ = true;

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);
const SOUNDS = "*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf";

let onFile = null;
shell.on("fileOpened", (p) => {
  if (!onFile || !p.b64) return;
  const bytes = b64ToBytes(p.b64);
  onFile({ name: p.name || "recording", size: bytes.length, type: "", arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
});

// The recording comes back in pieces; whoever asked for it waits for the last one.
const collector = takeCollector();
let takeWaiter = null;
shell.on("traceTake", (p) => {
  const take = collector.add(p);
  if (take && takeWaiter) { const w = takeWaiter; takeWaiter = null; w(take); }
});
const nextTake = () => new Promise((ok) => { takeWaiter = ok; });

const page = startPage({
  // Continue with… keeps a copy in the suite library for the other piece (packages/ui/handoff.js)
  handoffs: shellLibrary(shell.ask),
  save(name, data) {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    shell.send("enkerliSaveFile", { name, b64: bytesToB64(bytes) });
  },
  openFiles(fn) { onFile = fn; shell.send("enkerliOpenFile", { patterns: SOUNDS }); },
  capture: {
    start() { shell.send("traceListen", { on: true }); },
    stop() { const got = nextTake(); shell.send("traceListen", { on: false }); return got; },
  },
  remember(state) { shell.send("traceRemember", { state: JSON.stringify(state) }); },
  // Into the suite's takes folder and library, where the Take Player finds it (TakeMessages.hpp).
  keepTake: ({ piece, folder, files, itemText }) => shell.ask("enkerliTakeImport",
    { piece, folder, files: files.map((f) => ({ name: f.name, b64: bytesToB64(f.data) })), item: itemText },
    "enkerliTakeImported", (p) => p.folder === folder),
});

// The input level the plug-in measures (traceLevel, up to 20 times a second while it moves): the status row's meter.
shell.on("traceLevel", (p) => page.setInputLevel(p));

// Exports are save dialogs here.
for (const [id, text] of [["saveCsv", "Export CSV…"], ["saveJson", "Export JSON…"], ["saveMidi", "Export MIDI…"], ["saveSvg", "Export the drawing (SVG)…"]]) {
  const b = document.getElementById(id); if (b) b.textContent = text;
}

// The session: the curve the host kept with its project, and a recording still in the plug-in's memory.
shell.on("traceSession", async (p) => {
  page.setTrackSeconds(p.takeSeconds || 0); // the status row: how much of the track the plug-in holds
  if (typeof p.curve === "string" && p.curve) { try { const s = JSON.parse(p.curve); if (s.profile) page.setProfile(s.profile); if (s.hear) page.setHear(s.hear); } catch { /* */ } }
  if (p.takeSeconds > 0) {
    const got = nextTake();
    shell.send("traceSendTake");
    const take = await got;
    page.openAudio({ x: take.channels[0], sampleRate: take.sampleRate, name: "track.wav" });
    return;
  }
  if (typeof p.curve === "string" && p.curve) {
    try { const s = JSON.parse(p.curve); if (s.profile) page.setProfile(s.profile); if (s.curve) page.showCurve(s.curve, s.name || "kept take"); } catch { /* not a curve: leave the page empty */ }
  }
});
shell.send("traceHello");
