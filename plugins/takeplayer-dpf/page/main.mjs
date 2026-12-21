// The Take Player inside a plugin or an app (plugins/takeplayer-dpf). The library panel and the player are
// the excerpts page's own (docs/excerpts: lab-library.mjs and player.js, which this page carries built in);
// this file connects them to the shell, which reads the library and the takes folders for them.
import { createShell, folderDir } from "./shell.mjs";
import { openFromShell, openZips, chooseByKey, takeKey, addSoundHere, playLooseFiles, currentTake, canKeepWithTake, currentPlayer } from "../../../docs/excerpts/lab-library.mjs";
import { connectHost } from "./host.mjs";
import { connectManager } from "./manage.mjs";
import { curationChange } from "./manage-model.mjs";
import { wordItem } from "../../../docs/excerpts/take-words.mjs";
import { readZip } from "../../../docs/excerpts/zip-read.mjs";
import { takesInZip } from "../../../docs/excerpts/take-zip.mjs";
import { looseTake, zipImports, LOOSE_PATTERNS, folderStamp, fileId } from "../../../docs/excerpts/take-import.mjs";
import { mountPractice } from "../../../docs/excerpts/practice-panel.mjs";
import { practiceModel } from "./practice-model.mjs";
import { bandBar } from "./practice-band.mjs";

const bridge = (window.__ENKERLI__ ??= {});
const shell = createShell(bridge);
const $ = (id) => document.getElementById(id);
const say = (text) => { $("lib-status").textContent = text; };

// Downloads become the shell's save dialog: a shared take, one HTML file, a folder for the web, a video.
window.VanePlayer = window.VanePlayer || {};
window.VanePlayer.saveFile = async (blob, name) => {
  shell.saveFile(name, new Uint8Array(await blob.arrayBuffer()));
  say(`Choose where to keep ${name}.`);
};

// ── The library out of the way once a take plays ──
// Wide windows keep it as a column on the left; narrow ones fold it away when a take is chosen. Either way,
// Hide the takes / Show the takes puts it back or takes it away.
const wide = window.matchMedia("(min-width: 1100px)");
function showLibrary(on) {
  document.body.classList.toggle("tp-lib-off", !on);
  $("tp-toggle").textContent = on ? "Hide the takes" : "Show the takes";
  $("tp-toggle").setAttribute("aria-expanded", String(on));
}
$("tp-toggle").addEventListener("click", () => {
  const on = document.body.classList.contains("tp-lib-off");
  showLibrary(on);
  (on ? $("lib-list").querySelector("[aria-current='true']") || $("look-again") : $("player")).focus?.();
});
function playing(t) {
  $("tp-bar").hidden = $("tp-take").hidden = false;
  if (!wide.matches) showLibrary(false);
  if (t.source !== "loose") shell.send("takePlayerRemember", { take: takeKey(t) });
}

