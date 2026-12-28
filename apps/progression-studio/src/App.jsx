import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import table from "@enkerli/proggen/data/transitions.json";
import trigrams from "@enkerli/proggen/data/trigrams.json";
import { BEATS_PER_BAR, chordCompletions, chordSlots, divideBar, generateLabels, generateSections, labelMass, nextChordSuggestions, realizeLabel, rhythmBeats, rhythmPlan, startLabel, voiceChord, voiceProgression, voicingSuggestions } from "@enkerli/proggen";
import { chordStartBeats, exportProgression, voicingsToClip, progressionFromVoicings } from "./exportMidi.js";
import { progressionCues } from "./suite-cues.js";
import { publishProgression } from "./suite-bus.js";
import { loadLibrary, saveLibrary, newId, suiteItemFor } from "./library.js";
import { progressionFromSMF } from "@enkerli/midi";
import { createBridge } from "./juceBridge.js";
import * as midiOut from "./webmidi-out.js";
import { analyzeKeyAreas, applySubstitutions, assertDegree, chordScaleFor, octaveOf, parseLeadsheet, planModulation, realizeChord, resolveDegree, spellRoot, transitionMotion } from "@enkerli/theory";
import { createPianoRoll } from "@enkerli/ui/piano-roll";
import { createPitchGrid } from "@enkerli/ui/pitch-grid";
import { createLibraryBrowser } from "@enkerli/ui/library-browser";
import { toast } from "@enkerli/ui/toast";
import { createLeadsheetEditor } from "@enkerli/ui/leadsheet-editor";
import { createChordInput } from "./chordInput.js";
import { bindPlayKey } from "@enkerli/ui/transport";
import TapToPlay from "./TapToPlay.jsx";
import { Menu, Slider, Strip, Toggle, Transport } from "./suite.jsx";
import { frameCluster, frameCurrent, frameSay } from "./frame.js";
import { rollChords } from "./rollChords.js";
import { transitionChoice, ratingChoice, loadPendingChoices, savePendingChoices, curationLogItem } from "./curationChoices.js";

/**
 * Realize a Progression to the chord shape the rest of ProgGenie expects
 * (voiceProgression / the sheet / export): adds a `label` (the token as
 * authored — degree numeral or, for hand-edited chords, the symbol).
 */
function chordsFromProgression(prog, key) {
  const out = [];
  // Each section realizes against its own key (modulation, Q2), else the
  // progression/fallback key. `secKey` rides on each realized chord so the
  // functional analysis (rating, rationale) reads it in the right key.
  for (const section of prog.sections ?? []) {
    const k = section.key ?? key;
    for (const bar of section.bars ?? []) {
      if (bar.repeat) {
        if (out.length) out.push(out[out.length - 1]);
        continue;
      }
      // Durations follow the leadsheet convention: the chords in a bar divide
      // its beats metrically (3 → half + quarter + quarter). Derived from the
      // count, so inserting/removing a chord re-divides the bar — no overflow.
      const durs = divideBar(bar.chords.length);
      bar.chords.forEach((c, i) => {
        const r = realizeChord(c, k);
        const label = c.source === "degree" && c.degree
          ? c.degree.numeral + c.degree.suffix
          : (c.inputText ?? r.symbol);
        out.push({ ...r, label, voicing: c.voicing, dur: durs[i], secKey: k });
      });
    }
  }
  return out;
}

/** Spell the tonic `interval` semitones above `homeTonic` via its major-frame
 *  degree (V=dominant, IV=subdominant, VI=relative, II=up-a-step …) so a
 *  modulated section's key gets a conventional name (C+7 → G, E♭+9 → C). */
const INTERVAL_NUMERAL = { 0: "I", 1: "♭II", 2: "II", 3: "♭III", 4: "III", 5: "IV", 6: "♯IV", 7: "V", 8: "♭VI", 9: "VI", 10: "♭VII", 11: "VII" };
function tonicAtInterval(homeTonic, interval) {
  const num = INTERVAL_NUMERAL[((interval % 12) + 12) % 12] ?? "I";
  return resolveDegree(num, { tonic: homeTonic, mode: "major" });
}

const clone = (o) => JSON.parse(JSON.stringify(o));

const TONIC_PC = { C: 0, "C♯": 1, "D♭": 1, D: 2, "D♯": 3, "E♭": 3, E: 4, F: 5, "F♯": 6, "G♭": 6, G: 7, "G♯": 8, "A♭": 8, A: 9, "A♯": 10, "B♭": 10, B: 11 };
// Reharm intensity → substitution probabilities (count-preserving subs only;
// passing-dim insertions would change the slot count, so they stay off here).
const REHARM_LEVELS = { subtle: { tritone: 0.25, backdoor: 0.15 }, bold: { tritone: 0.5, backdoor: 0.35 } };
// Smart (variable-order) context strength: how much to trust the corpus
// trigram distribution over the first-order row when a context exists.
const SMART_LEVELS = { on: 0.6, deep: 1 };
const SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const midiName = (m) => SHARP[((m % 12) + 12) % 12] + octaveOf(m);

/** The transition-table label (numeral + suffix) for a progression chord, in
 *  a key — degree chords read it off directly; absolute chords derive the
 *  numeral via assertDegree. Returns null if the root won't resolve. */
function labelOfChord(c, key) {
  if (!c) return null;
  if (c.source === "degree" && c.degree) return c.degree.numeral + c.degree.suffix;
  const sym = c.symbol;
  if (!sym?.root) return null;
  try {
    return assertDegree(sym.root, key).numeral + (sym.suffix ?? "");
  } catch {
    return null;
  }
}

/** Map a clip-relative beat to the index of the chord sounding then, given
 *  cumulative chord start beats (chord-follow with variable durations). */
function beatToChordIndex({ starts, total }, beat) {
  if (!starts.length) return -1;
  const b = total > 0 ? ((beat % total) + total) % total : beat;
  let idx = -1;
  for (let i = 0; i < starts.length; i++) { if (starts[i] <= b + 1e-6) idx = i; else break; }
  return idx;
}

/** The corpus transition label (numeral + suffix) of a realized chord — used
 *  to map per-chord ratings onto the corpus's functional transition keys, so
 *  degree and absolute chords rate the same pair. */
function functionalOfRealized(r, key) {
  if (!r?.rootName) return null;
  try {
    return assertDegree(r.rootName, key).numeral + (r.suffix ?? "");
  } catch {
    return null;
  }
}

/** Build a Progression from generated labels and a bar plan (from rhythmPlan):
 *  each chord-bar takes that many labels, held bars become repeat bars (`%`).
 *  Durations aren't stored — they're derived from each bar's chord count at
 *  realization (chordsFromProgression / divideBar). */
function buildProgression(labels, plan, key) {
  const bars = [];
  let li = 0;
  for (const p of plan) {
    if (p.repeat) { bars.push({ chords: [], repeat: true }); continue; }
    const chords = [];
    for (let k = 0; k < p.durs.length; k++) {
      const label = labels[li++];
      if (label == null) break;
      const ch = parseLeadsheet(label, key).sections[0]?.bars[0]?.chords[0];
      if (ch) chords.push(ch);
    }
    bars.push({ chords });
  }
  if (!bars.length) bars.push({ chords: [] });
  return { key, sections: [{ bars }] };
}

/** Build a multi-section Progression by per-bar key (Q2 / implied modulation):
 *  `keyForBar(barIndex)` gives each bar's key; consecutive same-key bars group
 *  into a section. The labels are the *same* home-key walk — a section realizes
 *  them against its key, so "IIm7 V7 Imaj7" in a G section sounds and reads as
 *  Am7 D7 Gmaj7. Home sections carry no `key` (they fall back to the home key).
 *  Sounding/export are identical to a single key — only the labels read true. */
function buildProgressionSectioned(labels, plan, homeKey, keyForBar) {
  const homeLabel = `${homeKey.tonic} ${homeKey.mode}`;
  const prog = { key: homeKey, sections: [] };
  let li = 0, cur = null, curLabel = null;
  plan.forEach((p, b) => {
    const k = keyForBar(b) ?? homeKey;
    const kLabel = `${k.tonic} ${k.mode}`;
    if (kLabel !== curLabel) {
      cur = { bars: [] };
      if (kLabel !== homeLabel) cur.key = k; // home sections stay key-less (use prog.key)
      prog.sections.push(cur);
      curLabel = kLabel;
    }
    if (p.repeat) { cur.bars.push({ chords: [], repeat: true }); return; }
    const chords = [];
    for (let kk = 0; kk < p.durs.length; kk++) {
      const label = labels[li++];
      if (label == null) break;
      const ch = parseLeadsheet(label, k).sections[0]?.bars[0]?.chords[0];
      if (ch) chords.push(ch);
    }
    cur.bars.push({ chords });
  });
  prog.sections = prog.sections.filter((s) => s.bars.length);
  if (!prog.sections.length) prog.sections.push({ bars: [] });
  return prog;
}

/** Editable leadsheet — the shared @enkerli/ui editor, the primary surface.
 *  Mounts once; the caller forces a remount (via React key) on external
 *  ops (generate/extend/clear/key change) so internal edits don't reset it.
 *  activeIndex drives the chord-follow highlight without remounting. */
