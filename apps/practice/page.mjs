// SPDX-License-Identifier: CC0-1.0
// Practice's page, the same in a browser (app.js) and in the plugin and the app (plugins/practice-dpf/page/
// main.mjs): the suite's plugin frame around the panel (docs/excerpts/practice-panel.mjs), and what to start
// from beyond its starters and the call you write: a MIDI file, or, where there is a shell, one of your takes.
// Whoever starts the page says what it can do:
//
//   openMidi()             → { name, bytes }   a MIDI file (a file input in a browser, the shell's dialog)
//   takes()                → [{ label, detail, load() → bytes }]   your takes with notes (the plugin only)
//   keepTake, saveFile, openFile, models, band, store: passed on to the panel (practice-panel.mjs says what)
//   shell                  inside a plugin or an app (the frame finds out by itself when not given)
//   frame                  false: no plugin frame (the panel alone)
//   receive                what another piece left for Practice (handoff.js's receive), taken once on load
//
// Returns { practice, use(name, bytes), frame, ready }: the panel, a way to start from a MIDI file's bytes, the
// frame, and a promise that settles once anything another piece left has been taken.
import { mountPractice } from "../../docs/excerpts/practice-panel.mjs";
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import { PIECES, inShell, offer, arrivals, receive as receiveHandoff } from "../../packages/ui/handoff.js";

/** "2026-12-24 10-00-00 Alto line.mid" → "2026-12-24 10-00-00 Alto line". */
export const titleOf = (name) => String(name || "").replace(/^.*[\\/]/, "").replace(/\.midi?$/i, "") || "MIDI file";

/** A MIDI file's bytes as the player reads them (player.js's parseMIDI): { notes, bpm, meter, parts, … }. */
export function readMidi(bytes) {
  const parse = globalThis.VanePlayer?.parseMIDI;
  if (!parse) throw new Error("the MIDI reader isn't on this page");
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (String.fromCharCode(...u8.slice(0, 4)) !== "MThd") throw new Error("that isn't a MIDI file");
  return parse(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength));
}

const MODE = { along: "Play along", exchange: "Trade phrases" };
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
/** "bars 5–8", or "bar 12" for a window of one bar (from: the first bar, counted from 0). */
const barSpan = (from, n) => (n === 1 ? `bar ${from + 1}` : `bars ${from + 1}–${from + n}`);

/** The status row's words: what the page can observe of its input, its output and its clock. */
export function statusOf(sum, shell) {
  const { host, midi, keys, noteSeen } = sum.input;
  const extra = keys ? " · computer keys" : "";
  const input = shell
    ? { text: (host ? "Host MIDI, notes seen" : "Host MIDI") + extra, on: host || noteSeen }
    : { text: midi.length ? `Web MIDI · ${midi.join(", ")}${extra}` : keys ? "Computer keys" : "Listening for Web MIDI", on: noteSeen };
  return {
    input,
    output: shell ? "Local preview · this window, not the host" : "This browser",
    clock: shell ? `Own tempo · ${sum.bpm} BPM, not the host's` : `Own tempo · ${sum.bpm} BPM`,
  };
}
const currentOf = (sum) => ({ label: sum.title, detail: `${plural(sum.bars, "bar")} · ${sum.bpm} BPM · ${MODE[sum.mode]}`, changed: sum.changed });

