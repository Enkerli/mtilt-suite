// SPDX-License-Identifier: CC0-1.0
// Learn once, play locally: the MIDI it reads and writes. Standard MIDI files only, nothing else needed.
// Ported from the CC0 kit "MTILT · Learn once, play locally" (lab.py).

export const Q = 480;
/** The WindCore probe's notes and breath levels, in the order they are played. */
export const NOTES = [48, 55, 62];
export const LEVELS = [30, 50, 70, 90, 110];
export const SLOTS = NOTES.flatMap((n) => LEVELS.map((b) => [n, b]));

function vlq(n) {
  const data = [n & 127];
  while (n > 127) { n >>= 7; data.unshift(128 + (n & 127)); }
  return data;
}

/** A type 0 file (one track): events are [tick, ...bytes], tempo and 4/4 come first. */
export function writeMidi(events, end, bpm) {
  const us = Math.round(60000000 / bpm);
  const data = [0, 0xff, 0x51, 0x03, (us >> 16) & 255, (us >> 8) & 255, us & 255, 0, 0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08];
  let last = 0;
  const sorted = [...events].sort((a, b) => {
    for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1);
    return 0;
  });
  for (const [tick, ...msg] of sorted) { data.push(...vlq(tick - last), ...msg); last = tick; }
  if (end < last) throw new Error("The end comes before the last event.");
  data.push(...vlq(end - last), 0xff, 0x2f, 0);
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (Q >> 8) & 255, Q & 255];
  const len = data.length;
  return new Uint8Array([...head, 0x4d, 0x54, 0x72, 0x6b, (len >>> 24) & 255, (len >> 16) & 255, (len >> 8) & 255, len & 255, ...data]);
}

/** The controlled MIDI input for recording one sound: notes 48, 55, 62, each at CC2 30, 50, 70, 90, 110, one a second at 60 BPM. */
export function probe() {
  const events = [];
  SLOTS.forEach(([n, b], i) => {
    const t = i * Q;
    events.push([t + 30, 176, 2, b], [t + 60, 144, n, 94], [t + 420, 128, n, 0], [t + 432, 176, 2, 0]);
  });
  return writeMidi(events, SLOTS.length * Q, 60);
}

/** The kit's original 16-bar drum fixture: deliberately offset, no human playing captured. */
export function drumTake() {
  const events = [];
  const order = "ABACABADABACAEAD";
  const KITS = {
    A: [[0, 6, 10], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]],
    B: [[0, 7, 10], [3, 4, 12, 15], [0, 2, 4, 6, 8, 10, 11, 12, 14]],
    C: [[0, 6, 9, 14], [4, 11, 12], [0, 2, 4, 6, 8, 10, 12]],
    D: [[0, 6], [4, 10, 12, 13, 14], [0, 2, 4, 6, 8]],
    E: [[0, 10], [4, 12], [0, 4, 8, 12]],
  };
  [...order].forEach((key, i) => {
    const [kicks, snares, hats] = KITS[key];
    for (const [p, steps] of [[36, kicks], [38, snares], [42, hats]]) {
      for (const s of steps) {
        const vel = p === 36 ? (s ? 84 : 105) : p === 38 ? ([4, 12].includes(s) ? 102 : key === "D" ? 78 : 39) : [78, 48, 58, 43, 82, 49, 63, 39][Math.floor(s / 2)];
        const drift = [0, 4, -2, 1][i % 4];
        const dt = { 36: 1, 38: 14, 42: -6 }[p] + drift + (s % 4 === 2 ? 23 : 0);
        const t = i * 4 * Q + s * 120 + (s === 0 ? Math.max(0, dt) : dt);
        events.push([t, 153, p, vel + drift], [t + 45, 137, p, 0]);
      }
    }
  });
  return writeMidi(events, order.length * 4 * Q, 104);
}

/** Python's round: halves go to the even neighbour. */
export const pyRound = (x) => {
  const f = Math.floor(x), d = x - f;
  if (Math.abs(d - 0.5) < 1e-12) return f % 2 === 0 ? f : f + 1;
  return Math.round(x);
};

/**
 * The hits of one channel (1-16) of a 4/4 type 0 or 1 file, bar by bar, each hit
 * [sixteenth, MIDI note, velocity, offset in 480 PPQ ticks] from its nearest sixteenth.
 */
export function bars(bytes, channel) {
  const raw = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const u32 = (j) => ((raw[j] << 24) >>> 0) + (raw[j + 1] << 16) + (raw[j + 2] << 8) + raw[j + 3];
  const u16 = (j) => (raw[j] << 8) + raw[j + 1];
  if (String.fromCharCode(...raw.slice(0, 4)) !== "MThd") throw new Error("Need a standard MIDI file.");
  const head = u32(4), fmt = u16(8), n = u16(10), ppq = u16(12);
  if (fmt > 1 || ppq >= 32768 || !ppq) throw new Error("Need a beat-based type 0 or 1 MIDI file.");
  let j = 8 + head, end = 0;
  const notes = [];
  for (let k = 0; k < n; k++) {
    if (String.fromCharCode(...raw.slice(j, j + 4)) !== "MTrk") throw new Error("Missing track.");
    const size = u32(j + 4);
    let i = j + 8;
    const stop = i + size;
    j = stop;
    const next = () => { if (i >= stop) throw new Error("A track ends early."); return raw[i++]; };
    const readnum = (first) => { let x = first & 127; while (first & 128) { first = next(); x = 128 * x + (first & 127); } return x; };
    let t = 0, status = null;
    while (i < stop) {
      t += readnum(next());
      let s = next();
      if (s === 255 || s === 240 || s === 247) {
        const kind = s === 255 ? next() : null;
        const len = readnum(next());
        const msg = raw.slice(i, i + len);
        i += len;
        if (kind === 88 && !(msg[0] === 4 && msg[1] === 2)) throw new Error("Use 4/4 for this study.");
        status = null;
        if (kind === 47) break;
        continue;
      }
      if (s >= 128) { status = s; s = next(); }
      if (!status || status >= 240) throw new Error("Unsupported MIDI event.");
      const v = (status >> 4) !== 12 && (status >> 4) !== 13 ? next() : 0;
      if (status === 143 + channel && v) notes.push([t, s, v]);
    }
    end = Math.max(end, t);
  }
  if (!notes.length) throw new Error(`No hits on channel ${channel}.`);
  const count = Math.max(1, pyRound(end / (4 * ppq)), 1 + Math.max(...notes.map(([t]) => Math.floor(pyRound((t * 4) / ppq) / 16))));
  const out = Array.from({ length: count }, () => []);
  for (const [t, p, v] of [...notes].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])) {
    const step = pyRound((t * 4) / ppq);
    out[Math.floor(step / 16)].push([step % 16, p, v, pyRound((t * Q) / ppq - step * 120)]);
  }
  return out;
}
