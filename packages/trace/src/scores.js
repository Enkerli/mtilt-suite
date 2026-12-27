// SPDX-License-Identifier: CC0-1.0
/**
 * Lines from a score, for testing the ensemble tracker on real music.
 *
 * The benchmark's ensembles are progressions written for the test. A score
 * brings what real part-writing does: voices crossing, doubling at the octave,
 * unisons, suspensions, passing notes, a voice resting while the others sing.
 * This reads a standard MIDI file of a score (one rendered from a public-domain
 * or CC0 edition, see packages/fieldwork/sources/test-corpus.json) into
 * monophonic lines, lowest first, that `bench.fromScore` sings or plays with a
 * known pitch curve per voice.
 *
 * A track may hold one voice (a part per staff) or several (two voices on one
 * staff, as keyboard reductions of chorales have them); `lines()` splits the
 * second kind by register, keeping each voice on the note nearest its last.
 */

/**
 * Notes per track: [{ track, name, channel, notes: [{ t0, t1, midi, b0, b1 }] }] (seconds, tempo map followed; b0, b1 in quarter notes).
 * The array also carries the first time and key signatures, when the file has them:
 * .meter { num, den, quarters } (quarters: the bar's length in quarter notes) and .key { sharps, minor }.
 */
export function readScoreMidi(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const u32 = (i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  const u16 = (i) => (b[i] << 8) | b[i + 1];
  if (String.fromCharCode(...b.subarray(0, 4)) !== "MThd") throw new Error("not a MIDI file");
  const ntracks = u16(10), division = u16(12);
  if (division & 0x8000) throw new Error("SMPTE time isn't read");
  const tempos = []; // [tick, µs per quarter]
  const raw = [];
  let meter = null, key = null;
  let p = 8 + u32(4);
  for (let n = 0; n < ntracks && p < b.length; n++) {
    if (String.fromCharCode(...b.subarray(p, p + 4)) !== "MTrk") throw new Error("bad track");
    const end = p + 8 + u32(p + 4);
    let i = p + 8, tick = 0, status = 0, name = "";
    const vlq = () => { let v = 0, c; do { c = b[i++]; v = (v << 7) | (c & 0x7f); } while (c & 0x80); return v; };
    const evs = [];
    while (i < end) {
      tick += vlq();
      let st = b[i];
      if (st & 0x80) i++; else st = status;
      if (st === 0xff) {
        const type = b[i++], len = vlq();
        if (type === 0x51) tempos.push([tick, (b[i] << 16) | (b[i + 1] << 8) | b[i + 2]]);
        if (type === 0x58 && len >= 2 && (!meter || tick < meter.tick)) meter = { tick, num: b[i], den: 2 ** b[i + 1] };
        if (type === 0x59 && len >= 2 && (!key || tick < key.tick)) key = { tick, sharps: (b[i] << 24) >> 24, minor: b[i + 1] === 1 };
        if ((type === 0x03 || type === 0x04) && !name) name = new TextDecoder().decode(b.subarray(i, i + len));
        i += len; continue;
      }
      if (st === 0xf0 || st === 0xf7) { i += vlq(); continue; }
      status = st;
      const size = (st & 0xf0) === 0xc0 || (st & 0xf0) === 0xd0 ? 1 : 2;
      evs.push([tick, st, b[i], b[i + 1]]);
      i += size;
    }
    raw.push({ track: n, name, evs });
    p = end;
  }
  tempos.sort((x, y) => x[0] - y[0]);
  const seconds = (tick) => {
    let s = 0, at = 0, us = 500000;
    for (const [tk, t] of tempos) { if (tk >= tick) break; s += ((tk - at) * us) / division / 1e6; at = tk; us = t; }
    return s + ((tick - at) * us) / division / 1e6;
  };
  const out = [];
  for (const { track, name, evs } of raw) {
    const open = new Map(), notes = [];
    let channel = -1;
    for (const [tick, st, d1, d2] of evs) {
      const kind = st & 0xf0, ch = st & 15;
      if (kind === 0x90 && d2 > 0) {
        channel = ch;
        const k = `${ch}:${d1}`;
        if (!open.has(k)) open.set(k, []);
        open.get(k).push(tick);
      } else if (kind === 0x80 || (kind === 0x90 && d2 === 0)) {
        const q = open.get(`${ch}:${d1}`);
        if (q && q.length) { const t0 = q.shift(); notes.push({ t0: seconds(t0), t1: seconds(tick), midi: d1, b0: t0 / division, b1: tick / division }); }
      }
    }
    if (notes.length) out.push({ track, name: name.replace(/\0/g, "").trim(), channel, notes: notes.sort((x, y) => x.t0 - y.t0 || x.midi - y.midi) });
  }
  if (meter) out.meter = { num: meter.num, den: meter.den, quarters: (meter.num * 4) / meter.den };
  if (key) out.key = { sharps: key.sharps, minor: key.minor };
  return out;
}

/** The most notes sounding at once in a list of notes. */
export function maxPolyphony(notes) {
  const ev = [];
  for (const n of notes) { ev.push([n.t0, 1]); ev.push([n.t1, -1]); }
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let on = 0, most = 0;
  for (const [, d] of ev) { on += d; most = Math.max(most, on); }
  return most;
}

/**
 * Split one track's notes into `k` monophonic voices, lowest first. Notes that start together go to the
 * voices in register order; a note starting alone goes to a free voice whose last note is nearest.
 * A unison written for two voices sounds once in the file, so one voice rests there (as it would be heard).
 */
export function splitVoices(notes, k) {
  const voices = Array.from({ length: k }, () => ({ notes: [], last: null, busyUntil: -Infinity }));
  const groups = [];
  for (const n of notes) {
    const g = groups.at(-1);
    if (g && Math.abs(g[0].t0 - n.t0) < 1e-4) g.push(n); else groups.push([n]);
  }
  for (const g of groups) {
    g.sort((a, b) => a.midi - b.midi);
    const t = g[0].t0;
    const free = voices.map((v, i) => i).filter((i) => voices[i].busyUntil <= t + 1e-4);
    if (g.length >= free.length) {
      // as many notes as free voices (or more: extra notes are dropped from the lowest up): register order
      const take = g.slice(g.length - free.length);
      free.forEach((vi, j) => { if (take[j]) assign(voices[vi], take[j]); });
    } else {
      // fewer notes than free voices: each note to the free voice nearest its last pitch, in register order
      const ref = (i) => voices[i].last ?? 36 + (i * 48) / Math.max(1, k - 1);
      let best = null;
      const choose = (j, from, used, cost) => {
        if (j === g.length) { if (!best || cost < best.cost) best = { cost, used: [...used] }; return; }
        for (let a = from; a < free.length; a++) { used.push(free[a]); choose(j + 1, a + 1, used, cost + Math.abs(ref(free[a]) - g[j].midi)); used.pop(); }
      };
      choose(0, 0, [], 0);
      best.used.forEach((vi, j) => assign(voices[vi], g[j]));
    }
  }
  return voices.map((v) => v.notes);
  function assign(v, n) { v.notes.push(n); v.last = n.midi; v.busyUntil = n.t1; }
}

/**
 * The score's lines, lowest first: each track split into as many voices as it sounds at once, then all
 * voices ordered by their median pitch. Returns [{ name, notes }].
 */
export function lines(tracks) {
  const out = [];
  for (const tr of tracks) {
    const k = maxPolyphony(tr.notes);
    const vs = k <= 1 ? [tr.notes] : splitVoices(tr.notes, k);
    vs.forEach((notes, i) => { if (notes.length) out.push({ name: k <= 1 ? tr.name : `${tr.name} ${i + 1}`, notes }); });
  }
  const med = (ns) => { const m = ns.map((n) => n.midi).sort((a, b) => a - b); return m[m.length >> 1]; };
  return out.sort((a, b) => med(a.notes) - med(b.notes));
}

/** Only what sounds between `from` and `from + seconds`, moved to start at 0 (notes cut at the edges). */
export function excerpt(ls, from = 0, seconds = Infinity) {
  const to = from + seconds;
  return ls.map((l) => ({ ...l, notes: l.notes.filter((n) => n.t1 > from + 0.05 && n.t0 < to - 0.05).map((n) => ({ ...n, t0: Math.max(0, n.t0 - from), t1: Math.min(to, n.t1) - from })) }));
}

/**
 * The chords the score sounds, cut where any voice starts a note: [{ t0, t1, midis }] (lowest first),
 * leaving out stretches shorter than `minMs` and those with fewer than two voices.
 */
export function scoreChords(ls, { minMs = 150 } = {}) {
  const cuts = new Set();
  for (const l of ls) for (const n of l.notes) { cuts.add(+n.t0.toFixed(4)); cuts.add(+n.t1.toFixed(4)); }
  const ts = [...cuts].sort((a, b) => a - b), out = [];
  for (let i = 0; i + 1 < ts.length; i++) {
    const t0 = ts[i], t1 = ts[i + 1];
    if ((t1 - t0) * 1000 < minMs) continue;
    const mid = (t0 + t1) / 2;
    const midis = ls.map((l) => l.notes.find((n) => n.t0 <= mid && n.t1 > mid)?.midi).filter((m) => m != null).sort((a, b) => a - b);
    if (midis.length >= 2) out.push({ t0, t1, midis });
  }
  return out;
}
