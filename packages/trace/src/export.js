// SPDX-License-Identifier: CC0-1.0
/**
 * A traced line in the forms other tools read: CSV and JSON (the curve as it
 * is), a MIDI file that plays it back (a note per phrase, and pitch bend
 * carrying every cent of the movement), and an SVG drawing.
 */
import { hzToMidi } from "./dsp.js";
import { runs } from "./track.js";

/** "t,hz,midi,prob,db", one row per frame; hz and midi are empty where silent. */
export function toCsv(curve) {
  const lines = ["t,hz,midi,prob,db"];
  for (let k = 0; k < curve.hz.length; k++) {
    const f = curve.hz[k];
    lines.push(`${curve.t[k].toFixed(4)},${f > 0 ? f.toFixed(4) : ""},${f > 0 ? hzToMidi(f).toFixed(4) : ""},${curve.prob[k].toFixed(3)},${curve.db[k].toFixed(1)}`);
  }
  return lines.join("\n") + "\n";
}

/** The curve as JSON (format "trace-curve", version 1). */
export function toJson(curve, meta = {}) {
  const r = (xs, d) => Array.from(xs, (v) => Number(v.toFixed(d)));
  return JSON.stringify({
    format: "trace-curve", version: 1, ...meta,
    sampleRate: curve.sampleRate, hopSeconds: curve.hop / curve.sampleRate, fMin: curve.fMin, fMax: curve.fMax,
    about: "hz is the traced fundamental at time t (0 where nothing sounds); it is never rounded to a scale.",
    t: r(curve.t, 4), hz: r(curve.hz, 4), prob: r(curve.prob, 3), db: r(curve.db, 1),
  }) + "\n";
}

/** Read toJson's output back into a curve. */
export function fromJson(text) {
  const j = typeof text === "string" ? JSON.parse(text) : text;
  if (j.format !== "trace-curve") throw new Error("not a trace-curve file");
  const hop = Math.round(j.hopSeconds * j.sampleRate);
  return { sampleRate: j.sampleRate, hop, fMin: j.fMin, fMax: j.fMax, t: Float64Array.from(j.t), hz: Float32Array.from(j.hz), prob: Float32Array.from(j.prob), db: Float32Array.from(j.db) };
}

const vlq = (n) => { const out = [n & 0x7f]; while ((n >>= 7)) out.unshift((n & 0x7f) | 0x80); return out; };

/**
 * A standard MIDI file (type 0) that plays the line back: one note per voiced
 * stretch, re-struck only where the line moves further than the bend range,
 * and a pitch bend every frame. The bend range is set at the start (RPN 0),
 * so ±12 semitones give 0.3-cent steps. Velocity follows the level.
 * opts: { bendRange (semitones, default 12), channel (0-15) }
 */
export function toMidi(curve, { bendRange = 12, channel = 0 } = {}) {
  return smf(midiEvents(curve, { bendRange, channel }));
}

/**
 * Several voices (trackPoly's) in one MIDI file, a channel each from the lowest
 * voice up (channel 1, 2…, skipping 10), each with its own bend range and bends.
 */
export function toMidiVoices(curves, { bendRange = 12 } = {}) {
  const chans = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
  return smf(curves.flatMap((c, i) => midiEvents(c, { bendRange, channel: chans[i % chans.length] })));
}

/** "t,voice1_hz,voice2_hz,…" one row per frame, empty where a voice is silent. */
export function toCsvVoices(curves) {
  const lines = ["t," + curves.map((_, i) => `voice${i + 1}_hz,voice${i + 1}_midi`).join(",")];
  for (let k = 0; k < curves[0].hz.length; k++) {
    lines.push([curves[0].t[k].toFixed(4), ...curves.flatMap((c) => (c.hz[k] > 0 ? [c.hz[k].toFixed(4), hzToMidi(c.hz[k]).toFixed(4)] : ["", ""]))].join(","));
  }
  return lines.join("\n") + "\n";
}

const TICKS_PER_SECOND = 960; // 480 per quarter at 120 bpm

function midiEvents(curve, { bendRange = 12, channel = 0 } = {}) {
  const ev = []; // [tick, bytes]
  const ch = channel & 15;
  ev.push([0, [0xb0 | ch, 101, 0]], [0, [0xb0 | ch, 100, 0]], [0, [0xb0 | ch, 6, bendRange]], [0, [0xb0 | ch, 38, 0]], [0, [0xb0 | ch, 101, 127]], [0, [0xb0 | ch, 100, 127]]);
  let peak = -120;
  for (const d of curve.db) peak = Math.max(peak, d);
  const vel = (d) => Math.max(1, Math.min(127, Math.round(127 * 10 ** ((d - peak) / 40))));
  const tick = (t) => Math.round(t * TICKS_PER_SECOND);
  const clampBend = (b) => Math.max(0, Math.min(16383, b));
  for (const run of runs(curve)) {
    let note = -1, lastBend = -1;
    for (let k = run.start; k < run.end; k++) {
      const m = hzToMidi(curve.hz[k]);
      if (note < 0 || Math.abs(m - note) > bendRange - 0.5) {
        const nn = Math.max(0, Math.min(127, Math.round(m)));
        const bend = clampBend(Math.round(8192 + ((m - nn) / bendRange) * 8192));
        ev.push([tick(curve.t[k]), [0xe0 | ch, bend & 0x7f, bend >> 7]]);
        if (note >= 0) ev.push([tick(curve.t[k]), [0x80 | ch, note, 0]]);
        ev.push([tick(curve.t[k]), [0x90 | ch, nn, vel(curve.db[k])]]);
        note = nn; lastBend = bend;
        continue;
      }
      const bend = clampBend(Math.round(8192 + ((m - note) / bendRange) * 8192));
      if (bend !== lastBend) { ev.push([tick(curve.t[k]), [0xe0 | ch, bend & 0x7f, bend >> 7]]); lastBend = bend; }
    }
    const end = tick(curve.t[run.end - 1] + curve.hop / curve.sampleRate);
    ev.push([end, [0x80 | ch, note, 0]], [end, [0xe0 | ch, 0, 64]]);
  }
  return ev;
}