export function startPage({ openMidi = null, takes = null, keepTake = null, saveFile = null, openFile = null, models = null, band = null, store = globalThis.localStorage, doc = document,
  shell = inShell(), frame: wantFrame = true, receive = receiveHandoff, handoffs: library = null } = {}) {
  const $ = (id) => doc.getElementById(id);
  let chosen = null;   // { title, midi }: the take or file to start from

  const frame = wantFrame
    ? mountPluginFrame({ app: "practice", shell, idle: shell ? "Choose how to play, then Start. The sound is this window's own." : "Choose how to play, then Start." })
    : null;
  const say = (t) => { $("from-say").textContent = t; frame?.say(t); };

  const practice = mountPractice($("practice-box"), {
    getTake: () => chosen, takeLabel: "The MIDI file or take I opened",
    keepTake, saveFile, openFile, models, band, store, shell,
    startExtras: $("from"),
    tell: frame ? (t) => frame.say(t) : null,
    onChange: frame ? (sum) => { frame.setCurrent(currentOf(sum)); frame.setStatus(statusOf(sum, shell)); } : null,
  });

  if (frame) {
    // Start, the turn and the tempo stay in view under the frame's head while the page scrolls.
    const fit = () => frame.root.style.setProperty("--pr-sticky-top", `${frame.head.offsetHeight || 0}px`);
    fit();
    if (globalThis.ResizeObserver) new ResizeObserver(fit).observe(frame.head);
    const sum = practice.summary();
    frame.setCurrent({ ...currentOf(sum), changed: false });
    frame.setStatus(statusOf(sum, shell));
    // Continue with…: the practice as MIDI, for a piece that plays MIDI (a copy; the practice stays here).
    const offerSave = saveFile ? (name, mime, data) => saveFile(new Blob([data], { type: mime }), name) : null;
    frame.setContinue([{
      label: "Play this practice in Menagerie", note: "The line, what you played and the replies, as MIDI",
      shellLabel: library ? "Keep this practice for Menagerie" : "Export this practice for Menagerie (.mid)",
      shellNote: library ? "Kept in the suite library; Menagerie offers it when it next opens" : "A MIDI file to open in Menagerie",
      unavailable: () => (practice.sessionMidi() ? null : "Play or trade first: there is nothing to carry yet."),
      run: () => {
        const got = practice.sessionMidi();
        const filename = `${got.title.replace(/[\\/:*?"<>|]/g, "-")}.mid`;
        return offer("menagerie", { from: "practice", kind: "midi", name: got.title, detail: `${plural(got.bars, "bar")} at ${got.bpm} BPM`, filename, mime: "audio/midi", bytes: got.bytes },
          { saveFile: offerSave, shell, library });
      },
    }]);
  }

  /** Starts from a MIDI file's bytes (up to four bars, from bar `fromBar`: 1 unless given). True when it could. */
  function use(name, bytes, { fromBar = 1 } = {}) {
    try {
      const midi = readMidi(bytes);
      if (!midi?.notes?.length) { say(`${titleOf(name)} has no notes to practise with.`); return false; }
      chosen = { title: titleOf(name), midi };
      practice.useTake({ fromBar });
      const { from, total, bars: n } = practice.state().takeWindow;
      const bars = from === 0 && n >= total ? `the whole of it (${plural(total, "bar")})` : `${barSpan(from, n)} of ${total}`;
      say(`Practising from ${chosen.title}: ${bars}${midi.bpm > 0 ? `, at ${Math.round(midi.bpm)} BPM` : ""}.`);
      return true;
    } catch (err) {
      say(`${titleOf(name)} couldn't be read: ${err.message}.`);
      return false;
    }
  }

  if (openMidi) $("from-file").addEventListener("click", async () => {
    const got = await openMidi();
    if (got) use(got.name, got.bytes);
  });
  else $("from-file").hidden = true;

  if (takes) {
    $("from-look").hidden = false;
    $("from-look").addEventListener("click", async () => {
      const list = $("from-list");
      say("Looking in the library…");
      let rows;
      try { rows = await takes(); } catch (err) { say(`The library couldn't be read: ${err.message}.`); return; }
      list.replaceChildren();
      if (!rows.length) { list.hidden = true; say("No takes with notes yet. Keep one in any piece of the suite (Twirl, Serpe, Vane, GloriArp…), then look again."); return; }
      for (const r of rows) {
        const b = doc.createElement("button");
        b.type = "button";
        const t = doc.createElement("b"); t.textContent = r.label;
        const d = doc.createElement("span"); d.textContent = r.detail;
        b.append(t, d);
        b.addEventListener("click", async () => {
          for (const o of list.querySelectorAll("button[aria-current]")) o.removeAttribute("aria-current");
          b.setAttribute("aria-current", "true");
          say(`Opening ${r.label}…`);
          try { use(r.label, await r.load()); } catch (err) { say(`${r.label} couldn't be opened: ${err.message}.`); }
        });
        const li = doc.createElement("li"); li.append(b); list.append(li);
      }
      list.hidden = false;
      say(`${rows.length} take${rows.length === 1 ? "" : "s"} with notes, newest first. Choose one to practise from.`);
      list.querySelector("button")?.focus();
    });
  }

  // Something another piece left for Practice (Continue with… on the site): MIDI starts the session from it;
  // anything else is named, with the piece that reads it, and changes nothing here.
  async function takeArrival(got) {
    const where = `From ${got.fromName}: ${got.name}`;
    if (got.kind !== "midi") {
      const other = Object.entries(PIECES).find(([k, p]) => k !== "practice" && p.reads.includes(got.kind));
      const acts = other ? [{ label: `Open it in ${other[1].name}`, run: async () => {
        const bytes = new Uint8Array(await got.file.arrayBuffer());
        const r = await offer(other[0], { from: got.from, kind: got.kind, name: got.name, detail: got.detail, filename: got.filename, mime: got.mime, bytes }, { shell, library });
        frame?.say(r.text);
      } }] : [];
      const what = { "fieldwork-study": "a Fieldwork study", "menagerie-preset": "a Menagerie sound", audio: "a recording" }[got.kind] || got.kind;
      const text = `${where} is ${what}, which Practice can't play along with. Nothing here changed.`;
      if (frame) frame.arrival(text, acts); else say(text);
      return got;
    }
    const bytes = new Uint8Array(await got.file.arrayBuffer());
    if (!use(got.name, bytes)) { if (frame) frame.arrival(`${where} couldn't be read as MIDI. Nothing here changed.`); return got; }
    const { from, total, bars: shown } = practice.state().takeWindow, bpm = practice.state().settings.bpm;
    const text = `${where} · ${plural(shown, "bar")} at ${bpm} BPM${shown < total ? ` (${barSpan(from, shown)} of ${total})` : ""}`;
    if (frame) frame.arrival(text, [
      { label: "Start", run: () => practice.toggle() },
      ...(total > 1 ? [{ label: "Choose other bars", run: () => practice.focusBars(), close: false }] : []),
    ]);
    return got;
  }
  const arrived = receive ? receive("practice") : null;
  const ready = arrived ? takeArrival(arrived) : Promise.resolve(null);
  // in a plugin or an app, what another piece left for Practice waits in the suite library instead
  const checkArrivals = () => (library && frame ? arrivals("practice", { library, frame, take: (got) => takeArrival(got) }) : Promise.resolve([]));

  return { practice, use, frame, ready, checkArrivals };
}
