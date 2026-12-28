import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPitchGrid } from "@enkerli/ui/pitch-grid";
import { createSegmented } from "@enkerli/ui/segmented";
import { reactParts } from "@enkerli/ui/react-parts";
import { broadcastChord } from "./control.js";
import { frameCurrent, frameSay } from "./frame.js";
import { nextIndex } from "@enkerli/ui/keyboard";
import { chordCircleSVG } from "./chordCircle.js";
import { forteName } from "./forte.js";
import {
  dictionarySize,
  getAllQualities,
  spellChordTones,
  spelledToPc,
  parseSpelled,
} from "@enkerli/theory";

// Spelled roots — C♯ and D♭ are different choices on purpose (see
// mtilt-suite CONVENTIONS.md): once the root is named, every chord tone
// follows structurally. G♯'s major third is B♯; A♭'s is C.
const ROOTS = [
  "C", "C♯", "D♭", "D", "D♯", "E♭", "E", "F",
  "F♯", "G♭", "G", "G♯", "A♭", "A", "A♯", "B♭", "B",
];
const ROOT_PC = Object.fromEntries(ROOTS.map((r) => [r, spelledToPc(parseSpelled(r))]));

const Segmented = reactParts(React)(createSegmented);
/** Two or three choices in view. `options`: [value, words] pairs. */
const Strip = ({ label, options, value, onChange }) => (
  <Segmented label={label} showLabel value={value} onChange={onChange} options={options.map(([v, words]) => ({ value: v, label: words }))} />
);

