// SPDX-License-Identifier: CC0-1.0
/**
 * A standard MIDI file read back into timed events, for checking what Trace
 * writes and for playing it on a synth offline: [{ t (seconds), data }],
 * every track merged in time order, tempo changes followed. Meta and SysEx
 * events are left out.
 */
export function readSmf(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const u32 = (i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  const u16 = (i) => (b[i] << 8) | b[i + 1];
  if (String.fromCharCode(...b.subarray(0, 4)) !== "MThd") throw new Error("not a MIDI file");
  const tracks = u16(10), division = u16(12);
  if (division & 0x8000) throw new Error("SMPTE time isn't read");
  const raw = []; // [tick, order, data | {tempo}]
  let p = 8 + u32(4), order = 0;
  for (let n = 0; n < tracks && p < b.length; n++) {
    if (String.fromCharCode(...b.subarray(p, p + 4)) !== "MTrk") throw new Error("bad track");
    const end = p + 8 + u32(p + 4);
    let i = p + 8, tick = 0, status = 0;
    const vlq = () => { let v = 0, c; do { c = b[i++]; v = (v << 7) | (c & 0x7f); } while (c & 0x80); return v; };
    while (i < end) {
      tick += vlq();
      let st = b[i];
      if (st & 0x80) i++; else st = status;
      if (st === 0xff) {
        const type = b[i++], len = vlq();
        if (type === 0x51) raw.push([tick, order++, { tempo: (b[i] << 16) | (b[i + 1] << 8) | b[i + 2] }]);
        i += len; continue;
      }
      if (st === 0xf0 || st === 0xf7) { i += vlq(); continue; }
      status = st;
      const size = (st & 0xf0) === 0xc0 || (st & 0xf0) === 0xd0 ? 1 : 2;
      raw.push([tick, order++, [st, ...b.subarray(i, i + size)]]);
      i += size;
    }
    p = end;
  }
  raw.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const out = [];
  let tempo = 500000, lastTick = 0, seconds = 0;
  for (const [tick, , d] of raw) {
    seconds += ((tick - lastTick) * tempo) / 1e6 / division; lastTick = tick;
    if (d.tempo) tempo = d.tempo; else out.push({ t: seconds, data: d });
  }
  return out;
}

/**
 * What an MPE file plays: back to suite notes (key, start, end, bend curve in
 * semitones from each channel's RPN 0 range, 48 unless set). For tests.
 */
export function mpeNotes(events) {
  const range = new Array(16).fill(48), rpn = Array.from({ length: 16 }, () => [127, 127]), bend = new Array(16).fill(0);
  range[0] = 2;
  const open = new Map(), notes = [];
  for (const { t, data: [st, a, v] } of events) {
    const kind = st & 0xf0, c = st & 15;
    if (kind === 0xb0 && a === 101) rpn[c][0] = v;
    else if (kind === 0xb0 && a === 100) rpn[c][1] = v;
    else if (kind === 0xb0 && a === 6 && rpn[c][0] === 0 && rpn[c][1] === 0) range[c] = v;
    else if (kind === 0xe0) {
      bend[c] = ((((v << 7) | a) - 8192) / 8192) * range[c];
      const x = open.get(c); if (x) x.bend.push({ t, v: bend[c] });
    } else if (kind === 0x90 && v > 0) { const x = { t, n: a, vel: v, ch: c, bend: [{ t, v: bend[c] }] }; open.set(c, x); notes.push(x); }
    else if (kind === 0x80 || kind === 0x90) { const x = open.get(c); if (x && x.n === a) { x.end = t; open.delete(c); } }
  }
  return notes;
}