function LeadsheetEdit({ progression, activeIndex, onEdit, suggest, onRate, ratingOf, rationaleOf, scaleOf, scaleGridOf, ratingSignal, tool, display, keyAreas, ghost, motionOf, motionSignal, gridLayout, onGridLayout }) {
  const hostRef = useRef(null);
  const edRef = useRef(null);
  // The editor is built once (remounted via key); read callbacks through refs
  // so the "+" picker, the 👍/👎 controls, and the inspector's "why" always see
  // current state (latched chord, voicings, curation).
  const suggestRef = useRef(suggest); suggestRef.current = suggest;
  const onRateRef = useRef(onRate); onRateRef.current = onRate;
  const ratingOfRef = useRef(ratingOf); ratingOfRef.current = ratingOf;
  const rationaleOfRef = useRef(rationaleOf); rationaleOfRef.current = rationaleOf;
  const scaleOfRef = useRef(scaleOf); scaleOfRef.current = scaleOf;
  const motionOfRef = useRef(motionOf); motionOfRef.current = motionOf;
  const scaleGridOfRef = useRef(scaleGridOf); scaleGridOfRef.current = scaleGridOf;
  useEffect(() => {
    edRef.current = createLeadsheetEditor(hostRef.current, {
      progression: clone(progression),
      showKey: false, // the main UI owns the key
      activeIndex,
      onChange: (prog) => onEdit(clone(prog)),
      suggest: (ctx) => suggestRef.current?.(ctx) ?? [],
      onRate: (i, dir) => onRateRef.current?.(i, dir),
      ratingOf: (i) => ratingOfRef.current?.(i) ?? 1,
      rationaleOf: (i) => rationaleOfRef.current?.(i) ?? null,
      scaleOf: (i) => scaleOfRef.current?.(i) ?? null,
      scaleGridOf: (i) => scaleGridOfRef.current?.(i) ?? null,
      motionOf: (i) => motionOfRef.current?.(i) ?? null,
      tool,
      display,
      keyAreas,
      ghost,
      gridLayout,
      onGridLayout,
    });
    return () => edRef.current.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- remount via key
  useEffect(() => { edRef.current?.update({ activeIndex }); }, [activeIndex]);
  useEffect(() => { edRef.current?.update({ tool }); }, [tool]);
  useEffect(() => { edRef.current?.update({ display }); }, [display]);
  useEffect(() => { edRef.current?.update({ keyAreas }); }, [keyAreas]);
  useEffect(() => { edRef.current?.update({ ghost }); }, [ghost]);
  useEffect(() => { edRef.current?.update({ gridLayout }); }, [gridLayout]);
  // Ratings changed (curation) — re-render chips to re-reflect the 👍/👎 state.
  useEffect(() => { edRef.current?.refresh(); }, [ratingSignal, motionSignal]);
  return <div ref={hostRef} />;
}

// Module singleton: detected once, same UI runs in browser and plugin.
const bridge = createBridge();
const IN_PLUGIN = bridge.inPlugin;   // the JUCE plugin or the DPF one
import {
  adjustTransition,
  exportCuration,
  filterWeights,
  importCuration,
  loadCuration,
  mergeCuration,
  multiplierFor,
  pairKey,
  profileSummary,
  PROGRESSION_STEP,
  rateProgression,
  resetTransition,
  saveCuration,
  transitionDegrees,
  TRANSITION_STEP,
} from "@enkerli/proggen";

const ROOTS = [
  "C", "C♯", "D♭", "D", "D♯", "E♭", "E", "F",
  "F♯", "G♭", "G", "G♯", "A♭", "A", "A♯", "B♭", "B",
];


function usePlayer() {
  const ctxRef = useRef(null);
  const stopRef = useRef(() => {});
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(-1);
  const [cue, setCue] = useState(0); // the chord the next Play starts from: where Pause was pressed

  /** Pause: the next Play takes up at the chord it stopped on. */
  function stop() {
    stopRef.current();
    setPlaying(false);
    setCue(Math.max(0, playhead));
    setPlayhead(-1);
  }

  function play(whole, bpm, from = 0) {
    stopRef.current();
    const ctx = (ctxRef.current ??= new (window.AudioContext || window.webkitAudioContext)());
    // When a MIDI output is chosen, notes go there (external synth / another
    // suite app) instead of the internal Web Audio preview — never both, so
    // you don't hear a doubled, slightly-flammed chord.
    const useMidi = midiOut.midiActive();
    const beat = 60 / bpm;
    const t0 = ctx.currentTime + 0.05;
    const nodes = [];
    const timers = [];
    const msFromNow = (t) => Math.max(0, (t - ctx.currentTime) * 1000);

    const first = from < whole.length ? from : 0;
    const voicings = whole.slice(first);
    let accBeats = 0;
    voicings.forEach((v, i) => {
      const start = t0 + accBeats * beat;
      const dur = (v.dur ?? 2) * beat; // honor the harmonic rhythm
      const chordNotes = [v.bass, ...v.notes];
      if (useMidi) {
        for (const midi of chordNotes) {
          const vel = midi === v.bass ? 100 : 80;
          timers.push(setTimeout(() => midiOut.sendNoteOn(midi, vel, 1), msFromNow(start)));
          timers.push(setTimeout(() => midiOut.sendNoteOff(midi, 1), msFromNow(start + dur)));
        }
      } else {
        for (const midi of chordNotes) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(midi === v.bass ? 0.12 : 0.07, start + 0.02);
          gain.gain.setTargetAtTime(0, start + Math.max(0.05, dur - 0.15), 0.05);
          osc.connect(gain).connect(ctx.destination);
          osc.start(start);
          osc.stop(start + dur);
          nodes.push(osc);
        }
      }
      timers.push(setTimeout(() => setPlayhead(first + i), msFromNow(start)));
      accBeats += v.dur ?? 2;
    });
    timers.push(setTimeout(() => { setPlaying(false); setPlayhead(-1); setCue(0); }, (t0 - ctx.currentTime + accBeats * beat) * 1000));

    stopRef.current = () => {
      for (const n of nodes) { try { n.stop(); } catch { /* already stopped */ } }
      for (const t of timers) clearTimeout(t);
      if (useMidi) midiOut.allNotesOff(1); // silence any note left hanging by an early stop
    };
    setPlaying(true);
  }

  useEffect(() => () => stopRef.current(), []);
  return { play, stop, playing, playhead, cue, setCue };
}

/** Standalone MIDI output: enable Web MIDI, track ports, remember the choice
 *  by name (port ids aren't stable across sessions). A no-op in the browser
 *  with no Web MIDI. */
const MIDI_OUT_KEY = "proggenie.midi-out-name";
function useMidiOut(enabled) {
  const [outputs, setOutputs] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled || !midiOut.midiSupported()) return undefined;
    let cancelled = false;
    const apply = (ports) => {
      if (cancelled) return;
      setOutputs(ports);
      // Re-bind a remembered port by name once it (re)appears.
      const saved = (() => { try { return localStorage.getItem(MIDI_OUT_KEY); } catch { return null; } })();
      if (saved && !midiOut.selectedOutputId()) {
        const match = ports.find((p) => p.name === saved);
        if (match) { midiOut.selectOutput(match.id); setSelectedId(match.id); }
      }
    };
    const off = midiOut.onDevices(apply);
    midiOut.startMidiOut().then((r) => {
      if (cancelled) return;
      if (r.ok) { setError(""); apply(r.outputs); }
      else setError(r.error || "MIDI unavailable");
    });
    return () => { cancelled = true; off(); };
  }, [enabled]);

  const select = useCallback((id) => {
    midiOut.selectOutput(id);
    setSelectedId(id || null);
    try {
      const name = midiOut.outputs().find((p) => p.id === id)?.name;
      if (name) localStorage.setItem(MIDI_OUT_KEY, name);
      else localStorage.removeItem(MIDI_OUT_KEY);
    } catch { /* private mode — selection stays in memory */ }
  }, []);

  return { outputs, selectedId, error, select };
}

/** The Library — the musician's saved things, as the shared @enkerli/ui
 *  LibraryBrowser (Design pass · Q2) — a React island over the
 *  framework-agnostic component. Entries are @enkerli/library envelopes;
 *  since the shared-frame pass this is a MIXED-KIND list (documents ·
 *  patches · profiles, see library.js), so a Kind facet joins Key/Source/
 *  Composer (blank for non-document kinds) and rowActionsFor keeps
 *  Duplicate to documents only — duplicateInLibrary assumes a progression
 *  shape. Front doors are hidden (the document toolbar carries the four),
 *  and delete uses the undo-toast idiom. */
