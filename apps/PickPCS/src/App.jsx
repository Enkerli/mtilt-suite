import React, { useEffect, useMemo, useRef, useState } from "react";
import { pushScale, midiOutState, rememberOutput } from "./scale-push.js";
import { broadcastScale } from "./control.js";
import { reactParts } from "@enkerli/ui/react-parts";
import { createSlider } from "@enkerli/ui/slider";
import { createLibraryBrowser } from "@enkerli/ui/library-browser";
import { toast } from "@enkerli/ui/toast";
import { frameCluster, frameCurrent, frameSay } from "./frame.js";
// Theory logic now comes from the suite's shared core (@enkerli/theory).
// The previous self-contained implementation is preserved unchanged in
// ./App.local.jsx until the migration is finalized.
import {
  chromaticToFifthsIndex,
  degreeChords,
  fifthsIndexToChromatic,
  pcsToBitmask,
  scaleFamily,
} from "@enkerli/theory";

const Slider = reactParts(React)(createSlider);
const NOTE_NAMES_FIFTHS = ["C", "G", "D", "A", "E", "B", "F♯", "C♯", "A♭", "E♭", "B♭", "F"];
const BROWSER_RINGS = [8, 7, 6, 5, 4, 3];
const RING_NAMES = { triads: "triad", sus: "suspended chord", sevenths: "seventh chord" };

// ── The shared frame ────────────────────────────────────────────────────
// Saved scale sets — plain JSON in localStorage (the app has no other
// persistence; the @enkerli/library envelope can wrap these later).
const LIB_KEY = "pickpcs.library.v1";
function loadScaleLib() {
  try { const a = JSON.parse(globalThis.localStorage?.getItem(LIB_KEY) ?? "null"); return Array.isArray(a) ? a : []; }
  catch { return []; }
}
function saveScaleLib(list) {
  try { globalThis.localStorage?.setItem(LIB_KEY, JSON.stringify(list)); } catch { /* private mode */ }
}

/** The Library — saved scale sets — as the shared @enkerli/ui LibraryBrowser
 *  (Design pass · Q2), the same pattern ProgGenie/Serpe/MIDIcurator use. */