// ── Files the musicker brings: a sound for the take that is open, or a MIDI file of its own ──
const SOUNDS = "*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf";
let dirNow = null;
$("add-sound").addEventListener("click", async () => {
  const t = currentTake();
  if (!t) return;
  const { name, bytes } = await shell.openFile(SOUNDS);
  const blob = new Blob([bytes]);
  if (canKeepWithTake(t) && dirNow?.pathOf(t.folderName)) {
    $("add-out").textContent = `Adding ${name} to the take…`;
    try {
      const file = await shell.addSound(dirNow.pathOf(t.folderName), name, bytes);
      await look();
      $("add-out").textContent = `${file} is kept with the take, in its folder, and listed in lanes/musicker.json.`;
    } catch (err) { $("add-out").textContent = `Couldn't keep ${name} with the take (${err.message}); it plays for now.`; addSoundHere({ name, blob }); }
    return;
  }
  addSoundHere({ name, blob });
  $("add-out").textContent = `${name} plays with the take for now. This take has no folder here to keep it in.`;
});
// ── Bringing takes into the library (Alex, 2026-12-20): every take opened here goes into the shared library ──
// A zip's takes, and a loose MIDI file or sound as a take of its own (docs/excerpts/take-import.mjs); the shell
// writes them (TakeMessages.hpp, enkerliTakeImport) and the list is read again, so they play as library takes.
let libraryIds = new Set();
async function bringIn(plans) {
  let added = 0, already = 0, lastKey = "";
  const failed = [];
  for (const plan of plans) {
    try {
      const r = await shell.importTake(plan);
      if (r.ok) { added++; lastKey = JSON.parse(plan.itemText).id || lastKey; }
      else if (r.already) { already++; lastKey = JSON.parse(plan.itemText).id || lastKey; }
      else failed.push(`${plan.folder} (${r.error})`);
    } catch (err) { failed.push(`${plan.folder} (${err.message})`); }
  }
  if (added || already) { await look(); if (lastKey) chooseByKey(lastKey); }
  say([added && `${added} take${added === 1 ? "" : "s"} brought into the library.`, already && `${already} already there.`,
    failed.length && `Not brought in: ${failed.join("; ")}.`].filter(Boolean).join(" ") || "Nothing to bring in.");
  return { added, already, failed };
}
async function openZipFile(name, bytes) {
  let got;
  try { got = takesInZip(await readZip(bytes)); } catch (err) { say(`Couldn't open ${name}: ${err.message}.`); return; }
  const plans = zipImports(got, libraryIds);
  const r = plans.length ? await bringIn(plans) : { added: 0, already: 0, failed: [] };
  // What couldn't come in (or a GloriArp take, whose MIDI is in its item) still plays from the zip.
  if (!plans.length || r.failed.length) await openZips([new File([bytes], name, { type: "application/zip" })]);
}
$("midi-open").addEventListener("click", async () => {
  const { name, bytes } = await shell.openFile(`${LOOSE_PATTERNS};*.zip`);
  if (/\.zip$/i.test(name)) return openZipFile(name, bytes);
  const plan = looseTake(name, bytes);
  if (!plan) { say(`${name} isn't MIDI or a sound.`); return; }
  const r = await bringIn([plan]);
  if (!r.added && !r.already) {   // it still plays, for now
    if (/\.midi?$/i.test(name)) playLooseFiles({ midi: new File([bytes], name, { type: "audio/midi" }) });
  }
});

// The take's sounds and MIDI through the host (host.mjs), unless the musicker turns it off; at the host's tempo
// unless they turn that off.
connectHost({ shell, root: $("player"), getPlayer: currentPlayer, box: $("host-on"), tempoBox: $("host-tempo"), say: (t) => { $("host-out").textContent = t; } });