function exportJson(qualities) {
  const blob = new Blob([JSON.stringify(qualities, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "chord_dictionary.json";
  a.click();
  URL.revokeObjectURL(url);
  frameSay(`Exported ${qualities.length} chord qualities as chord_dictionary.json, in your downloads`);
}

function setsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

/** Other (root, quality) pairs that sound the exact same pitch-class set as the
 *  selected chord (MIDIsplainer's findSpecificInversions). interval 0 = an
 *  enharmonic re-spelling (e.g. C♯ vs D♭); interval ≠ 0 = a named inversion. */
function findEquivalents(root, quality, qualities) {
  const rootPc = ROOT_PC[root];
  const target = new Set(quality.pcs.map((pc) => (pc + rootPc) % 12));
  const alt = [], inv = [];
  for (const oroot of ROOTS) {
    const opc = ROOT_PC[oroot];
    for (const q of qualities) {
      if (oroot === root && q.key === quality.key) continue;
      const set = new Set(q.pcs.map((pc) => (pc + opc) % 12));
      if (!setsEqual(target, set)) continue;
      const interval = (opc - rootPc + 12) % 12;
      const entry = { interval, root: oroot, quality: q, notes: spellChordTones(oroot, q.intervals, q.pcs) ?? [] };
      (interval === 0 ? alt : inv).push(entry);
    }
  }
  inv.sort((a, b) => a.interval - b.interval);
  return { alt, inv };
}

/** The selected chord, drawn one of three ways (MIDIsplainer display options):
 *  circle = chromatic rim + interval spiral (app-local SVG); square / hex =
 *  the shared @enkerli/ui pitch-grid, mounted as a React island. */
function ChordView({ mode, root, rootPc, intervals, notes, pcs, names, posOffset, showOnlyChordTones }) {
  const hostRef = useRef(null);
  useEffect(() => {
    if (mode === "circle") return; // circle is plain markup, below
    const el = hostRef.current;
    const roles = new Map([...pcs].map((pc) => [pc, "chord"]));
    const handle = createPitchGrid(el, {
      layout: mode, rows: 5, cols: 5, baseMidi: 48 + rootPc + posOffset,
      rowStep: mode === "hex" ? 4 : 5, colStep: 1, // hex = Exquis; square = fourths
      roles, labels: "note", names, cellSize: 34,
    });
    return () => handle.destroy();
  }, [mode, rootPc, pcs, names, posOffset]);

  if (mode === "circle") {
    return (
      <div
        className="cd-circle"
        dangerouslySetInnerHTML={{ __html: chordCircleSVG({ root, intervals, notes, showOnlyChordTones }) }}
      />
    );
  }
  return <div ref={hostRef} />;
}

/** MIDIsplainer-style chord-symbol resolution: "Bb7", "F#m7", or a bare
 *  alias/suffix ("min7", "-7", "maj7") → { root, qualityKey, hadRoot }. Root
 *  accidentals normalize b/#→♭/♯; quality suffixes match raw (dictionary keys
 *  and aliases are ASCII), with a case- and accidental-insensitive fallback. */
function resolveChordSymbol(input, qualities) {
  const s = input.trim();
  if (!s) return null;
  // Exact (case-sensitive) first — "m7" is minor, "M7" is major, never conflate.
  // Then an accidentals-only fallback so "m7b5" matches "m7♭5"; case is kept.
  const acc = (x) => x.replace(/♭/g, "b").replace(/♯/g, "#");
  const matchQ = (want) => {
    const exact = qualities.find((c) =>
      c.key === want || c.displayName === want || c.aliases.includes(want));
    if (exact) return exact;
    const w = acc(want);
    return qualities.find((c) =>
      acc(c.key) === w || acc(c.displayName) === w || c.aliases.some((a) => acc(a) === w));
  };
  // 1) Whole input as a quality/alias first, so suffixes that begin with a note
  //    letter ("dim7", "aug", "min7") aren't mis-read as a root.
  const whole = matchQ(s);
  if (whole) return { root: null, qualityKey: whole.key, hadRoot: false };
  // 2) Otherwise parse <root><suffix>: "Bb7", "F#m7". Require a non-empty
  //    suffix so a lone note letter (mid-typing "dim7") can't hijack the root.
  const m = s.match(/^([A-Ga-g])([b#♭♯]?)(.+)$/);
  if (!m) return null;
  const root = m[1].toUpperCase() + m[2].replace("b", "♭").replace("#", "♯");
  if (!ROOTS.includes(root)) return null;
  const q = matchQ(m[3].trim());
  return q ? { root, qualityKey: q.key, hadRoot: true } : null;
}

export default function App() {
  const [root, setRoot] = useState("C");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("circle"); // circle | square | hex
  const [secondPosition, setSecondPosition] = useState(false);
  const [showAllNotes, setShowAllNotes] = useState(false);

  const qualities = useMemo(() => getAllQualities(), []);
  const rootPc = ROOT_PC[root];

  const defaultKey = useMemo(
    () => (qualities.find((q) => q.fullName === "major triad") ?? qualities[0])?.key,
    [qualities],
  );
  const [selectedKey, setSelectedKey] = useState(null);
  const activeKey = selectedKey ?? defaultKey;

  // Control plane: broadcast the displayed chord as a `chord` message, so a
  // theory-explorer session can follow it across tools (use case U3).
  useEffect(() => {
    const q = qualities.find((c) => c.key === activeKey);
    if (!q) return;
    broadcastChord({
      pcs: q.pcs.map((pc) => (rootPc + pc) % 12),
      root: rootPc,
      symbol: `${root}${q.displayName ?? ""}`,
    });
  }, [root, rootPc, activeKey, qualities]);

  // Live chord-symbol / alias resolution: typing an alias selects the right row
  // (and its root, if the input named one). Substring filtering still applies.
  function onQuery(value) {
    setQuery(value);
    const hit = resolveChordSymbol(value, qualities);
    if (hit) {
      setSelectedKey(hit.qualityKey);
      if (hit.hadRoot) setRoot(hit.root);
    }
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return qualities
      .filter((c) =>
        !q ||
        c.key.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.displayName.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q)),
      )
      .map((c) => ({
        quality: c,
        tones: spellChordTones(root, c.intervals, c.pcs) ?? [],
      }));
  }, [qualities, root, query]);

  const selected = useMemo(
    () => qualities.find((c) => c.key === activeKey) ?? qualities[0],
    [qualities, activeKey],
  );
  // Sounding pitch classes + spelled names for the selected chord at this root.
  const selTones = useMemo(
    () => (selected ? spellChordTones(root, selected.intervals, selected.pcs) ?? [] : []),
    [selected, root],
  );
  const selPcs = useMemo(
    () => new Set((selected?.pcs ?? []).map((pc) => (pc + rootPc) % 12)),
    [selected, rootPc],
  );
  const selNames = useMemo(() => {
    const m = new Map();
    (selected?.pcs ?? []).forEach((pc, i) => m.set((pc + rootPc) % 12, selTones[i] ?? ""));
    return m;
  }, [selected, rootPc, selTones]);
  const equivalents = useMemo(
    () => (selected ? findEquivalents(root, selected, qualities) : { alt: [], inv: [] }),
    [selected, root, qualities],
  );
  const forte = (selected && forteName(selected.pcs)) || "—";

  // The frame's head names the chord that is open.
  useEffect(() => { if (selected) frameCurrent({ label: `${root}${selected.displayName}`, detail: selected.fullName }); }, [root, selected]);

  // Bring the selected row into view in its list (e.g. when an alias search jumps to it). Only the list scrolls: the
  // page stays where it is, so the search box and the chord never slide away under a hand that types.
  const activeRowRef = useRef(null);
  const listRef = useRef(null);
  useEffect(() => {
    const row = activeRowRef.current, list = listRef.current;
    if (!row || !list) return;
    const head = list.querySelector("thead")?.offsetHeight ?? 0;
    if (row.offsetTop - head < list.scrollTop) list.scrollTop = row.offsetTop - head;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }, [activeKey, rows]);

  // Keyboard: the table is ONE tab stop, on the selected row's symbol
  // button. Up/Down (and Home/End, Page Up/Down) move the selection and
  // focus with it, so the chord panel above follows as you go; Enter and
  // Space pick the row, as a click does. If a filter hides the selected
  // row, the first visible row holds the stop.
  const stopKey = rows.some((r) => r.quality.key === activeKey) ? activeKey : rows[0]?.quality.key;
  const stopBtnRef = useRef(null);
  const focusAfterMove = useRef(false);
  useEffect(() => {
    if (!focusAfterMove.current) return;
    focusAfterMove.current = false;
    stopBtnRef.current?.focus({ preventScroll: true });
  }, [activeKey]);
  const onRowKey = (e, i) => {
    let j;
    if (e.key === "PageDown") j = Math.min(rows.length - 1, i + 10);
    else if (e.key === "PageUp") j = Math.max(0, i - 10);
    else j = nextIndex(e.key, i, rows.length, { wrap: false, axis: "vertical" });
    if (j === null || j === i) { if (j === i) e.preventDefault(); return; }
    e.preventDefault();
    focusAfterMove.current = true;
    setSelectedKey(rows[j].quality.key);
  };

  const jumpTo = (e) => { setRoot(e.root); setSelectedKey(e.quality.key); };
  const eqLink = (e, withInterval) => (
    <button
      key={`${e.root}-${e.quality.key}`}
      onClick={() => jumpTo(e)}
      className="es-btn es-small es-num"
      aria-label={`${e.root}${e.quality.displayName}: ${e.notes.join(" ")}${withInterval ? `, its root ${e.interval} semitones up` : ""}`}
      title={e.notes.join(" ")}
    >
      {e.root}{e.quality.displayName}{withInterval ? <small>+{e.interval}</small> : null}
    </button>
  );

  const facts = selected && [
    ["Notes", selTones.join(" ")],
    ["Intervals", selected.intervals.join(" ")],
    ["Pitch classes", [...selPcs].sort((a, b) => a - b).join(", ")],
    ["Forte", forte],
    ["Binary", selected.binary],
    ["Decimal", selected.decimal],
    ["Hex", `0x${selected.decimal.toString(16).toUpperCase()}`],
    ...(selected.aliases.length ? [["Aliases", selected.aliases.join(", ")]] : []),
  ];

  return (
    <div className="cd-app">
      <section className="es-card" aria-label="Find a chord">
        <div className="es-row cd-find">
          <label className="es-field">
            Root
            <select value={root} onChange={(e) => setRoot(e.target.value)} className="es-control es-num">
              {ROOTS.map((r) => (<option key={r} value={r}>{r}</option>))}
            </select>
          </label>
          <label className="es-field cd-search">
            Chord or alias
            <input
              type="search" className="es-control" value={query} onChange={(e) => onQuery(e.target.value)}
              placeholder="B♭7, F♯m7, min7…" aria-describedby="cd-count"
            />
          </label>
          <button type="button" onClick={() => exportJson(qualities)} className="es-btn">Export as JSON</button>
        </div>
        <p className="es-note" id="cd-count">
          <span className="es-num">{rows.length}</span> of <span className="es-num">{dictionarySize()}</span> chord qualities. Type a chord to go to it, or pick a row below; the up and down arrows move through the rows.
        </p>
      </section>

      {selected && (
        <section className="es-card cd-chord" aria-labelledby="cd-name">
          <div className="cd-facts">
            <h2 id="cd-name" className="es-num">{root}{selected.displayName}</h2>
            <p className="cd-full">{selected.fullName}</p>
            <dl>
              {facts.map(([k, v]) => (<React.Fragment key={k}><dt>{k}</dt><dd className="es-num">{v}</dd></React.Fragment>))}
              {equivalents.alt.length > 0 && (<><dt>Other spellings</dt><dd className="cd-links">{equivalents.alt.map((e) => eqLink(e, false))}</dd></>)}
              {equivalents.inv.length > 0 && (<><dt>Same notes as</dt><dd className="cd-links">{equivalents.inv.map((e) => eqLink(e, true))}</dd></>)}
            </dl>
          </div>
          <div className="cd-view">
            <div className="es-row">
              <Strip label="Drawn as" value={mode} onChange={setMode} options={[["circle", "Circle"], ["square", "Squares"], ["hex", "Hexagons"]]} />
              {mode === "circle"
                ? <Strip label="Notes" value={showAllNotes ? "all" : "chord"} onChange={(v) => setShowAllNotes(v === "all")} options={[["chord", "Chord tones"], ["all", "All twelve"]]} />
                : <Strip label="Position" value={secondPosition ? "2" : "1"} onChange={(v) => setSecondPosition(v === "2")} options={[["1", "First"], ["2", "Second"]]} />}
            </div>
            <ChordView
              mode={mode} root={root} rootPc={rootPc}
              intervals={selected.intervals} notes={selTones} pcs={selPcs} names={selNames}
              posOffset={secondPosition ? 2 : 0} showOnlyChordTones={!showAllNotes}
            />
          </div>
        </section>
      )}

      <section className="es-card cd-list" aria-label="Every chord quality" ref={listRef}>
        {rows.length === 0 && <p className="es-empty">No chord goes by “{query}”. Try a symbol (m7), a name (minor), or part of either.</p>}
        <table hidden={rows.length === 0}>
          <thead>
            <tr>
              <th scope="col">Symbol</th>
              <th scope="col">Full name</th>
              <th scope="col">Notes from {root}</th>
              <th scope="col" className="cd-wide">Intervals</th>
              <th scope="col" className="cd-wide">Pitch classes from the root</th>
              <th scope="col" className="cd-wide">Decimal</th>
              <th scope="col" className="cd-wide">Aliases</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ quality: c, tones }, i) => {
              const active = c.key === activeKey;
              const isStop = c.key === stopKey;
              return (
                <tr key={c.key} ref={active ? activeRowRef : undefined} className={active ? "cd-on" : undefined} onClick={() => setSelectedKey(c.key)}>
                  <td>
                    <button
                      type="button" className="cd-pick es-num"
                      ref={isStop ? stopBtnRef : undefined}
                      tabIndex={isStop ? 0 : -1}
                      aria-pressed={active}
                      aria-label={`${root}${c.displayName}, ${c.fullName}`}
                      onClick={(e) => { e.stopPropagation(); setSelectedKey(c.key); }}
                      onKeyDown={(e) => onRowKey(e, i)}
                    >
                      {root}{c.displayName}
                    </button>
                  </td>
                  <td>{c.fullName}</td>
                  <td className="es-num">{tones.join(" ")}</td>
                  <td className="es-num cd-wide">{c.intervals.join(" ")}</td>
                  <td className="es-num cd-wide">{c.pcs.join(",")}</td>
                  <td className="es-num cd-wide">{c.decimal}</td>
                  <td className="cd-wide cd-quiet">{c.aliases.join(", ")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <p className="es-note">All of it comes from the suite's own chord dictionary, <code className="es-num">@enkerli/theory</code>. Public domain (CC0).</p>
    </div>
  );
}