function ScaleLibraryPanel({ items, onOpen, onRename, onDelete }) {
  const hostRef = useRef(null);
  const browserRef = useRef(null);
  const cb = useRef({});
  cb.current = { onOpen, onRename, onDelete };
  useEffect(() => {
    browserRef.current = createLibraryBrowser(hostRef.current, {
      items,
      title: "Library",
      favorites: false,
      frontDoors: false,
      keys: { name: "name", date: "savedAt" },
      sorts: [{ value: "recent", label: "Recent" }, { value: "name", label: "Name A–Z" }],
      facets: [{ key: "k", label: "Notes", kind: "multi", badge: true, accessor: (it) => `${it.k}-note` }],
      rowActions: ["open", "rename", "delete"],
      emptyHint: "Save the set you have open to start your library.",
      onOpen: (it) => cb.current.onOpen(it),
      onRename: (it, name) => cb.current.onRename(it, name),
      onDelete: (it) => cb.current.onDelete(it),
    });
    return () => browserRef.current?.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { browserRef.current?.setItems(items); }, [items]);
  return (
    <section className="es-card pp-library" id="pp-library" tabIndex={-1} aria-label="Library">
      <div ref={hostRef} className="pp-shelf" />
    </section>
  );
}

function polar(cx, cy, r, angle) {
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

function arcPath(cx, cy, rInner, rOuter, start, end) {
  const p1 = polar(cx, cy, rOuter, start);
  const p2 = polar(cx, cy, rOuter, end);
  const p3 = polar(cx, cy, rInner, end);
  const p4 = polar(cx, cy, rInner, start);
  const large = end - start > Math.PI ? 1 : 0;
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

function midAngle(start, end) {
  return (start + end) / 2;
}

function rootColor(pc) {
  const fi = chromaticToFifthsIndex(pc);
  const hue = (fi * 30) % 360;
  return `hsl(${hue} 78% 58%)`;
}

function fadeColor(pc, alpha) {
  const fi = chromaticToFifthsIndex(pc);
  const hue = (fi * 30) % 360;
  return `hsla(${hue} 78% 58% / ${alpha})`;
}

function makeStaticRingData(label, count = 12) {
  return Array.from({ length: count }, (_, i) => ({
    degree: i,
    rootPc: fifthsIndexToChromatic(i),
    numeral: label,
    bitmask: null,
    pcs: [],
  }));
}

function getInnerRingConfig(k, triads, sus, sevenths) {
  if (k > 5) {
    return [
      { key: "triads", data: triads, color: "rgba(59,130,246,0.82)", shortLabel: "3" },
      { key: "sus", data: sus, color: "rgba(168,85,247,0.82)", shortLabel: "s" },
      { key: "sevenths", data: sevenths, color: "rgba(16,185,129,0.82)", shortLabel: "7" },
    ];
  }
  if (k === 5) {
    return [
      { key: "triads", data: triads, color: "rgba(59,130,246,0.82)", shortLabel: "3" },
      { key: "sus", data: sus, color: "rgba(168,85,247,0.82)", shortLabel: "s" },
    ];
  }
  return [
    { key: "4", data: makeStaticRingData("4"), color: "rgba(245,158,11,0.78)", shortLabel: "4" },
    { key: "3", data: makeStaticRingData("3"), color: "rgba(239,68,68,0.78)", shortLabel: "3" },
  ];
}

function noteName(pc) {
  return NOTE_NAMES_FIFTHS[chromaticToFifthsIndex(pc)];
}

// Keyboard access for the wheel's wedges. Each ring is one tab stop (roving
// tabindex): arrows move around the ring, Home/End jump to its ends, and
// Enter or Space does what a click does.
function wedgeKeys(e, activate) {
  const ring = e.currentTarget.closest("[data-ring]");
  const wedges = ring ? Array.from(ring.querySelectorAll("[data-wedge]")) : [];
  const i = wedges.indexOf(e.currentTarget);
  let next = -1;
  switch (e.key) {
    case "Enter":
    case " ":
      e.preventDefault();
      activate();
      return;
    case "ArrowRight":
    case "ArrowDown":
      next = (i + 1) % wedges.length;
      break;
    case "ArrowLeft":
    case "ArrowUp":
      next = (i - 1 + wedges.length) % wedges.length;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = wedges.length - 1;
      break;
    default:
      return;
  }
  e.preventDefault();
  wedges.forEach((w, j) => w.setAttribute("tabindex", j === next ? "0" : "-1"));
  wedges[next]?.focus();
}

function Dot({ x, y, active }) {
  return <circle cx={x} cy={y} r={active ? 7 : 0} fill="var(--es-fg)" opacity={active ? 0.9 : 0} />;
}

export default function App() {
  const [mode, setMode] = useState("browse");
  const wheelRef = useRef(null);
  const refocusWheel = useRef(false);
  const [selectedK, setSelectedK] = useState(7);
  const [selectedRootPc, setSelectedRootPc] = useState(0);
  const [selectedRingKey, setSelectedRingKey] = useState(null);
  const [selectedDegree, setSelectedDegree] = useState(null);
  const [pulse, setPulse] = useState(false);
  // Shared frame: MIDI chip state (lazy SysEx connect), the Library drawer.
  const [clusterMidi, setClusterMidi] = useState(null); // null until probed
  const [scaleLib, setScaleLib] = useState(loadScaleLib);
  const [libOpen, setLibOpen] = useState(false);
  useEffect(() => { saveScaleLib(scaleLib); }, [scaleLib]);
  const probeMidi = async () => {
    const s = await midiOutState();
    setClusterMidi(s.unavailable ? { unavailable: true, sysex: true }
      : { outputs: s.outputs, selectedOutId: s.selectedOutId, sysex: true,
          onSelectOut: (id) => { rememberOutput(id); } });
  };
  useEffect(() => {
    // Permission is a panel state, not a page-load prompt: probe on mount
    // only when SysEx MIDI is ALREADY granted; otherwise the chip reads
    // "MIDI · 0" and the first "Push scale" (which prompts, as before)
    // refreshes it.
    let on = true;
    (async () => {
      if (!("requestMIDIAccess" in navigator)) { if (on) setClusterMidi({ unavailable: true }); return; }
      try {
        const st = await navigator.permissions?.query?.({ name: "midi", sysex: true });
        if (st?.state !== "granted") { if (on) setClusterMidi({ outputs: [], sysex: true }); return; }
      } catch { /* permissions API absent — leave the chip unprobed */ }
      if (on) await probeMidi();
    })();
    return () => { on = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedScaleOrdered = useMemo(() => scaleFamily(selectedK, selectedRootPc), [selectedK, selectedRootPc]);
  const selectedScaleSet = useMemo(() => new Set(selectedScaleOrdered), [selectedScaleOrdered]);
  const triads = useMemo(() => degreeChords(selectedScaleOrdered, "triads"), [selectedScaleOrdered]);
  const sus = useMemo(() => degreeChords(selectedScaleOrdered, "sus"), [selectedScaleOrdered]);
  const sevenths = useMemo(() => (selectedK > 5 ? degreeChords(selectedScaleOrdered, "sevenths") : []), [selectedScaleOrdered, selectedK]);
  const innerRings = useMemo(() => getInnerRingConfig(selectedK, triads, sus, sevenths), [selectedK, triads, sus, sevenths]);

  const activeRing = innerRings.find((r) => r.key === selectedRingKey) || null;
  const activeItem = activeRing && selectedDegree !== null ? activeRing.data[selectedDegree] || null : null;
  const subsetPcs = activeItem?.pcs || [];
  const subsetSet = useMemo(() => new Set(subsetPcs), [subsetPcs]);

  const cx = 420;
  const cy = 420;
  const browseRings = BROWSER_RINGS.map((k, idx) => ({ k, outer: 338 - idx * 34, inner: 312 - idx * 34 }));
  const outerExtra = pulse ? 12 : 0;
  const outerSystem = { outer: 346 + outerExtra, inner: 304 + outerExtra };

  // A keyboard press that changes the wheel's mode replaces the wedge that
  // had focus; put focus back on the new view's first tab stop.
  useEffect(() => {
    if (!refocusWheel.current) return;
    refocusWheel.current = false;
    wheelRef.current?.querySelector('[data-wedge][tabindex="0"]')?.focus();
  });

  function wedge(ring, index, current, label, pressed, activate) {
    return {
      "data-wedge": index,
      role: "button",
      tabIndex: index === current ? 0 : -1,
      "aria-label": label,
      "aria-pressed": pressed,
      onClick: activate,
      onKeyDown: (e) => wedgeKeys(e, () => { refocusWheel.current = true; activate(); }),
    };
  }

  function enterSystem(k, rootPc) {
    setPulse(true);
    setSelectedK(k);
    setSelectedRootPc(rootPc);
    setSelectedRingKey(null);
    setSelectedDegree(null);
    setMode("system");
    window.setTimeout(() => setPulse(false), 240);
  }

  function handleOuterClick(pc) {
    if (pc === selectedRootPc) {
      setMode("browse");
      setSelectedRingKey(null);
      setSelectedDegree(null);
      return;
    }
    enterSystem(selectedK, pc);
  }

  function handleSmallSystemClick(ringKey, pc, index) {
    const targetK = ringKey === "4" ? 4 : 3;
    const isCurrent = selectedK === targetK && selectedRootPc === pc;
    if (isCurrent) {
      setMode("browse");
      setSelectedRingKey(null);
      setSelectedDegree(null);
      return;
    }
    setSelectedK(targetK);
    setSelectedRootPc(pc);
    setSelectedRingKey(ringKey);
    setSelectedDegree(index);
    setMode("system");
  }

  const outerSystemSlices = useMemo(() => {
    return Array.from({ length: 12 }, (_, fi) => {
      const pc = fifthsIndexToChromatic(fi);
      return {
        fi,
        pc,
        included: selectedScaleSet.has(pc),
        subset: subsetSet.has(pc),
      };
    });
  }, [selectedScaleSet, subsetSet]);

  const setName = `${noteName(selectedRootPc)} · ${selectedK}-note`;
  const setNotes = selectedScaleOrdered.map(noteName).join(" ");
  // The frame's head names the set that is open, and carries the MIDI and Library buttons.
  useEffect(() => { frameCurrent({ label: setName, detail: setNotes }); }, [setName, setNotes]);
  useEffect(() => {
    frameCluster({ midi: clusterMidi, library: { count: scaleLib.length, onToggle: () => setLibOpen((o) => !o) } });
  }, [clusterMidi, scaleLib.length]);
  useEffect(() => { if (libOpen) document.getElementById("pp-library")?.focus({ preventScroll: false }); }, [libOpen]);

  // Control plane: broadcast the current selection onto the shared bus, live,
  // so PitchFold / the workspace / another tab reflect it without MIDI (the
  // explicit MIDI push below is unchanged — same message, the other transport).
  useEffect(() => {
    broadcastScale({
      mask: pcsToBitmask(selectedScaleOrdered),
      root: selectedRootPc,
      name: setName,
    });
  }, [selectedScaleOrdered, selectedRootPc, setName]);

  async function handlePushScale() {
    // The suite scale message: mask is pcsToBitmask (leftmost = LSB — one
    // convention, everywhere), root is the selected root pc.
    const r = await pushScale({ mask: pcsToBitmask(selectedScaleOrdered), root: selectedRootPc, name: setName });
    frameSay(r.ok ? `Sent ${setName} to ${r.detail.replace("→ ", "")}` : `${setName} wasn't sent: ${r.detail}`);
    probeMidi(); // permission granted (or refused) just now — refresh the chip
  }

  // The Library's save/recall — a scale set is the selection (k, root).
  function saveScaleSet() {
    const entry = { id: `s${Date.now()}-${Math.floor(Math.random() * 1e6)}`, name: setName,
      k: selectedK, rootPc: selectedRootPc, savedAt: new Date().toISOString() };
    setScaleLib((l) => [entry, ...l]);
    frameSay(`Saved ${setName} in this browser's library`);
  }
  function recallScaleSet(entry) {
    enterSystem(entry.k, entry.rootPc);
    setLibOpen(false);
  }
  function renameScaleSet(entry, name) {
    setScaleLib((l) => l.map((e) => (e.id === entry.id ? { ...e, name } : e)));
  }
  /** Delete with the suite's one destructive idiom (Q4): optimistic + undo toast. */
  function deleteScaleSet(entry) {
    const idx = scaleLib.findIndex((e) => e.id === entry.id);
    setScaleLib((l) => l.filter((e) => e.id !== entry.id));
    toast({
      text: `Deleted “${entry.name}”`,
      undo: () => setScaleLib((l) => {
        if (l.some((e) => e.id === entry.id)) return l;
        const n = [...l]; n.splice(Math.min(idx < 0 ? 0 : idx, n.length), 0, entry); return n;
      }),
    });
  }

  return (
    <div className="pp-app">
      <section className="es-card pp-wheel" aria-label="The picker">
        <div>
          <svg ref={wheelRef} viewBox="0 0 840 840" role="group" aria-label="Pitch-class set wheel" >
            <circle cx={cx} cy={cy} r={376} fill="none" stroke="color-mix(in srgb, var(--es-fg) 25%, transparent)" strokeWidth="1.5" />

            {mode === "browse" && (
              <>
                {browseRings.map(({ k, outer, inner }) => (
                  <g key={`browse-${k}`} data-ring={`browse-${k}`} role="group" aria-label={`${k}-note sets`}>
                    {Array.from({ length: 12 }).map((_, fi) => {
                      const pc = fifthsIndexToChromatic(fi);
                      const start = -Math.PI / 2 + (fi * Math.PI * 2) / 12;
                      const end = -Math.PI / 2 + ((fi + 1) * Math.PI * 2) / 12;
                      return (
                        <path
                          key={`${k}-${fi}`}
                          d={arcPath(cx, cy, inner, outer, start + 0.008, end - 0.008)}
                          fill={fadeColor(pc, 0.34)}
                          stroke={k === 7 || k === 5 ? "color-mix(in srgb, var(--es-fg) 58%, transparent)" : "color-mix(in srgb, var(--es-fg) 24%, transparent)"}
                          strokeWidth={k === 7 || k === 5 ? 2.4 : 1.2}
                          style={{ cursor: "pointer", transition: "opacity 0.15s ease" }}
                          {...wedge(`browse-${k}`, fi, 0, `${k}-note set on ${noteName(pc)}`, false, () => enterSystem(k, pc))}
                        />
                      );
                    })}
                  </g>
                ))}
              </>
            )}

            {mode === "system" && selectedK >= 5 && (
              <>
                <g data-ring="outer" role="group" aria-label="Root">
                {outerSystemSlices.map(({ fi, pc, included, subset }) => {
                  const start = -Math.PI / 2 + (fi * Math.PI * 2) / 12;
                  const end = -Math.PI / 2 + ((fi + 1) * Math.PI * 2) / 12;
                  const dotPoint = polar(cx, cy, (outerSystem.inner + outerSystem.outer) / 2, midAngle(start, end));
                  return (
                    <g key={`outer-${fi}`}>
                      <path
                        d={arcPath(cx, cy, outerSystem.inner, outerSystem.outer, start + 0.008, end - 0.008)}
                        fill={fadeColor(pc, included ? 0.88 : 0.22)}
                        stroke={pc === selectedRootPc ? "color-mix(in srgb, var(--es-fg) 92%, transparent)" : "color-mix(in srgb, var(--es-fg) 28%, transparent)"}
                        strokeWidth={pc === selectedRootPc ? 3 : 1.1}
                        style={{ cursor: "pointer" }}
                        {...wedge("outer", fi, chromaticToFifthsIndex(selectedRootPc),
                          pc === selectedRootPc
                            ? `${noteName(pc)}, the root. Press to go back to browsing`
                            : `${noteName(pc)}${included ? ", in the scale" : ""}${subset ? ", in the chord" : ""}`,
                          pc === selectedRootPc,
                          () => handleOuterClick(pc))}
                      />
                      <Dot x={dotPoint.x} y={dotPoint.y} active={subset} />
                    </g>
                  );
                })}
                </g>

                {innerRings.map((ring, ringIndex) => {
                  const outer = 286 - ringIndex * 56;
                  const inner = outer - 38;
                  const count = ring.data.length;
                  return (
                    <g key={`ring-${ring.key}`} data-ring={ring.key} role="group" aria-label={RING_NAMES[ring.key] || ring.key}>
                      {ring.data.map((item, i) => {
                        const start = -Math.PI / 2 + (i * Math.PI * 2) / count;
                        const end = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / count;
                        const active = ring.key === selectedRingKey && i === selectedDegree;
                        return (
                          <path
                            key={`${ring.key}-${i}`}
                            d={arcPath(cx, cy, inner, outer, start + 0.012, end - 0.012)}
                            fill={active ? ring.color : ring.color.replace(/0\.82/g, "0.22")}
                            stroke={active ? rootColor(selectedRootPc) : "color-mix(in srgb, var(--es-fg) 45%, transparent)"}
                            strokeWidth={active ? 2.5 : 1}
                            style={{ cursor: "pointer" }}
                            {...wedge(ring.key, i, ring.key === selectedRingKey && selectedDegree !== null ? selectedDegree : 0,
                              `${item.numeral ?? ""} ${noteName(item.rootPc)} ${RING_NAMES[ring.key] || ""}`.replace(/\s+/g, " ").trim(),
                              active,
                              () => {
                                setSelectedRingKey(ring.key);
                                setSelectedDegree(i);
                              })}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </>
            )}

            {mode === "system" && selectedK < 5 && (
              <>
                {innerRings.map((ring, ringIndex) => {
                  const outer = ringIndex === 0 ? 250 : 190;
                  const inner = outer - 52;
                  return (
                    <g key={`small-${ring.key}`} data-ring={`small-${ring.key}`} role="group" aria-label={`${ring.key}-note sets`}>
                      {ring.data.map((item, i) => {
                        const start = -Math.PI / 2 + (i * Math.PI * 2) / 12;
                        const end = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / 12;
                        const pc = item.rootPc;
                        const targetK = ring.key === "4" ? 4 : 3;
                        const active = selectedK === targetK && pc === selectedRootPc;
                        return (
                          <path
                            key={`${ring.key}-${i}`}
                            d={arcPath(cx, cy, inner, outer, start + 0.012, end - 0.012)}
                            fill={fadeColor(pc, 0.34)}
                            stroke={active ? "color-mix(in srgb, var(--es-fg) 92%, transparent)" : "color-mix(in srgb, var(--es-fg) 28%, transparent)"}
                            strokeWidth={active ? 3 : 1.1}
                            style={{ cursor: "pointer" }}
                            {...wedge(`small-${ring.key}`, i, selectedK === targetK ? chromaticToFifthsIndex(selectedRootPc) : 0,
                              active ? `${ring.key}-note set on ${noteName(pc)}, chosen. Press to go back to browsing` : `${ring.key}-note set on ${noteName(pc)}`,
                              active,
                              () => handleSmallSystemClick(ring.key, pc, i))}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </>
            )}

            {NOTE_NAMES_FIFTHS.map((label, fi) => {
              const start = -Math.PI / 2 + (fi * Math.PI * 2) / 12;
              const end = -Math.PI / 2 + ((fi + 1) * Math.PI * 2) / 12;
              const p = polar(cx, cy, 392, midAngle(start, end));
              const selected = fi === chromaticToFifthsIndex(selectedRootPc) && mode === "system";
              return (
                <text
                  key={`label-${label}`}
                  x={p.x}
                  y={p.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="16"
                  fontWeight={selected ? 700 : 500}
                  fill="var(--es-fg)"
                >
                  {label}
                </text>
              );
            })}

            {mode === "browse" && browseRings.map(({ k, outer, inner }) => {
              const p = polar(cx, cy, (outer + inner) / 2, Math.PI * 0.08);
              return (
                <text key={`k-${k}`} x={p.x} y={p.y} fontSize="12" fill="var(--es-fg-2)" textAnchor="start" dominantBaseline="middle">
                  {k}
                </text>
              );
            })}

            {mode === "system" && selectedK >= 5 && innerRings.map((ring, ringIndex) => {
              const outer = 286 - ringIndex * 56;
              const inner = outer - 38;
              const p = polar(cx, cy, (outer + inner) / 2, Math.PI * 0.08);
              return (
                <text key={`inner-label-${ring.key}`} x={p.x} y={p.y} fontSize="12" fill="var(--es-fg-2)" textAnchor="start" dominantBaseline="middle">
                  {ring.shortLabel}
                </text>
              );
            })}

            {mode === "system" && selectedK < 5 && innerRings.map((ring, ringIndex) => {
              const outer = ringIndex === 0 ? 250 : 190;
              const inner = outer - 52;
              const p = polar(cx, cy, (outer + inner) / 2, Math.PI * 0.08);
              return (
                <text key={`small-label-${ring.key}`} x={p.x} y={p.y} fontSize="12" fill="var(--es-fg-2)" textAnchor="start" dominantBaseline="middle">
                  {ring.shortLabel}
                </text>
              );
            })}

            <circle cx={cx} cy={cy} r={86} fill="var(--es-bg-raised)" stroke="color-mix(in srgb, var(--es-fg) 42%, transparent)" strokeWidth="1.5" />

            {mode === "browse" ? (
              <>
                <text x={cx} y={cy - 8} textAnchor="middle" fontSize="28" fontWeight="700" fill="var(--es-fg)">12</text>
                <text className="pp-small" x={cx} y={cy + 18} textAnchor="middle" fontSize="13" fill="var(--es-fg-muted)">8 7 6 5 4 3</text>
              </>
            ) : (
              <>
                <text className="pp-small" x={cx} y={cy - 26} textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--es-fg)">
                  {selectedK}
                </text>
                <text x={cx} y={cy} textAnchor="middle" fontSize="26" fontWeight="700" fill="var(--es-fg)">
                  {pcsToBitmask(selectedScaleOrdered)}
                </text>
                <text className="pp-small" x={cx} y={cy + 24} textAnchor="middle" fontSize="14" fill="var(--es-fg-2)">
                  {activeItem?.numeral ?? "–"}
                </text>
                <text className="pp-small" x={cx} y={cy + 44} textAnchor="middle" fontSize="12" fill="var(--es-fg-muted)">
                  {activeItem?.bitmask ?? ""}
                </text>
              </>
            )}
          </svg>
        </div>
      </section>

      <div className="pp-side">
        <section className="es-card pp-set" aria-labelledby="pp-name">
          <h2 id="pp-name" className="es-num">{setName}</h2>
          <dl>
            <dt>Notes</dt><dd className="es-num">{setNotes}</dd>
            <dt>Set number</dt><dd className="es-num">{pcsToBitmask(selectedScaleOrdered)}</dd>
            {activeItem?.bitmask != null && (<>
              <dt>Chosen in it</dt>
              <dd className="es-num">{`${activeItem.numeral ?? ""} ${noteName(activeItem.rootPc)} ${RING_NAMES[activeRing.key] ?? ""}`.trim()}: {subsetPcs.map(noteName).join(" ")} · {activeItem.bitmask}</dd>
            </>)}
          </dl>
          <div className="pp-pick">
            <Slider label="Notes in the set" min={3} max={8} step={1} value={selectedK} format={(v) => String(Math.round(v))} onChange={(k) => { if (k !== selectedK) enterSystem(k, selectedRootPc); }} />
            <label className="es-field">
              Root
              <select className="es-control es-num" value={selectedRootPc} onChange={(e) => enterSystem(selectedK, Number(e.target.value))}>
                {NOTE_NAMES_FIFTHS.map((label, fi) => <option key={label} value={fifthsIndexToChromatic(fi)}>{label}</option>)}
              </select>
            </label>
          </div>
          <div className="es-row">
            {mode === "system" && <button type="button" className="es-btn" onClick={() => { setMode("browse"); setSelectedRingKey(null); setSelectedDegree(null); }}>Back to every set</button>}
            <button type="button" className="es-btn" onClick={saveScaleSet}>Save this set</button>
            <button type="button" className="es-btn" onClick={handlePushScale} aria-describedby="pp-send">Send over MIDI</button>
          </div>
          <p className="es-note" id="pp-send">
            {mode === "browse"
              ? "Each ring holds the sets of one size, 8 notes outside to 3 inside, around the circle of fifths. Press a wedge to open its set. "
              : "Press a wedge on an inner ring to see that chord's notes, or the root's own wedge to go back. "}
            What you choose here reaches PitchFold and the Workspace open in this browser. Send over MIDI reaches plugins too, on a MIDI port both can see.
          </p>
        </section>
        {libOpen && (
          <ScaleLibraryPanel items={scaleLib}
            onOpen={recallScaleSet} onRename={renameScaleSet} onDelete={deleteScaleSet} />
        )}
      </div>
    </div>
  );
}
