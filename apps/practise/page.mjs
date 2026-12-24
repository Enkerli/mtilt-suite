// SPDX-License-Identifier: CC0-1.0
// Practise's page, the same in a browser (app.js) and in the plugin and the app (plugins/practise-dpf/page/
// main.mjs): the panel (docs/excerpts/practice-panel.mjs), and what to start from beyond its starters and the
// chart you write: a MIDI file, or, where there is a shell, one of your takes. Whoever starts the page says
// what it can do:
//
//   openMidi()             → { name, bytes }   a MIDI file (a file input in a browser, the shell's dialog)
//   takes()                → [{ label, detail, load() → bytes }]   your takes with notes (the plugin only)
//   keepTake, saveFile, openFile, models, band, store: passed on to the panel (practice-panel.mjs says what)
//
// Returns { practice, use(name, bytes) }: the panel, and a way to start from a MIDI file's bytes.
import { mountPractice } from "../../docs/excerpts/practice-panel.mjs";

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

export function startPage({ openMidi = null, takes = null, keepTake = null, saveFile = null, openFile = null, models = null, band = null, store = globalThis.localStorage, doc = document } = {}) {
  const $ = (id) => doc.getElementById(id);
  const say = (t) => { $("from-say").textContent = t; };
  let chosen = null;   // { title, midi }: the take or file to start from

  const practice = mountPractice($("practice-box"), {
    getTake: () => chosen, takeLabel: "The MIDI file or take I opened (above)",
    keepTake, saveFile, openFile, models, band, store,
  });

  function use(name, bytes) {
    try {
      const midi = readMidi(bytes);
      if (!midi?.notes?.length) { say(`${titleOf(name)} has no notes to practise with.`); return false; }
      chosen = { title: titleOf(name), midi };
      practice.useTake();
      say(`Practising from ${chosen.title}: its first four bars${midi.bpm > 0 ? `, at ${Math.round(midi.bpm)} BPM` : ""}.`);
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
    $("from-why").textContent = "The starters and a chart you write are in the panel below. To practise something of your own, open one of your takes (any piece's take with notes, a GloriArp take, a line from the library) or a MIDI file: its first four bars, and its chords from markers, a chord channel or the notes.";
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
  return { practice, use };
}