function LibraryPanel({ library, onOpen, onRename, onDuplicate, onDelete }) {
  const hostRef = useRef(null);
  const browserRef = useRef(null);
  const cb = useRef({});
  cb.current = { onOpen, onRename, onDuplicate, onDelete };
  useEffect(() => {
    browserRef.current = createLibraryBrowser(hostRef.current, {
      items: library,
      title: "Library",
      favorites: false,
      frontDoors: false,
      keys: { name: "title", date: "savedAt" },
      sorts: [
        { value: "recent", label: "Recent" },
        { value: "name", label: "Name A–Z" },
        { value: "key", label: "Key" },
      ],
      facets: [
        { key: "kind", label: "Kind", kind: "multi", badge: true,
          accessor: (it) => (it.kind === "patch" ? "Patch" : it.kind === "profile" ? "Profile" : it.kind === "choice-log" ? "Choices" : "Document") },
        { key: "key", label: "Key", kind: "multi", accessor: (it) => it.key || "—" },
        { key: "source", label: "Source", kind: "multi", defaultOpen: false, accessor: (it) => it.source || "edited" },
        { key: "composer", label: "Composer", kind: "multi", defaultOpen: false, accessor: (it) => (it.composer || "").trim() || "—" },
      ],
      rowActionsFor: (it) => (it.kind === "document" ? ["open", "rename", "duplicate", "delete"] : ["open", "rename", "delete"]),
      emptyHint: "Save a progression, patch, or profile to start your library.",
      onOpen: (it) => cb.current.onOpen(it),
      onRename: (it, name) => cb.current.onRename(it, name),
      onDuplicate: (copy) => cb.current.onDuplicate(copy),
      onDelete: (it) => cb.current.onDelete(it),
    });
    return () => browserRef.current?.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { browserRef.current?.setItems(library); }, [library]);
  return <div ref={hostRef} className="pg-library" />;
}

/** Progression shape: the suite's piano roll, with what each note does in its chord. */
function ProgressionShape({ voicings, channelMode, beat, chords, spans }) {
  const hostRef = useRef(null);
  const rollRef = useRef(null);
  const { notes, lengthBeats } = useMemo(
    () => voicingsToClip(voicings, channelMode),
    [voicings, channelMode],
  );
  const under = useMemo(() => rollChords(chords, spans.starts, spans.total), [chords, spans]);
  useEffect(() => {
    rollRef.current = createPianoRoll(hostRef.current, { height: 160 });
    return () => rollRef.current.destroy();
  }, []);
  useEffect(() => { rollRef.current.update({ notes, lengthBeats, chords: under }); }, [notes, lengthBeats, under]);
  useEffect(() => { rollRef.current.setPlayhead(beat); }, [beat]);
  return <div ref={hostRef} />;
}

/** A chord-scale pad grid (shared @enkerli/ui pitch-grid) as a React island.
 *  `sig` gates the (otherwise per-frame) update to per-chord, so playback at
 *  10 Hz doesn't re-render the SVG every tick. */
function PadGrid({ rootPc, roles, now, layout, sig, cellSize = 30 }) {
  const hostRef = useRef(null);
  const gridRef = useRef(null);
  useEffect(() => {
    gridRef.current = createPitchGrid(hostRef.current, {
      layout, rows: 5, cols: 5, baseMidi: 48 + rootPc,
      rowStep: layout === "hex" ? 4 : 5, colStep: 1, // hex = Exquis; square = fourths
      roles, now: now ?? new Set(), labels: "note", cellSize,
    });
    return () => gridRef.current.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    gridRef.current?.update({ layout, baseMidi: 48 + rootPc, rowStep: layout === "hex" ? 4 : 5, roles, now: now ?? new Set() });
  }, [sig, layout]); // eslint-disable-line react-hooks/exhaustive-deps -- sig captures rootPc/roles/now
  return <div ref={hostRef} />;
}

/** Stable per-chord signature for a grid data object (root + roles + sounding). */
function gridSig(grid) {
  if (!grid) return "none";
  const roles = [...grid.roles].map(([k, v]) => `${k}${v[0]}`).join("");
  return `${grid.rootPc}:${roles}:${[...(grid.now ?? [])].join(",")}`;
}

/** Now-playing chord card — follows the playhead (Q5 live): the sounding chord
 *  big, its lit scale grid, and what's next up. */
function NowPlaying({ current, next, grid, layout, onLayout }) {
  return (
    <section className="es-card pg-now" aria-label="Now playing">
      <div className="pg-now-chord">
        <span className="pg-small">Now playing</span>
        <strong>{current.primary}</strong>
        <span className="es-num">{current.secondary}</span>
      </div>
      {grid && <PadGrid rootPc={grid.rootPc} roles={grid.roles} now={grid.now} layout={layout} sig={gridSig(grid)} />}
      <div className="pg-now-scale">
        {current.scale && <span className="pg-small">{current.scale}</span>}
        <Strip label="Pads" value={layout} onChange={onLayout} options={[["square", "Squares"], ["hex", "Hexagons"]]} />
      </div>
      {next && (
        <div className="pg-now-chord pg-next">
          <span className="pg-small">Next</span>
          <strong>{next.primary}</strong>
          <span className="es-num">{next.secondary}</span>
        </div>
      )}
    </section>
  );
}

function MultiplierBadge({ value }) {
  if (Math.abs(value - 1) < 1e-9) return null;
  const up = value > 1;
  return (
    <span className="es-badge" title={up ? "Favoured" : "Eased off"}>
      ×{value >= 1 ? value.toFixed(2).replace(/\.?0+$/, "") : value.toPrecision(2)}
    </span>
  );
}

function CorpusStats({ table, mode, statsLabel, setStatsLabel, curation, setCuration, onChoice }) {
  const labelsByMass = useMemo(() => {
    const mass = labelMass(table);
    return [...mass.entries()].sort((a, b) => b[1] - a[1]).map(([l]) => l);
  }, [table]);
  const selected = statsLabel && table[statsLabel] ? statsLabel : startLabel(table, mode);
  const row = table[selected] ?? {};
  const entries = Object.entries(row).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const rowTotal = Object.values(row).reduce((a, b) => a + b, 0);
  const maxCount = entries.length ? entries[0][1] : 1;

  return (
    <section className="es-card" aria-labelledby="pg-stats">
      <header>
        <h2 id="pg-stats">What follows a chord, in the corpus</h2>
        <Menu label="After" value={selected} onChange={setStatsLabel} options={labelsByMass.slice(0, 80)} />
      </header>
      <p className="pg-small">{rowTotal.toLocaleString()} transitions out of {selected}. The bars carry your own weights.</p>
      <ul className="pg-stats">
        {entries.map(([to, count]) => {
          const mult = multiplierFor(curation, selected, to);
          return (
            <li key={to}>
              <span className="es-num">{to}</span>
              <div aria-hidden className="es-bar"><div style={{ width: `${Math.min(100, (count * (mult ?? 1)) / maxCount * 100)}%` }} /></div>
              <span className="es-num pg-small">{((count / rowTotal) * 100).toFixed(1)}%</span>
              <MultiplierBadge value={mult} />
              <Rate from={selected} to={to}
                onMore={() => { setCuration((c) => adjustTransition(c, selected, to, TRANSITION_STEP)); onChoice?.(selected, to, true); }}
                onLess={() => { setCuration((c) => adjustTransition(c, selected, to, 1 / TRANSITION_STEP)); onChoice?.(selected, to, false); }} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** More or less of one move, from a chord to the next. */
function Rate({ from, to, onMore, onLess }) {
  return (
    <span className="pg-rate">
      <button type="button" className="es-btn es-small" aria-label={`More: favour ${from} to ${to}`} onClick={onMore}>More</button>
      <button type="button" className="es-btn es-small" aria-label={`Less: ease off ${from} to ${to}`} onClick={onLess}>Less</button>
    </span>
  );
}

/** A labelled group of generator settings. */
function GenGroup({ label, children }) {
  return (
    <fieldset className="pg-group">
      <legend>{label}</legend>
      <div className="es-row">{children}</div>
    </fieldset>
  );
}

export default function App() {
  const [tonic, setTonic] = useState("C");
  const [mode, setMode] = useState("major");
  const [bars, setBars] = useState(8);             // progression length in 4/4 bars
  const [harmonicRhythm, setHarmonicRhythm] = useState("half"); // quarter|half|whole|double|quad|varied
  const [seed, setSeed] = useState(1);
  const [method, setMethod] = useState("markov");
  const [statsLabel, setStatsLabel] = useState(null);
  const [bpm, setBpm] = useState(120);
  const [curation, setCuration] = useState(loadCuration);
  // Likes and cuts as choice records (curationChoices.js), waiting on this device until kept.
  const [pendingChoices, setPendingChoices] = useState(loadPendingChoices);
  const [showCuration, setShowCuration] = useState(true);
  // Tap to play (TapToPlay.jsx): while it is open, a tapped chord owns the plugin's clip.
  const [tapping, setTapping] = useState(false);
  const [host, setHost] = useState({ playing: false, bpm: 0 });
  const [runtime, setRuntime] = useState(null);
  const [temperature, setTemperature] = useState(1);
  const [reharm, setReharm] = useState("off"); // substitution reharm: off | subtle | bold
  const [modulate, setModulate] = useState("off"); // key changes every N bars: off | 4 | 8
  const [smart, setSmart] = useState("off"); // variable-order (trigram) context: off | on | deep
  const [channelMode, setChannelMode] = useState("single");
  const [hostPlayhead, setHostPlayhead] = useState(-1);
  const [hostBeat, setHostBeat] = useState(-1);
  const chordSpansRef = useRef({ starts: [], total: 0 }); // cumulative chord beats, for host chord-follow
  const [startFrom, setStartFrom] = useState(null);
  const [extensions, setExtensions] = useState([]);
  const [opCount, setOpCount] = useState(0); // bumps on extend/clear (forces editor remount)
  const [tool, setTool] = useState("edit"); // leadsheet tool: edit | rate-up | rate-down
  const [display, setDisplay] = useState("functional"); // chip reading: functional (degrees) | absolute (chord names)
  const [showImplied, setShowImplied] = useState(false); // recognize implied key areas (display analysis, any progression)
  const [showMotion, setShowMotion] = useState("off"); // transition-character overlay (Q4): off | notable | all
  const [gridLayout, setGridLayout] = useState("square"); // pad-grid geometry (Q5): square | hex (shared: inspector + now-playing)
  const [resetArmed, setResetArmed] = useState(false); // two-tap confirm (WKWebView has no window.confirm)
  const [pendingProfile, setPendingProfile] = useState(null); // a loaded profile awaiting Replace/Merge
  const [profileError, setProfileError] = useState(null);
  const fileKindRef = useRef("profile"); // routes a native "fileOpened" to the right loader (profile | midi)
  const [library, setLibrary] = useState(loadLibrary); // the musician's saved things (documents · patches · profiles)
  const [docMeta, setDocMeta] = useState({ title: "", composer: "", source: "generated" }); // current document
  const [libraryOpen, setLibraryOpen] = useState(false); // the shared-frame Library drawer
  const [importOpen, setImportOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [docError, setDocError] = useState(null);
  const [showAllWeights, setShowAllWeights] = useState(false); // full curation ledger (one disclosure away)
  const [curFrom, setCurFrom] = useState("any"); // filter-by-degree (Q6): origin
  const [curTo, setCurTo] = useState("any"); //                          destination
  const [voiceLeadMode, setVoiceLeadMode] = useState("strict"); // none | loose | strict
  const [variety, setVariety] = useState("fresh"); // faithful | fresh | bold — de-emphasize repeats/returns/ii-V-I
  const [voicingShape, setVoicingShape] = useState("close"); // close|open|drop2|drop3|spread|rootless|shell
  const [midiChord, setMidiChord] = useState({ notes: [], chord: null, symbol: null }); // live MIDI chord input
  const [latched, setLatched] = useState(null); // { symbol, notes } — last chord played, kept after release
  const { play, stop, playing, playhead, cue, setCue } = usePlayer();

  useEffect(() => { saveCuration(curation); }, [curation]);
  useEffect(() => { savePendingChoices(pendingChoices); }, [pendingChoices]);
  useEffect(() => { saveLibrary(library); }, [library]);

  // Plugin integration: host transport display + session-state restore.
  useEffect(() => {
    if (!IN_PLUGIN) return;
    const offTransport = bridge.on("transport", (t) => {
      setHost({ playing: !!t.playing, bpm: t.bpm || 0 });
      // Chord-follow: the scheduler reports its clip-relative beat; map it to
      // the sounding chord via the cumulative durations (variable rhythm).
      setHostPlayhead(t.playing && t.beat >= 0 ? beatToChordIndex(chordSpansRef.current, t.beat) : -1);
      setHostBeat(t.playing && t.beat >= 0 ? t.beat : -1);
    });
    const offRuntime = bridge.on("runtime", setRuntime);
    const offState = bridge.on("state", (s) => {
      try {
        if (s.tonic) setTonic(s.tonic);
        if (s.mode) setMode(s.mode);
        if (s.bars) setBars(s.bars);
        else if (s.length) setBars(Math.max(1, Math.round(s.length / 2))); // migrate chord-count → bars (½-bar default)
        if (s.harmonicRhythm) setHarmonicRhythm(s.harmonicRhythm);
        if (s.seed !== undefined) setSeed(s.seed);
        if (s.method) setMethod(s.method);
        if (s.curation && typeof s.curation.multipliers === "object") setCuration(s.curation);
        if (typeof s.temperature === "number") setTemperature(s.temperature);
        if (s.channelMode) setChannelMode(s.channelMode);
        if (s.startFrom !== undefined) setStartFrom(s.startFrom);
        if (Array.isArray(s.extensions)) setExtensions(s.extensions);
        if (typeof s.voiceLeadMode === "string") setVoiceLeadMode(s.voiceLeadMode);
        else if (typeof s.voiceLead === "boolean") setVoiceLeadMode(s.voiceLead ? "strict" : "none"); // migrate older sessions
        if (s.voicingShape) setVoicingShape(s.voicingShape);
        setVariety(s.variety ?? "faithful"); // pre-variety sessions keep their original walk
      } catch { /* malformed saved state — keep defaults */ }
    });
    // A file chosen via the native picker comes back base64-encoded; decode as
    // UTF-8 (labels carry ♭/♯/→) and route to the loader that asked for it.
    const offFile = bridge.on("fileOpened", (d) => {
      try {
        const bytes = Uint8Array.from(atob(d?.b64 ?? ""), (ch) => ch.charCodeAt(0));
        if (fileKindRef.current === "midi") { receiveMidiBytes(bytes); return; }
        // Text kind (profile): decode as UTF-8 (labels carry ♭/♯/→).
        receiveProfileText(new TextDecoder().decode(bytes));
      } catch { setProfileError("Couldn't read that file."); }
    });
    // A save to the suite library folder, answered: say so only when it couldn't be kept.
    const offSuite = bridge.on("enkerliLibrarySaved", (d) => {
      if (!d?.ok) setDocError(`Saved to your library, but couldn't keep it in the suite library (${d?.error ?? "no reason given"}).`);
    });
    bridge.ready();
    return () => { offTransport(); offRuntime(); offState(); offFile(); offSuite(); };
  }, []);

  // MIDI chord input (ChordID): the processor forwards played notes; we
  // track the held set and detect the chord. Plugin-only (the browser has
  // no bridge MIDI yet — a WebMIDI feed could fill the same shape later).
  useEffect(() => {
    if (!IN_PLUGIN) return;
    const ci = createChordInput(bridge, { onUpdate: setMidiChord });
    return () => ci.stop();
  }, []);

  // Latch: the played chord doesn't sustain past release (both hands may be
  // on the keys), so keep the last identified chord — with the notes as
  // played — until the user adds or clears it. The next chord played replaces
  // it; a quiet release does not.
  useEffect(() => {
    if (midiChord.chord && midiChord.symbol) {
      setLatched({ symbol: midiChord.symbol, notes: midiChord.notes, chord: midiChord.chord });
    }
  }, [midiChord]);

  // Harmonic rhythm: a bar plan (chord durations + held bars) for `bars` bars;
  // the number of chord slots is how many chords to generate.
  const rhythm = useMemo(() => rhythmPlan(bars, harmonicRhythm, seed), [bars, harmonicRhythm, seed]);
  const smartStrength = SMART_LEVELS[smart] ?? 0;
  const labels = useMemo(
    () => generateSections(table[mode], mode,
      { length: chordSlots(rhythm), seed, curation, method, temperature, startFrom, variety, trigrams: trigrams[mode], smart: smartStrength }, extensions),
    [mode, rhythm, seed, curation, method, temperature, startFrom, variety, smartStrength, extensions],
  );
  // Reharm (Track C): probabilistic tritone / backdoor substitutions over the
  // generated labels. Count-preserving (so the rhythm slots still line up) and
  // seeded, so it's deterministic and part of the genId. The curation walk
  // stays on the pre-reharm labels; this is an output transform, like editing.
  const reharmedLabels = useMemo(
    () => (reharm === "off" ? labels
      : applySubstitutions(labels, { mode, seed, allowInsertions: false, ...REHARM_LEVELS[reharm] }).labels),
    [labels, reharm, mode, seed],
  );
  // Key changes (Q2): the progression splits into SECTIONS with their own keys;
  // each section realizes the (unchanged) labels against its key, so the
  // modulation reads in the new key's degrees and the editor shows a quiet
  // "→ G major" divider. Sounding/export are identical to a single key.
  //   · "4"/"8" — mechanical: a new corpus-common related key every N bars
  //     (real SECTIONS, the bold distinction). Implied modulation is NOT here —
  //     it's a display toggle (`showImplied`) that annotates any progression.
  const intervalToKey = (interval, m) => ({ tonic: tonicAtInterval(tonic, interval), mode: m });
  const baseProg = useMemo(() => {
    if (modulate === "off") return buildProgression(reharmedLabels, rhythm, { tonic, mode });
    const n = Number(modulate);
    const plan = planModulation(Math.ceil(rhythm.length / n), mode, seed);
    const sectionKeys = plan.map((m) => intervalToKey(m.interval, m.mode));
    return buildProgressionSectioned(reharmedLabels, rhythm, { tonic, mode }, (b) => sectionKeys[Math.floor(b / n)]);
  }, [reharmedLabels, rhythm, tonic, mode, modulate, seed]);
  // genId changes on any GENERATION op (every param that produces `labels`,
  // plus opCount for extend/clear) — but NOT on an edit. An edit is stamped
  // with the genId it was made under; when that no longer matches, the edit
  // is stale and effectiveProg falls back to the fresh generation. This is
  // synchronous (no post-render effect), so a Generate from a blank sheet
  // shows the new progression immediately, without a Curate/Edit toggle.
  const genId = `${tonic}|${mode}|${seed}|${bars}|${harmonicRhythm}|${temperature}|${method}|${startFrom}|${variety}|${reharm}|${modulate}|${smart}|${opCount}`;
  const [edited, setEdited] = useState(null); // { genId, prog } | null
  const effectiveProg = edited && edited.genId === genId ? edited.prog : baseProg;
  const chords = useMemo(
    () => chordsFromProgression(effectiveProg, { tonic, mode }),
    [effectiveProg, tonic, mode],
  );
  // Implied-modulation key areas (flat chord-index space) — the subtle, quiet
  // re-spelling annotation for the editor + per-chord functional key. Computed
  // from the DISPLAYED chords' home-key functional degrees, so it works on any
  // progression — generated, hand-edited, or imported/pasted. The local tonic
  // takes its spelling from the actual target chord's root (so a C♯ minor area
  // reads "C♯m", not a frame-guessed "D♭m"). Empty unless `showImplied`.
  const impliedAreas = useMemo(() => {
    if (!showImplied) return [];
    const degLabels = chords.map((c) => functionalOfRealized(c, { tonic, mode }) ?? c.label);
    return analyzeKeyAreas(degLabels, mode).map((a) => ({
      start: a.start, end: a.end,
      key: { tonic: chords[a.end]?.rootName ?? tonicAtInterval(tonic, a.interval), mode: a.mode },
    }));
  }, [showImplied, chords, tonic, mode]);
  const voicings = useMemo(
    () => voiceProgression(chords, { mode: voiceLeadMode, shape: voicingShape }),
    [chords, voiceLeadMode, voicingShape],
  );
  // Cumulative chord start beats (chord-follow + the local player + the shape
  // playhead all read this so they agree with the harmonic rhythm).
  const chordSpans = useMemo(() => {
    const starts = chordStartBeats(voicings);
    const total = starts.length ? starts[starts.length - 1] + (voicings[voicings.length - 1].dur ?? 2) : 0;
    return { starts, total };
  }, [voicings]);
  chordSpansRef.current = chordSpans;

  // Plugin: every regeneration updates the host clip (strict transport
  // sync — the host's play button is the play button) and persists the
  // session state into the plugin (DAW sessions recall it).
  // NB: must live AFTER the voicings memo — dependency arrays evaluate at
  // render time, and a use-before-declare here is a TDZ crash (found by
  // the WKWebView smoke after shipping blank to an iPad, 2026-06-12).
  useEffect(() => {
    if (!IN_PLUGIN) return;
    // While tapping, the tapped chord is the clip (TapToPlay sets it); closing
    // the panel re-runs this and the progression comes back.
    if (!tapping) {
      const { notes, lengthBeats } = voicingsToClip(voicings, channelMode);
      // The chords go with the clip as the suite's SysEx (suite-cues.js), so Swoop after it follows them.
      const suite = progressionCues(voicings, progressionFromVoicings(voicings, { tonic, mode }));
      bridge.setClip(notes, lengthBeats, { loop: true, suite });
    }
    bridge.send("enkerliState", { tonic, mode, bars, harmonicRhythm, seed, method, curation, temperature, channelMode, startFrom, extensions, voiceLeadMode, voicingShape, variety });
  }, [voicings, tapping, tonic, mode, bars, harmonicRhythm, seed, method, curation, temperature, channelMode, startFrom, extensions, voiceLeadMode, voicingShape, variety]);

  const startOptions = useMemo(() => {
    const mass = labelMass(table[mode]);
    return [...mass.entries()].sort((a, b) => b[1] - a[1]).slice(0, 80).map(([l]) => l);
  }, [mode]);

  const transitions = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (let i = 1; i < labels.length; i++) {
      if (labels[i - 1] === labels[i]) continue;
      const key = pairKey(labels[i - 1], labels[i]);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ from: labels[i - 1], to: labels[i], key });
    }
    return out;
  }, [labels]);

  const curatedEntries = Object.entries(curation.multipliers)
    .sort((a, b) => b[1] - a[1]);

  // The standalone is "in plugin" (juce bridge) but has no external host
  // transport, so it needs the local WebAudio Play button — same as the
  // browser. The AUv3 in a DAW is host-driven (no local Play).
  const isStandalone = IN_PLUGIN && /standalone/i.test(runtime?.wrapper ?? "");
  const showLocalPlay = !IN_PLUGIN || isStandalone;
  // Standalone MIDI output — drive an external synth (or another suite app)
  // instead of the internal Web Audio preview. Same gate as the local Play.
  const midiOutUi = useMidiOut(showLocalPlay);
  // Chord-follow source: the local player when it's running (browser/standalone),
  // else the host transport (AUv3 in a DAW).
  const playIdx = IN_PLUGIN && !playing ? hostPlayhead : playhead;

  // Common opening chords (for the first slot of an empty progression): the
  // corpus's most likely start, then the most common chords overall.
  const tapKey = useMemo(() => ({ tonic, mode }), [tonic, mode]);
  // Tap to play wants eight to start from (and to top up with): the same openers, then the next most common chords.
  const tapOpeners = useMemo(() => {
    const start = startLabel(table[mode], mode);
    return [start, ...startOptions.filter((l) => l !== start)].slice(0, 16);
  }, [mode, startOptions]);
  const openerLabels = useMemo(() => {
    const start = startLabel(table[mode], mode);
    return [start, ...startOptions.filter((l) => l !== start)].slice(0, 6);
  }, [mode, startOptions]);

  // The "+" picker's suggester: where to go next from the chord before the
  // insertion point. Offers the held MIDI chord first (input by MIDI), then
  // corpus continuations voiceled from the previous voicing — or, for the
  // first chord, common openers. Read through a ref by the editor, so it
  // always sees the current latch and voicings.
  const suggestNext = useCallback(({ before, atEnd, key }) => {
    const out = [];
    if (latched) out.push({ label: latched.symbol, symbol: latched.symbol, notes: latched.notes, kind: "played" });
    const lastLabel = before ? labelOfChord(before, key) : null;
    if (lastLabel) {
      const lastVoicing = atEnd && voicings.length
        ? voicings[voicings.length - 1].notes
        : voiceChord(realizeChord(before, key).pcs, realizeChord(before, key).rootPc, "close");
      for (const s of nextChordSuggestions(table[key.mode], key, lastLabel, lastVoicing, { fallback: openerLabels, max: 7 })) {
        out.push({ label: s.label, symbol: s.symbol, notes: s.notes, movement: s.movement });
      }
    } else {
      for (const label of openerLabels) {
        const ch = realizeLabel(label, key);
        if (ch) out.push({ label, symbol: ch.symbol, notes: voiceChord(ch.pcs, ch.rootPc, "close") });
      }
    }
    return out;
  }, [latched, voicings, openerLabels]);

  // MIDI panel: alternative voicings of the held chord (smoothest first), and
  // "completions" — common chords the played notes are one tone shy of.
  const playedVoicings = useMemo(() => {
    if (!latched?.chord) return [];
    const pcs = latched.chord.templatePcs ?? latched.chord.observedPcs ?? [];
    const from = voicings.length ? voicings[voicings.length - 1].notes : null;
    return voicingSuggestions(pcs, latched.chord.root, { from, max: 4 });
  }, [latched, voicings]);
  const completions = useMemo(
    () => (latched ? chordCompletions(latched.notes, { max: 3 }) : []),
    [latched],
  );
  // The inline ghost (Q1): the held live-MIDI chord, rendered at the write
  // cursor inside the editor. ✓ writes it (locking the played voicing) and
  // advances; the options disclosure carries completions + alternate voicings.
  // The editor does the insertion at its cursor; `onConsumed` clears the latch.
  const ghost = useMemo(() => {
    if (!IN_PLUGIN || !latched) return null;
    return {
      label: latched.symbol,
      detail: latched.notes.map((n) => midiName(n)).join(" "),
      confirm: { token: latched.symbol, voicing: latched.notes },
      options: [
        ...completions.map((s) => ({ label: s.symbol, detail: "+ " + midiName(s.added), insert: { token: s.symbol, voicing: s.notes } })),
        ...playedVoicings.map((s) => ({ label: s.label, detail: `${s.notes.map((n) => midiName(n)).join(" ")} · ${s.movement} st`, insert: { token: latched.symbol, voicing: s.notes } })),
      ],
      onConsumed: () => setLatched(null),
    };
  }, [latched, completions, playedVoicings]);
  // The genId an op produces (only opCount changes for extend/clear/reset).
  // `o` overrides key/mode for ops that change them in the same tick (loading a
  // progression in a new key) — the setters are async, so we can't read them back.
  const genIdFor = (op, o = {}) =>
    `${o.tonic ?? tonic}|${o.mode ?? mode}|${seed}|${bars}|${harmonicRhythm}|${temperature}|${method}|${startFrom}|${variety}|${reharm}|${modulate}|${smart}|${op}`;

  /** Append a chord into the working progression, filling the last bar to the
   *  current rhythm's density (chords/bar) before starting a new bar.
   *  Durations are derived from the bar's count at realization. */
  function appendChord(prog, ch) {
    if (!prog.sections.length) prog.sections = [{ bars: [] }];
    const barsArr = prog.sections[0].bars;
    const last = barsArr[barsArr.length - 1];
    const perBar = Math.max(1, Math.round(BEATS_PER_BAR / rhythmBeats(harmonicRhythm)));
    if (last && !last.repeat && last.chords.length < perBar) last.chords.push(ch);
    else barsArr.push({ chords: [ch] });
  }

  /** Append a generated continuation from the working progression's last
   *  chord (extend-from-chord; works from a hand-typed chord or blank). */
  function handleExtend() {
    const flat = effectiveProg.sections.flatMap((s) => s.bars).flatMap((b) => (b.repeat ? [] : b.chords));
    const last = flat[flat.length - 1];
    const startTok = last
      ? (last.source === "degree" && last.degree ? last.degree.numeral + last.degree.suffix : (last.inputText ?? null))
      : null;
    const cont = generateLabels(table[mode], mode,
      { length: 5, seed: seed * 31 + opCount + 1, curation, method: "markov", temperature, startFrom: startTok });
    const toks = startTok && cont[0] === startTok ? cont.slice(1) : cont;
    const next = clone(effectiveProg);
    for (const tok of toks) {
      const ch = parseLeadsheet(tok, { tonic, mode }).sections[0]?.bars[0]?.chords[0];
      if (ch) appendChord(next, ch);
    }
    setEdited({ genId: genIdFor(opCount + 1), prog: next });
    setOpCount((n) => n + 1);
  }

  /** Rate the transition INTO chord `i` (👍 dir +1 / 👎 dir −1): nudges the
   *  corpus weight for the move prev→this. The first chord has no incoming
   *  transition. */
  // Functional degrees read in each chord's OWN section key (Q2/Q6) — so a V→I
  // in the G bridge writes to the same key-independent "V7→Imaj7" weight as in
  // the C verse (the one functional ledger).
  function keyAt(i) {
    const area = impliedAreas.find((a) => i >= a.start && i <= a.end);
    return area?.key ?? chords[i]?.secKey ?? { tonic, mode };
  }
  function rateIncoming(i, dir) {
    if (i <= 0 || i >= chords.length) return;
    const from = functionalOfRealized(chords[i - 1], keyAt(i - 1));
    const to = functionalOfRealized(chords[i], keyAt(i));
    if (!from || !to || from === to) return;
    setCuration((c) => adjustTransition(c, from, to, dir > 0 ? TRANSITION_STEP : 1 / TRANSITION_STEP));
    noteTransition(from, to, dir > 0, "leadsheet", keyAt(i));
  }

  // ── Likes and cuts, written as choice records too (docs/SMALL_LOCAL_MODEL.md) ──
  /** Remember one choice until the musicker keeps it (null choices are skipped). */
  function noteChoice(choice) {
    if (choice) setPendingChoices((list) => [...list, choice]);
  }
  /** A transition liked or cut, in the key it was heard in (the progression's key by default). */
  function noteTransition(from, to, liked, where, key = { tonic, mode }) {
    noteChoice(transitionChoice(from, to, liked, { tonicPc: TONIC_PC[key.tonic], mode: key.mode, where, idea: docMeta.title }));
  }
  /** The whole progression rated: "More like this" or "Less like this". */
  function noteRating(liked) {
    noteChoice(ratingChoice(labels, liked, { tonicPc: TONIC_PC[tonic], mode, where: "progression", idea: docMeta.title }));
  }
  /** Keep the waiting choices in the library as one local-only choice log. */
  function keepChoices() {
    if (!pendingChoices.length) return;
    const item = curationLogItem(pendingChoices, { idea: docMeta.title || "" });
    setLibrary((list) => [item, ...list]);
    setPendingChoices([]);
    toast({ text: `Kept ${item.facets.choices} choices in your library, on this device` });
  }
  /** Current multiplier on the transition into chord `i` (drives 👍/👎 state). */
  function incomingRating(i) {
    if (i <= 0 || i >= chords.length) return 1;
    const from = functionalOfRealized(chords[i - 1], keyAt(i - 1));
    const to = functionalOfRealized(chords[i], keyAt(i));
    return from && to ? multiplierFor(curation, from, to) : 1;
  }

  /** Lineage for the inspector's "why this chord": ties curation to rationale
   *  (Step 05) — when the move into chord `i` is one you've biased, say so, so
   *  curation and "why this chord" are the same story. Neutral moves return
   *  null (no invented rationale). */
  function chordRationale(i) {
    if (i <= 0 || i >= chords.length) return null;
    const from = functionalOfRealized(chords[i - 1], keyAt(i - 1));
    const to = functionalOfRealized(chords[i], keyAt(i));
    if (!from || !to || from === to) return null;
    const mult = multiplierFor(curation, from, to);
    if (mult > 1.001) return `You favor ${from}→${to} — boosted ×${mult.toFixed(2)} in your profile.`;
    if (mult < 0.999) return `You’ve eased off ${from}→${to} — softened ÷${(1 / mult).toFixed(2)} in your profile.`;
    return null;
  }

  // Profile-as-shape (Step 05): the strongest few boosts/suppressions + count.
  const profileShape = useMemo(() => profileSummary(curation, { max: 4 }), [curation]);

  /** Chord-scale line for the inspector (Track C / design Q5): the scale a
   *  player draws on over chord `i`, with each option's avoid notes spelled
   *  out — "Lydian · or Ionian (avoid F)" / "Mixolydian (avoid F)". The
   *  headline prefers the avoid-note-free scale; alternates are demoted but
   *  still call out their own avoid notes. */
  function chordScaleText(i) {
    const ch = chords[i];
    if (!ch || ch.rootPc == null || !ch.pcs?.length) return null;
    const cs = chordScaleFor(ch.rootPc, ch.pcs);
    if (!cs) return null;
    const keyPc = TONIC_PC[keyAt(i).tonic] ?? 0;
    const avoidOf = (avoid) => (avoid.length ? ` (avoid ${avoid.map((pc) => spellRoot(pc, keyPc)).join(" ")})` : "");
    const head = `${cs.scaleName}${avoidOf(cs.avoid)}`;
    const alts = cs.alternates.length
      ? ` · or ${cs.alternates.map((a) => `${a.scaleName}${avoidOf(a.avoid)}`).join(", ")}` : "";
    return `${head}${alts}`;
  }

  /** Chord-scale grid data for the inspector hero (Q5): the chord's root + a
   *  per-pc role map (chord / scale / tension / avoid) for the pad grid. */
  function scaleGridOf(i) {
    const ch = chords[i];
    if (!ch || ch.rootPc == null || !ch.pcs?.length) return null;
    const cs = chordScaleFor(ch.rootPc, ch.pcs);
    if (!cs) return null;
    const roles = new Map();
    for (const pc of cs.scalePcs) roles.set(pc, "scale");
    for (const pc of cs.tensions) roles.set(pc, "tension");
    for (const pc of cs.avoid) roles.set(pc, "avoid");
    for (const pc of ch.pcs) roles.set(pc, "chord"); // chord tones win
    // Live: when this chord is the one sounding now, pulse its tones (the editor
    // re-renders on the playhead, so the grid lights as playback reaches it).
    const now = i === playIdx && playIdx >= 0 ? new Set(ch.pcs) : undefined;
    return { rootPc: ch.rootPc, roles, now };
  }

  /** Card data for a chord (now-playing / next-up): the two readings + scale. */
  function chordCard(i) {
    const ch = chords[i];
    if (!ch) return null;
    const degree = functionalOfRealized(ch, keyAt(i)) || ch.label;
    const name = ch.symbol;
    return {
      primary: display === "absolute" ? name : degree,
      secondary: display === "absolute" ? degree : name,
      scale: chordScaleText(i),
    };
  }

  /** Motion overlay (Q4): the root-motion character INTO chord `i` — "fifth"
   *  (cadence) / "step" — or null. Honors the density ("notable" hides ordinary
   *  diatonic steps; "all" shows every step/fifth). */
  function motionOf(i) {
    if (showMotion === "off" || i <= 0 || i >= chords.length) return null;
    const a = chords[i - 1], b = chords[i];
    if (a?.rootPc == null || b?.rootPc == null) return null;
    const k = keyAt(i);
    const { motion, notable } = transitionMotion(a.rootPc, b.rootPc, TONIC_PC[k.tonic] ?? 0, k.mode);
    if (motion !== "fifth" && motion !== "step") return null;
    if (showMotion === "notable" && !notable) return null;
    return motion;
  }

  /** Blank the leadsheet — start from scratch (type a chord, then Extend). */
  function handleClear() {
    setEdited({ genId: genIdFor(opCount + 1), prog: { key: { tonic, mode }, sections: [{ bars: [] }] } });
    setOpCount((n) => n + 1);
  }

  /** Save the curation profile to a file (native picker in-plugin; download in
   *  the browser — blob/data: anchors crash the WKWebView). */
  function saveProfile() {
    const savedAt = new Date().toISOString();
    const stamp = savedAt.slice(0, 16).replace(/[:T]/g, "-"); // 2026-06-14-15-30
    const filename = `curation-profile-${stamp}.json`;
    const bytes = new TextEncoder().encode(exportCuration(curation, { savedAt }));
    if (bridge?.saveFile?.(filename, bytes)) return;
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  /** Parse a profile's text and stage it for Replace/Merge. */
  function receiveProfileText(text) {
    try {
      const incoming = importCuration(text);
      setPendingProfile({ multipliers: incoming.multipliers, count: Object.keys(incoming.multipliers).length });
      setProfileError(null);
    } catch {
      setProfileError("That file isn't a curation profile.");
    }
  }

  /** Load a profile from a file (native picker in-plugin → on("fileOpened");
   *  <input type=file> in the browser). */
  function loadProfile() {
    setProfileError(null);
    fileKindRef.current = "profile";
    if (bridge?.openFile?.("*.json")) return; // arrives via the fileOpened listener
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json";
    input.onchange = () => input.files?.[0]?.text().then(receiveProfileText).catch(() => setProfileError("Couldn't read that file."));
    input.click();
  }

  // ── Patches — save/recall a whole generator parameter set (Step 02) ──────
  /** The generator settings (a "patch") — not the document, not the profile. */
  function currentPatch() {
    return { tonic, mode, bars, harmonicRhythm, temperature, variety, reharm, modulate, smart, method, startFrom, voicingShape, voiceLeadMode, channelMode };
  }
  /** Apply a loaded patch's settings (each field validated by its setter). */
  function applyPatchText(text) {
    try {
      const p = JSON.parse(text);
      const s = p && (p.params ?? p); // accept {params:{…}} or a bare settings object
      if (!s || typeof s !== "object") throw new Error("not a patch");
      if (s.tonic) setTonic(s.tonic);
      if (s.mode) setMode(s.mode);
      if (s.bars) setBars(s.bars);
      if (s.harmonicRhythm) setHarmonicRhythm(s.harmonicRhythm);
      if (typeof s.temperature === "number") setTemperature(s.temperature);
      if (s.variety) setVariety(s.variety);
      if (s.reharm) setReharm(s.reharm);
      if (s.modulate) setModulate(s.modulate);
      if (s.smart) setSmart(s.smart);
      if (s.method) setMethod(s.method);
      setStartFrom(s.startFrom ?? null);
      if (s.voicingShape) setVoicingShape(s.voicingShape);
      if (s.voiceLeadMode) setVoiceLeadMode(s.voiceLeadMode);
      if (s.channelMode) setChannelMode(s.channelMode);
      setProfileError(null);
    } catch { setProfileError("That file isn't a generator patch."); }
  }
  /** Keep the current generator settings in the Library (kind: patch) — the
   *  shared drawer replaced the old file-based patch Save…/Load… segment;
   *  the same self-identified proggenie-patch JSON now travels as the
   *  envelope payload (wrapPatch) instead of a loose file. */
  function savePatchToLibrary() {
    const savedAt = new Date().toISOString();
    const entry = {
      id: newId(), kind: "patch", savedAt,
      title: `Patch — ${tonic} ${mode} · ${bars} bars · ${method}`,
      file: { format: "proggenie-patch", version: 1, savedAt, params: currentPatch() },
    };
    setLibrary((list) => [entry, ...list]);
  }

  // ── Library & import — the progression as a document (Step 03) ───────────
  // Four front doors: New (Blank) · Generate (New take) · Open (library) ·
  // Import (paste bar notation / open .mid). The library holds only the
  // musician's OWN saved progressions; the corpus is never browsable here.

  /** Make `prog` the working document: adopt its key, stamp it as the current
   *  edit (with the new key baked into the genId so it doesn't read stale),
   *  and record where it came from for the source badge. */
  function loadProgression(prog, meta = {}) {
    const k = prog?.key ?? { tonic, mode };
    const nextTonic = k.tonic ?? tonic;
    const nextMode = k.mode ?? mode;
    if (nextTonic !== tonic) setTonic(nextTonic);
    if (nextMode !== mode) setMode(nextMode);
    setEdited({ genId: genIdFor(opCount + 1, { tonic: nextTonic, mode: nextMode }), prog });
    setOpCount((n) => n + 1);
    setDocMeta({ title: meta.title ?? "", composer: meta.composer ?? "", source: meta.source ?? "loaded" });
    setDocError(null);
    setImportOpen(false);
    setLibraryOpen(false);
  }

  /** Bars in the working progression (counts %-held bars). */
  const docBarCount = effectiveProg.sections.reduce((n, s) => n + s.bars.length, 0);

  /** Save the current document into the library (a snapshot — later edits make
   *  a new entry unless you overwrite by title). */
  function saveToLibrary() {
    const title = (docMeta.title || "").trim() || "Untitled progression";
    const entry = {
      id: newId(), kind: "document", title, composer: (docMeta.composer || "").trim(),
      source: docMeta.source || "edited", savedAt: new Date().toISOString(),
      key: `${tonic} ${mode}`, bars: docBarCount, prog: clone(effectiveProg),
      // Made here, not typed or imported: say so, so the library can show where it came from.
      ...(docMeta.source === "generated" && { style: "jazz standards", engine: "proggenie", seed }),
    };
    setLibrary((list) => [entry, ...list]);
    setDocMeta((m) => ({ ...m, title, source: "saved" }));
    // In the plugin, the progression also goes to the suite library folder,
    // as a new item, so other pieces can play over it (the shell answers
    // enkerliLibrarySaved; an older shell doesn't, and nothing is said).
    const item = IN_PLUGIN ? suiteItemFor(entry) : null;
    if (item) bridge.send("enkerliLibrarySave", { file: item.file, text: item.text });
  }

  /** Save a snapshot of the curation profile in the Library (kind: profile).
   *  File export/import stays in the curation panel for cross-device sharing. */
  function saveProfileToLibrary() {
    const savedAt = new Date().toISOString();
    const n = Object.keys(curation.multipliers).length;
    const entry = {
      id: newId(), kind: "profile", savedAt,
      title: `Profile — ${n} weight${n === 1 ? "" : "s"}`,
      file: JSON.parse(exportCuration(curation, { savedAt })),
    };
    setLibrary((list) => [entry, ...list]);
  }

  /** Recall a saved progression as the working document. */
  function openFromLibrary(entry) {
    loadProgression(clone(entry.prog), { title: entry.title, composer: entry.composer, source: "library" });
  }
  function renameInLibrary(entry, title) {
    setLibrary((list) => list.map((e) => (e.id === entry.id ? { ...e, title } : e)));
  }
  function duplicateInLibrary(entry) {
    const copy = {
      id: newId(), title: `${entry.title} copy`, composer: entry.composer || "",
      source: "edited", savedAt: new Date().toISOString(),
      key: entry.key, bars: entry.bars, prog: clone(entry.prog),
    };
    setLibrary((list) => [copy, ...list]);
  }
  /** Delete with the suite's one destructive idiom (Q4): optimistic + undo toast. */
  function deleteFromLibrary(entry) {
    const idx = library.findIndex((e) => e.id === entry.id);
    setLibrary((list) => list.filter((e) => e.id !== entry.id));
    toast({
      text: `Deleted “${entry.title}”`,
      undo: () => setLibrary((list) => {
        if (list.some((e) => e.id === entry.id)) return list;
        const n = [...list]; n.splice(Math.min(idx < 0 ? 0 : idx, n.length), 0, entry); return n;
      }),
    });
  }

  /** The Library panel's Open, dispatched by kind: documents open as the
   *  working progression; patches apply their generator params; profiles
   *  stage as the pending Replace/Merge (never silently clobber taste). */
  function recallFromLibrary(entry) {
    if (entry.kind === "choice-log") {
      // Kept taps teach the small local model; there is nothing to open here.
      toast({ text: `${entry.facets?.choices ?? 0} tapped choices, kept on this device for the model to learn from` });
    } else if (entry.kind === "patch") {
      applyPatchText(JSON.stringify(entry.file));
      setLibraryOpen(false);
    } else if (entry.kind === "profile") {
      receiveProfileText(JSON.stringify(entry.file));
      setShowCuration(true); // the Replace/Merge staging lives in the curation panel
      setLibraryOpen(false);
    } else {
      openFromLibrary(entry);
    }
  }

  /** Import typed/pasted bar notation (e.g. "Dm7 G7 | Cmaj7") as the working
   *  document, realized in the current key. A line break reads as a bar
   *  boundary too, so multi-line lead sheets paste in naturally. */
  function importPaste() {
    const text = (pasteText || "").trim();
    if (!text) { setDocError("Type or paste some chords first (e.g. Dm7 G7 | Cmaj7)."); return; }
    const prog = parseLeadsheet(text.replace(/\n+/g, " | "), { tonic, mode });
    const any = prog?.sections?.some((s) => s.bars.some((b) => b.chords?.length));
    if (!any) { setDocError("Couldn't read any chords from that — use bar notation like Dm7 G7 | Cmaj7."); return; }
    loadProgression(prog, { source: "imported" });
    // You typed chord names, so show chord names (you can still flip to degrees).
    if (/[A-G]/.test(text)) setDisplay("absolute");
    setPasteText("");
  }

  /** Decode a Standard MIDI File's bytes into a progression (reads the embedded
   *  canonical Progression when present; otherwise infers from the notes). */
  function receiveMidiBytes(bytes) {
    const prog = progressionFromSMF(bytes);
    if (!prog) { setDocError("That .mid file doesn't carry a readable progression."); return; }
    loadProgression(prog, { source: "midi" });
  }

  /** Open a .mid file (native picker in-plugin → on("fileOpened"); <input> in
   *  the browser). */
  function importMidi() {
    setDocError(null);
    fileKindRef.current = "midi";
    if (bridge?.openFile?.("*.mid")) return; // arrives via the fileOpened listener
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".mid,.midi,audio/midi";
    input.onchange = () => {
      const f = input.files?.[0];
      if (!f) return;
      f.arrayBuffer().then((buf) => receiveMidiBytes(new Uint8Array(buf)))
        .catch(() => setDocError("Couldn't read that file."));
    };
    input.click();
  }

  // Cluster slot 2 (MIDI) — memoized so playback's 10 Hz re-renders don't
  // re-render the cluster (update() would close an open popover). Hidden
  // in-DAW (the host owns routing); "No Web MIDI" is a chip state, not
  // a hidden control.
  const clusterMidi = useMemo(() => {
    if (!showLocalPlay) return null;
    // JUCE standalone (iPad/desktop): MIDI is native — the C++ side owns
    // routing (the wrapper's audio/MIDI settings), so "No Web MIDI" would
    // be false. WebMIDI only ever applies in a browser.
    if (IN_PLUGIN) return { native: true, badge: isStandalone ? "Standalone" : undefined };
    if (!midiOut.midiSupported() || midiOutUi.error) return { unavailable: true };
    return {
      outputs: midiOutUi.outputs.map((p) => ({ id: p.id, name: p.name })),
      selectedOutId: midiOutUi.selectedId,
      noneOption: "Internal (Web Audio)",
      onSelectOut: midiOutUi.select,
      badge: isStandalone ? "Standalone" : undefined,
    };
  }, [showLocalPlay, midiOutUi.outputs, midiOutUi.selectedId, midiOutUi.error, midiOutUi.select, isStandalone]);

  // The frame's own buttons and pill: the MIDI output, the library, and the progression that is open.
  useEffect(() => {
    frameCluster({ midi: clusterMidi, library: { count: library.length, onToggle: () => { setImportOpen(false); setLibraryOpen((o) => !o); } } });
  }, [clusterMidi, library.length]);
  const libraryRef = useRef(null);
  useEffect(() => { if (libraryOpen) libraryRef.current?.scrollIntoView?.({ block: "nearest" }); }, [libraryOpen]);
  useEffect(() => { frameCurrent({ label: docMeta.title.trim() || "Untitled progression", detail: `${tonic} ${mode}` }); }, [docMeta.title, tonic, mode]);
  // What went wrong is written where it happened, and said in the frame's foot.
  useEffect(() => { if (docError) frameSay(docError); }, [docError]);
  useEffect(() => { if (profileError) frameSay(profileError); }, [profileError]);

  // Play, for the piece on its own; in a host, the host's Play is the one that counts.
  const togglePlay = () => (playing ? stop() : play(voicings, bpm, cue));
  const toggleRef = useRef(togglePlay); toggleRef.current = togglePlay;
  const fromTheTop = () => { setCue(0); if (playing) play(voicings, bpm); };
  const topRef = useRef(fromTheTop); topRef.current = fromTheTop;
  useEffect(() => (showLocalPlay ? bindPlayKey(() => toggleRef.current(), { onRestart: () => topRef.current() }) : undefined), [showLocalPlay]);
  const beatNow = IN_PLUGIN && !playing ? hostBeat : playhead >= 0 ? (chordSpans.starts[playhead] ?? 0) : -1;
  const newTake = () => { setSeed((n) => n + 1); setExtensions([]); };

  return (
    <div className="pg-app">
        {/* The progression as a document: what it's called, where it came from, and the ways in
            (New, Type or import, the Library in the frame's head). */}
        <section className="es-card" aria-label="This progression">
          <div className="es-row">
            <label className="es-field pg-title">Title
              <input className="es-control" placeholder="Untitled progression"
                value={docMeta.title} onChange={(e) => setDocMeta((m) => ({ ...m, title: e.target.value }))} />
            </label>
            <label className="es-field">Composer
              <input className="es-control" placeholder="Nobody named"
                value={docMeta.composer} onChange={(e) => setDocMeta((m) => ({ ...m, composer: e.target.value }))} />
            </label>
            <span className="pg-small" title="Where this progression came from, its key and its length">{docMeta.source}, {tonic} {mode}, {docBarCount} bar{docBarCount === 1 ? "" : "s"}</span>
            <span className="pg-end">
              <button type="button" className="es-btn es-small" title="Blank the sheet: start a new progression from scratch"
                onClick={() => { handleClear(); setDocMeta({ title: "", composer: "", source: "new" }); }}>New</button>
              <button type="button" className="es-btn es-small" title="Type or paste a leadsheet in bar notation, or open a .mid file" aria-expanded={importOpen}
                onClick={() => { setImportOpen((o) => !o); setLibraryOpen(false); }}>Type or import</button>
              <button type="button" className="es-btn es-small" title="Save this progression to your library" onClick={saveToLibrary}>Save to library</button>
            </span>
          </div>
          {docError && <p className="pg-error">{docError}</p>}

          {importOpen && (
            <div className="pg-drawer">
              <label className="pg-paste">Type or paste a leadsheet: a bar line is <code>|</code> or a new line, and <code>%</code> repeats a bar
                <textarea className="es-control" rows={4}
                  placeholder={"Dm7 G7 | Cmaj7 | A7 | Dm7\nCmaj7 | Am7 | Dm7 G7 | Cmaj7 | %"}
                  value={pasteText} onChange={(e) => setPasteText(e.target.value)} />
              </label>
              <div className="es-row">
                <button type="button" className="es-btn es-small es-primary" onClick={importPaste}>Use these chords</button>
                <button type="button" className="es-btn es-small" title="Open a Standard MIDI File" onClick={importMidi}>Open a .mid file</button>
                <span className="pg-small">read in {tonic} {mode}</span>
              </div>
            </div>
          )}

          {libraryOpen && (
            <div className="pg-drawer" ref={libraryRef}>
              <LibraryPanel library={library}
                onOpen={recallFromLibrary}
                onRename={renameInLibrary}
                onDuplicate={duplicateInLibrary}
                onDelete={deleteFromLibrary} />
            </div>
          )}
        </section>

        <section className="es-card" aria-labelledby="pg-make">
          <header>
            <h2 id="pg-make">Make a progression</h2>
            <span className="pg-small">It follows each setting as you change it.</span>
          </header>
          <div className="pg-groups">
          <GenGroup label="Key and length">
            <Menu label="Key" value={tonic} onChange={setTonic} options={ROOTS} />
            <Strip label="Mode" value={mode} onChange={setMode} options={[["major", "Major"], ["minor", "Minor"]]} />
            <Menu label="Bars" value={bars} onChange={(v) => setBars(Number(v))} options={[2, 4, 8, 12, 16, 24, 32]} />
            <Menu label="Each chord lasts" value={harmonicRhythm} onChange={setHarmonicRhythm}
              about="How long a chord lasts; Varied mixes lengths"
              options={[["quarter", "1 beat"], ["half", "2 beats"], ["whole", "1 bar"], ["double", "2 bars"], ["quad", "4 bars"], ["varied", "Varied"]]} />
          </GenGroup>

          <GenGroup label="Adventurousness">
            <div className="pg-slider" title="How unusual each move is: how far down the list of likely chords the walk reaches">
              <Slider label="Surprise" value={temperature} min={0.25} max={4} default={1} curve="exp" ends={["usual moves", "unusual moves"]}
                format={(v) => v.toFixed(2)} onChange={(v) => setTemperature(Number(v.toFixed(2)))}
                onUnreadable={(t) => frameSay(`“${t}” is not a value for Surprise.`)} />
            </div>
            <Strip label="Freshness" value={variety} onChange={setVariety}
              about="How hard to avoid clichés: repeats, quick returns, and V to I cadences"
              options={[["faithful", "Faithful"], ["fresh", "Fresh"], ["bold", "Bold"]]} />
          </GenGroup>

          <GenGroup label="Source">
            <Strip label="Engine" value={method} onChange={setMethod}
              options={[["markov", "Corpus walk"], ["markov-cadence", "Walk, then cadence"], ["circle", "Circle of fifths"]]} />
            <Menu label="Start from" value={startFrom ?? ""} onChange={(v) => setStartFrom(v || null)}
              about="The chord the walk starts on" options={[["", "tonic (auto)"], ...startOptions]} />
          </GenGroup>

          <GenGroup label="Voice">
            <Menu label="Voicing" value={voicingShape} onChange={setVoicingShape} about="The shape each chord starts from"
              options={[["close", "Close"], ["open", "Open"], ["drop2", "Drop 2"], ["drop3", "Drop 3"], ["spread", "Spread"], ["rootless", "Rootless"], ["shell", "Shell (3rd and 7th)"]]} />
            <Strip label="Voice leading" value={voiceLeadMode} onChange={setVoiceLeadMode}
              about="None: every chord in its home shape. Loose: moved to the nearest register. Strict: as little motion as possible"
              options={[["none", "None"], ["loose", "Loose"], ["strict", "Strict"]]} />
            <Strip label="Channels" value={channelMode} onChange={setChannelMode}
              about="Which MIDI channels the voices go to. The whole chord on 1 or on 16 are the two global channels of MPE; set Learner's chord channel to match (docs/SUITE_MAP.md §4)"
              options={[["single", "All on 1"], ["chordChannel", "All on 16"], ["split", "Bass 1, chords 2"], ["perVoice", "One a voice"]]} />
          </GenGroup>
          </div>

          <details className="es-section">
            <summary>Depth: context, substitutions and key changes</summary>
            <div className="es-section-body es-row">
              <Strip label="Context" value={smart} onChange={setSmart}
                about="Where the corpus knows what tends to follow a pair of chords, lean on it, for longer phrases"
                options={[["off", "1 chord"], ["on", "2 chords"], ["deep", "2 chords, deep"]]} />
              <Strip label="Reharm" value={reharm} onChange={setReharm}
                about="Now and then, a tritone (♭II7 for V7) or backdoor (♭VII7) dominant in place of the plain one"
                options={[["off", "Off"], ["subtle", "Subtle"], ["bold", "Bold"]]} />
              <Strip label="Change key" value={modulate} onChange={setModulate}
                about="Moves to a related key every few bars. To read the harmony's own key areas, use Implied keys over the leadsheet"
                options={[["off", "Never"], ["4", "Every 4 bars"], ["8", "Every 8 bars"]]} />
            </div>
          </details>

          <div className="es-row pg-actions">
            <button type="button" className="es-btn es-primary" title="Another walk with the same settings" onClick={newTake}>New take</button>
            <button type="button" className="es-btn" title="Go on from the last chord, typed or made" onClick={handleExtend}>Extend</button>
            <button type="button" className="es-btn" title="Clear the leadsheet" onClick={handleClear}>Blank</button>
            <button type="button" className="es-btn" title="Keep these settings in the library, to open again" onClick={savePatchToLibrary}>Save patch</button>
          </div>
        </section>

        <section className="es-card es-row pg-play" aria-label="Play and send">
          <Transport label="Play the progression" directions={showLocalPlay ? ["forward"] : []}
            clock={showLocalPlay ? null : { source: "host", bpm: host.bpm }}
            state={{ external: false, clockRunning: showLocalPlay ? playing : host.playing, userPaused: showLocalPlay && !playing && cue > 0, started: 0 }}
            position={beatNow >= 0 ? beatNow : cue > 0 ? chordSpans.starts[cue] ?? null : null} beatsPerBar={BEATS_PER_BAR}
            unavailable={voicings.length ? null : "No chords to play yet"} onToggle={togglePlay} />
          {showLocalPlay && cue > 0 && !playing && <button type="button" className="es-btn es-small es-quiet" onClick={() => setCue(0)}>Back to the start</button>}
          {showLocalPlay && <div className="pg-slider"><Slider label="Tempo" value={bpm} min={40} max={300} step={1} default={120} curve="int" compact
            format={(v) => `${Math.round(v)} BPM`} onChange={(v) => setBpm(Math.round(v))} /></div>}
          <span className="pg-end">
            <button type="button" className="es-btn es-small" onClick={() => navigator.clipboard?.writeText(chords.map((c) => c.symbol).join(" | ")).then(() => frameSay("Chords copied."))}>Copy chords</button>
            <button type="button" className="es-btn es-small" title="A looping GloriArp groove open in the Workspace takes these chords at its next pass"
              onClick={() => {
                const prog = progressionFromVoicings(voicings, { tonic, mode });
                if (publishProgression(prog)) toast({ text: "Progression on the suite bus: GloriArp in the Workspace picks it up" });
                else toast({ text: "Nothing to send yet, or this browser can't send between pages" });
              }}>
              Send to Workspace
            </button>
            {/* Both write the same MIDI file, which carries the leadsheet, through the one native save or share path. */}
            <button type="button" className="es-btn es-small" title="A MIDI file that carries the leadsheet: open it in MIDIcurator, which reads the progression back"
              onClick={() => exportProgression(bridge, voicings, { bpm, tonic, mode, seed, channelMode, title: docMeta.title, destination: "midicurator" })}>
              Send to MIDIcurator
            </button>
            <button type="button" className="es-btn es-small" title="A Standard MIDI File, with the chord symbols as markers"
              onClick={() => exportProgression(bridge, voicings, { bpm, tonic, mode, seed, channelMode, title: docMeta.title })}>
              Export MIDI file
            </button>
          </span>
        </section>

        {/* Now-playing chord card — follows the playhead during playback (Q5
            live): the sounding chord, its lit scale grid, and what's next. */}
        {playIdx >= 0 && playIdx < chords.length && (
          <NowPlaying
            current={chordCard(playIdx)}
            next={playIdx + 1 < chords.length ? chordCard(playIdx + 1) : null}
            grid={scaleGridOf(playIdx)}
            layout={gridLayout}
            onLayout={setGridLayout}
          />
        )}

        <section className="es-card" aria-labelledby="pg-sheet">
          <header>
            <h2 id="pg-sheet">Leadsheet</h2>
            {edited && edited.genId === genId && <span className="es-row"><span className="pg-small">Edited</span>
              <button type="button" className="es-btn es-small" onClick={() => { setEdited(null); setOpCount((n) => n + 1); }}>Back to the one made</button></span>}
          </header>
          <div className="es-row pg-tools">
            <Strip label="A tap" value={tool} onChange={setTool}
              options={[["edit", "Edits"], ["rate-up", "Asks for more"], ["rate-down", "Asks for less"]]} />
            {/* Composing thinks in degrees; reading or typing in a known tune thinks in names. */}
            <Strip label="Chords as" value={display} onChange={setDisplay} options={[["functional", "Degrees"], ["absolute", "Names"]]} />
            {/* Root motion over the chart: ↝ for a fifth, an underline for a step. Notable leaves out plain diatonic steps. */}
            <Strip label="Root motion" value={showMotion} onChange={setShowMotion} about="Marks a move by a fifth with ↝ and a step with an underline"
              options={[["off", "Off"], ["notable", "Notable"], ["all", "All"]]} />
            {/* Reads the harmony's own key areas; a way of seeing it, which changes no chord. */}
            <span title="Finds secondary dominants and passing keys, and spells them in their own key">
              <Toggle label="Implied keys" pressed={showImplied} onChange={setShowImplied} />
            </span>
          </div>
          <p className="pg-small">
            {tool === "edit" ? "Tap a chord to open it, the space between two to add one, and the grip to move it."
              : `Tap a chord to ${tool === "rate-up" ? "favour" : "ease off"} the move into it.`}
          </p>
          {chords.length === 0 && (
            <div className="es-empty es-row">
              <span>The sheet is empty. Make a</span>
              <button type="button" className="es-btn es-small es-primary" onClick={newTake}>New take</button>
              <button type="button" className="es-btn es-small" onClick={() => { setImportOpen(true); setLibraryOpen(false); }}>Type a leadsheet</button>
              <span>like <code>Dm7 G7 | Cmaj7</code>, or play MIDI.</span>
            </div>
          )}
          <LeadsheetEdit key={genId} progression={effectiveProg} activeIndex={playIdx}
            onEdit={(p) => setEdited({ genId, prog: p })} suggest={suggestNext}
            onRate={rateIncoming} ratingOf={incomingRating} rationaleOf={chordRationale}
            scaleOf={chordScaleText} scaleGridOf={scaleGridOf} ratingSignal={curation} tool={tool} display={display} keyAreas={impliedAreas} ghost={ghost}
            motionOf={motionOf} motionSignal={`${showMotion}|${showImplied}`}
            gridLayout={gridLayout} onGridLayout={setGridLayout} />


          <div className="es-row pg-actions">
            <button type="button" className="es-btn" title={`Multiply every move in this progression by ${PROGRESSION_STEP}`}
              onClick={() => { setCuration((c) => rateProgression(c, labels, PROGRESSION_STEP)); noteRating(true); }}>
              More like this
            </button>
            <button type="button" className="es-btn" title={`Divide every move in this progression by ${PROGRESSION_STEP}`}
              onClick={() => { setCuration((c) => rateProgression(c, labels, 1 / PROGRESSION_STEP)); noteRating(false); }}>
              Less like this
            </button>
            <button type="button" className="es-btn es-small" disabled={!pendingChoices.length}
              title="Save your likes and cuts in the library, on this device only, for the model to learn from" onClick={keepChoices}>
              {pendingChoices.length ? `Save these choices (${pendingChoices.length})` : "Save these choices"}
            </button>
            <button type="button" className="es-btn es-small pg-end" onClick={() => setShowCuration((v) => !v)} aria-expanded={showCuration}>
              {showCuration ? "Hide your profile" : "Your profile"}
            </button>
          </div>
        </section>

        <details className="es-section" open>
          <summary>Notes, and what each does in its chord</summary>
          <div className="es-section-body">
            <ProgressionShape
              voicings={voicings}
              channelMode={channelMode}
              beat={beatNow} chords={chords} spans={chordSpans}
            />
          </div>
        </details>

        {/* Tap to play: eight chords that could come next, a tap sounds one and
            the pads refill. ProgGenie chooses chords; GloriArp, after it on
            the chord channel, plays them (docs/SMALL_LOCAL_MODEL.md, Playflows). */}
        <TapToPlay
          tapping={tapping} onTapping={setTapping}
          table={table[mode]} keyObj={tapKey} tonicPc={TONIC_PC[tonic] ?? 0}
          curation={curation} openers={tapOpeners} bpm={bpm} channelMode={channelMode}
          inPlugin={IN_PLUGIN} bridge={bridge} midiOut={midiOut} voicingsToClip={voicingsToClip}
          onUse={(text) => {
            const prog = parseLeadsheet(text, { tonic, mode });
            loadProgression(prog, { source: "tapped", title: docMeta.title });
            toast({ text: "Tapped chords are in the leadsheet" });
          }}
          onKeep={(item) => {
            setLibrary((list) => [item, ...list]);
            toast({ text: `Kept ${item.facets.choices} choices in your library, on this device` });
          }}
        />

        {/* MIDI input is now a status line — the building happens at the ghost
            chip in the document (Step 04). This reports routing and what's
            latched/listening, not a second place to add chords. */}
        {IN_PLUGIN && (
          <p className="es-statusline">
            <span>MIDI in:</span>
            {latched
              ? <span>held <strong>{latched.symbol}</strong>. Write it at the cursor in the leadsheet.</span>
              : midiChord.notes.length > 0
                ? <span>listening, {midiChord.symbol ?? "…"}</span>
                : <span>play a chord on a keyboard routed here: it's named, held, and ready to write into the leadsheet.</span>}
          </p>
        )}

        {showCuration && (
          <section className="es-card pg-profile" aria-labelledby="pg-profile">
            {/* Profile-as-shape (Step 05): your taste shown as its strongest few
                boosts and suppressions, not a weight ledger. The full table is
                one disclosure away. */}
            <header>
              <h2 id="pg-profile">Your profile</h2>
              <span className="pg-small">
                {profileShape.count === 0 ? "no moves tuned yet" : `${profileShape.count} tuned move${profileShape.count === 1 ? "" : "s"}`}
              </span>
            </header>
            {profileShape.count === 0 ? (
              <p className="pg-small">
                Ask for more or less of a move in the leadsheet, or of a whole take, to shape what comes next. Your strongest leanings show here.
              </p>
            ) : (
              <div className="es-row">
                {[["Favours", profileShape.boosts, (v) => `×${v.toFixed(1)}`], ["Eases off", profileShape.suppressions, (v) => `÷${(1 / v).toFixed(1)}`]].map(([words, list, show]) => list.length > 0 && (
                  <span key={words} className="es-row"><span className="pg-small">{words}</span>
                    {list.map(([key, v]) => <span key={key} className="es-badge es-num">{key} {show(v)}</span>)}
                  </span>
                ))}
              </div>
            )}

            <h3>Moves in this progression</h3>
            <ul className="pg-moves">
              {transitions.map(({ from, to, key }) => (
                <li key={key}>
                  <span className="es-num">{key}</span>
                  <MultiplierBadge value={multiplierFor(curation, from, to)} />
                  <Rate from={from} to={to}
                    onMore={() => { setCuration((c) => adjustTransition(c, from, to, TRANSITION_STEP)); noteTransition(from, to, true, "transitions"); }}
                    onLess={() => { setCuration((c) => adjustTransition(c, from, to, 1 / TRANSITION_STEP)); noteTransition(from, to, false, "transitions"); }} />
                </li>
              ))}
            </ul>

            {curatedEntries.length > 0 && (
              <>
                <button type="button" className="es-btn es-small" aria-expanded={showAllWeights} onClick={() => setShowAllWeights((v) => !v)}>
                  {showAllWeights ? "Hide all weights" : `All weights (${curatedEntries.length})`}
                </button>
                {showAllWeights && (() => {
                  const { origins, dests } = transitionDegrees(curatedEntries);
                  const filtered = filterWeights(curatedEntries, curFrom, curTo);
                  return (
                    <div>
                      {/* Weights are kept by degree, so the one list holds in every section's key. */}
                      <div className="es-row">
                        <Menu label="From" value={curFrom} onChange={setCurFrom} options={["any", ...origins]} />
                        <Menu label="To" value={curTo} onChange={setCurTo} options={["any", ...dests]} />
                        <span className="pg-small">
                          {filtered.length} of {curatedEntries.length} weight{curatedEntries.length === 1 ? "" : "s"}, the same in every key
                        </span>
                        {(curFrom !== "any" || curTo !== "any") &&
                          <button type="button" className="es-btn es-small" onClick={() => { setCurFrom("any"); setCurTo("any"); }}>Show them all</button>}
                      </div>
                      <ul className="pg-moves">
                        {filtered.map(([key, value]) => (
                          <li key={key}>
                            <span className="es-num">{key}</span>
                            <MultiplierBadge value={value} />
                            <button type="button" className="es-btn es-small" aria-label={`Reset ${key}`} title="Back to the corpus's own weight"
                              onClick={() => setCuration((c) => resetTransition(c, key))}>Reset</button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
              </>
            )}

            <div className="es-row pg-actions">
              <button type="button" className="es-btn es-small" title="Copy the profile, as JSON"
                onClick={() => navigator.clipboard?.writeText(exportCuration(curation, { savedAt: new Date().toISOString() })).then(() => frameSay("Profile copied."))}>
                Copy profile
              </button>
              <button type="button" className="es-btn es-small" title="Keep this profile as it is now, in the library"
                onClick={saveProfileToLibrary}>Save profile to library</button>
              <button type="button" className="es-btn es-small" title="Save the profile to a file, to take to another device" onClick={saveProfile}>Save to a file</button>
              <button type="button" className="es-btn es-small" title="Open a profile file" onClick={loadProfile}>Open a file</button>
              <button type="button" className={`es-btn es-small ${resetArmed ? "es-primary" : ""}`}
                title="Clear every weight you gave"
                onClick={() => {
                  if (resetArmed) { setCuration({ multipliers: {} }); setResetArmed(false); }
                  else { setResetArmed(true); setTimeout(() => setResetArmed(false), 3000); }
                }}>
                {resetArmed ? "Press again to reset" : "Reset all"}
              </button>
            </div>
            {profileError && <p className="pg-error">{profileError}</p>}
            {pendingProfile && (
              <div className="es-row pg-actions">
                <span>Opened {pendingProfile.count} weight{pendingProfile.count === 1 ? "" : "s"}.</span>
                <button type="button" className="es-btn es-small es-primary" title="Multiply the opened weights into yours"
                  onClick={() => { setCuration((c) => mergeCuration(c, pendingProfile)); setPendingProfile(null); }}>Merge with mine</button>
                <button type="button" className="es-btn es-small" title="Put the opened profile in place of yours"
                  onClick={() => { setCuration({ multipliers: pendingProfile.multipliers }); setPendingProfile(null); }}>Replace mine</button>
                <button type="button" className="es-btn es-small" onClick={() => setPendingProfile(null)}>Cancel</button>
              </div>
            )}
          </section>
        )}

        <CorpusStats
          table={table[mode]}
          mode={mode}
          statsLabel={statsLabel}
          setStatsLabel={setStatsLabel}
          curation={curation}
          setCuration={setCuration}
          onChoice={(from, to, liked) => noteTransition(from, to, liked, "corpus")}
        />

        <footer className="pg-small">
          A walk over {Object.keys(table[mode]).length} degree labels, from 2,611 jazz leadsheets. The statistics are counts of chord
          changes from the Impro-Visor imaginary-book corpus (github.com/Impro-Visor/Impro-Visor, GPL). Your profile multiplies those
          counts and stays in this {IN_PLUGIN ? "plugin" : "browser"}; save it to a file to share it.
          {IN_PLUGIN && runtime && <> {runtime.host}, {runtime.wrapper}, {runtime.memMB} MB.</>}
        </footer>
    </div>
  );
}