/** A type-0 standard MIDI file at 120 bpm from [tick, bytes] events (stable-sorted by tick). */
function smf(events) {
  const tpq = 480, tempo = 500000;
  const ev = events.map((e, i) => [e[0], e[1], i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  const track = [0, 0xff, 0x51, 3, tempo >> 16, (tempo >> 8) & 255, tempo & 255];
  let last = 0;
  for (const [t, bytes] of ev) { track.push(...vlq(t - last), ...bytes); last = t; }
  track.push(0, 0xff, 0x2f, 0);
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, tpq >> 8, tpq & 255];
  const len = track.length;
  return Uint8Array.from([...head, 0x4d, 0x54, 0x72, 0x6b, len >>> 24, (len >> 16) & 255, (len >> 8) & 255, len & 255, ...track]);
}

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

/**
 * An SVG drawing of the curve: time across, pitch up, a faint line at every
 * equal-tempered semitone for reference only (the curve is never snapped to
 * them), C's named. opts: { width, pxPerSemitone, from, to (seconds), title,
 * truth: (t) → Hz to draw a second, dashed curve }
 */
export function toSvg(curve, { width = 1200, pxPerSemitone = 14, from = 0, to = Infinity, title = "", truth = null } = {}) {
  const ks = [];
  for (let k = 0; k < curve.hz.length; k++) if (curve.t[k] >= from && curve.t[k] <= to) ks.push(k);
  const ms = ks.filter((k) => curve.hz[k] > 0).map((k) => hzToMidi(curve.hz[k]));
  if (!ms.length) return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="60"><text x="10" y="30">nothing traced</text></svg>`;
  ms.sort((a, b) => a - b);
  const lo = Math.floor(ms[0]) - 1, hi = Math.ceil(ms[ms.length - 1]) + 1;
  const t0 = curve.t[ks[0]], t1 = curve.t[ks[ks.length - 1]];
  const left = 44, top = title ? 28 : 8, h = (hi - lo) * pxPerSemitone, H = h + top + 22;
  const X = (t) => left + ((t - t0) / Math.max(1e-9, t1 - t0)) * (width - left - 10);
  const Y = (m) => top + (hi - m) * pxPerSemitone;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}" font-family="system-ui, sans-serif" font-size="11">`, `<rect width="100%" height="100%" fill="#fff"/>`];
  if (title) out.push(`<text x="${left}" y="18" font-size="13" fill="#222">${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`);
  for (let m = lo; m <= hi; m++) {
    const isC = ((m % 12) + 12) % 12 === 0;
    out.push(`<line x1="${left}" x2="${width - 10}" y1="${Y(m)}" y2="${Y(m)}" stroke="${isC ? "#bbb" : "#eee"}" stroke-width="1"/>`);
    if (isC || pxPerSemitone >= 12) out.push(`<text x="4" y="${Y(m) + 4}" fill="${isC ? "#555" : "#aaa"}">${NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}</text>`);
  }
  for (let s = Math.ceil(t0); s <= t1; s++) out.push(`<text x="${X(s) - 4}" y="${H - 6}" fill="#777">${s}s</text>`);
  if (truth) {
    let d = "";
    for (const k of ks) { const f = truth(curve.t[k]); d += f > 0 ? `${d && !d.endsWith(" ") ? "L" : "M"}${X(curve.t[k]).toFixed(1)},${Y(hzToMidi(f)).toFixed(1)}` : " "; }
    out.push(`<path d="${d.replace(/ +/g, " ").trim()}" fill="none" stroke="#e08a2c" stroke-width="3" stroke-opacity="0.45"/>`);
  }
  let d = "";
  for (const k of ks) { const f = curve.hz[k]; d += f > 0 ? `${d && !d.endsWith(" ") ? "L" : "M"}${X(curve.t[k]).toFixed(1)},${Y(hzToMidi(f)).toFixed(2)}` : " "; }
  out.push(`<path d="${d.replace(/ +/g, " ").trim()}" fill="none" stroke="#1d3d6e" stroke-width="1.4"/>`, "</svg>");
  return out.join("\n");
}