let remembered = "", first = true;
async function look() {
  $("look-again").disabled = true;
  say("Looking in the library and the takes folders…");
  try {
    const [lib, folders, words] = await Promise.all([shell.libraryTakes(), shell.takeFolders(), shell.libraryWords().catch(() => [])]);
    libraryIds = new Set(lib.items.map((it) => { try { return JSON.parse(it.text).id; } catch { return ""; } }).filter(Boolean));
    $("where").textContent = [lib.dir && `Library: ${lib.dir}`, ...(folders.roots || []).map((r) => `Takes: ${r}`)].filter(Boolean).join(" · ");
    dirNow = folderDir(shell, folders);
    const n = await openFromShell({
      items: lib.items, dir: dirNow, roots: folders.roots || [], now: lib.now, words,
      hooks: {
        openZip: async () => { const { name, bytes } = await shell.openFile("*.zip"); await openZipFile(name, bytes); },
        onChoose: playing,
        // A rating or a tag given in the rating panel goes to the library as a change record too, so the library
        // manager and every device the library syncs with see it (LIBRARY_SPEC §11).
        // A word said in the rating panel goes to the library as a private choice-log item of its own, where the
        // local model reads it with every other choice (docs/ECOSYSTEM.md, Words).
        onWord: (choice) => {
          const id = (globalThis.crypto?.randomUUID?.() || `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
          const item = wordItem(choice, id, `${choice.word}: ${choice.offered.map((o) => o.id).join(" vs ")}`);
          shell.saveItem(`word-${id}.json`, JSON.stringify(item, null, 2) + "\n").catch(() => { /* kept in the player still */ });
        },
        onCuration: (t, before, after) => {
          const payload = curationChange(t.id, before, after);
          if (payload) shell.change(payload).catch(() => { /* kept in the player and the take's folder still */ });
        },
      },
    });
    if (first && remembered) chooseByKey(remembered);
    first = false;
    if (!n && !(folders.folders || []).length) say("No takes yet. Keep one in any piece of the suite (Twirl, Serpe, Vane, GloriArp…), then press Look again.");
  } catch (err) {
    say(`The player couldn't ask for the library: ${err.message}. Is this page inside the Take Player?`);
  }
  $("look-again").disabled = false;
}
$("look-again").addEventListener("click", look);
// The library manager (manage.mjs): many items at once, and the trash. After a change, the takes are looked at again.
connectManager({ shell, afterChange: look });
shell.on("takePlayerSession", (p) => { remembered = p.take || ""; });

// ── Practise (docs/excerpts/practice-panel.mjs) ──
// The panel opens beside the player. Notes and breath (CC2) coming into the plugin (or the app's MIDI inputs)
// reach it from the shell (core/HeardNotes.hpp, "takePlayerHeard"), stamped on the wall clock, which this page's
// performance.timeOrigin + now() also reads. A practice is kept as a take of its own in the library: private
// (localOnly), and, like every take, training material only if the musicker marks it so.
let practice = null;
$("practise-open").addEventListener("click", () => {
  const box = $("tp-practice"), show = box.hidden;
  if (show && !practice) {
    practice = mountPractice(box, {
      // The shell's dialogs: saving a feel profile, opening one (Motifs Exchange's open here too).
      saveFile: (blob, name) => window.VanePlayer.saveFile(blob, name),
      openFile: (patterns) => shell.openFile(patterns),
      // The band plays the relay's bar 4 (practice-band.mjs, after Motifs Band).
      band: bandBar,
      // GloriArp's score-line models in the library, for replies and gap fills (practice-model.mjs).
      models: async () => {
        const out = [];
        for (const { title, text } of await shell.libraryScoreModels()) { try { out.push(practiceModel(text, title)); } catch { /* not one this reads */ } }
        return out;
      },
      getTake: () => { const p = currentPlayer(), t = currentTake(); return p?.state?.midi ? { title: t?.title || "", midi: p.state.midi } : null; },
      keepTake: async (bytes, { title, parts }) => {
        const r = await shell.importTake(practicePlan(bytes, title, parts));
        if (!r.ok && !r.already) throw new Error(r.error || "the library didn't take it");
        await look();
        return `${title} is kept in the library as a take, private to you. It's in the takes list.`;
      },
    });
  }
  box.hidden = !show;
  $("practise-open").setAttribute("aria-expanded", String(show));
  $("practise-open").textContent = show ? "Close practice" : "Practise…";
  if (show) { if (!wide.matches) showLibrary(false); box.querySelector("button.primary")?.focus(); }
});
shell.on("takePlayerHeard", (list) => {
  if (!practice || !Array.isArray(list)) return;
  const origin = performance.timeOrigin;
  practice.heard(list.map(([ms, status, d1, d2]) => ({ ms: ms - origin, status, d1, d2 })));
});
/** A practice as a take for the library (LIBRARY_SPEC §8): its MIDI file, a lane per part, kept private. */
function practicePlan(bytes, title, parts, when = new Date()) {
  const folder = `${folderStamp(when)} ${title.replace(/:\s*/g, " - ").replace(/[\\/*?"<>|]/g, "-").slice(0, 120)}`;
  const file = `${folder}.mid`;
  const lanes = parts.map((name, i) => ({ id: `part-${i + 1}`, kind: "notes", name, track: i + 1 }));
  const take = { format: "mtilt-take", formatVersion: 1, piece: "practice", title, when: when.toISOString(), keep: { reach: "everything" }, files: { midi: file }, lanes };
  const item = {
    envelope: "enkerli-library-item", envelopeVersion: 1, id: `practice-${fileId(file, bytes)}`, kind: "clip", format: "mtilt-take", formatVersion: 1,
    title, creator: "user", app: "take-player", savedAt: when.toISOString(),
    provenance: { license: "NOASSERTION", generator: { app: "take-player" } },
    facets: { piece: "practice", lanes: "notes", localOnly: true }, tags: ["take", "practice"],
    payload: { folder, take },
  };
  return { piece: "Practice", folder, files: [{ name: file, data: bytes }, { name: `${folder}.json`, data: new TextEncoder().encode(JSON.stringify(take, null, 2) + "\n") }], itemText: JSON.stringify(item) };
}
shell.send("takePlayerHello");
look();
