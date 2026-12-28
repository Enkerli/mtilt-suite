// SPDX-License-Identifier: CC0-1.0
/**
 * What the pads and the ribbons send ({ type, id, pitch, timbre, press }), as MIDI bytes for a sound that plays MIDI.
 *
 *   const midi = createPlayedNotes((bytes) => post({ midi: bytes }));
 *   createRibbons(host, { ..., onNote: midi.play });
 *
 * With MPE (the default) every note has a channel of its own, 2 to 16, so its pitch, slide (CC74) and pressure are its
 * own too, and a pitch is never rounded: 61.37 sounds as 61.37. Without MPE everything shares channel 1, where a bend
 * would move every note: the bend is sent only while one note sounds.
 */

/**
 * @param {(bytes: number[]) => void} send
 * @param {{ mpe?: boolean, memberBend?: number, bend?: number, velocity?: number }} [opts] the bend ranges the sound is
 *   set to, in semitones: memberBend for MPE's note channels (48), bend for channel 1 (2)
 */
export function createPlayedNotes(send, opts = {}) {
  const s = { mpe: true, memberBend: 48, bend: 2, velocity: 96, ...opts };
  const free = Array.from({ length: 15 }, (_, i) => i + 1); // 1 is MIDI channel 2
  /** @type {Map<string, { ch: number, note: number }>} */
  const live = new Map();
  const to7 = (v) => Math.max(0, Math.min(127, Math.round(v * 127)));

  function shape(v, e) {
    const range = v.ch === 0 ? s.bend : s.memberBend;
    if (v.ch > 0 || live.size <= 1) {
      const b = Math.max(0, Math.min(16383, Math.round(8192 + (range ? (e.pitch - v.note) / range : 0) * 8192)));
      send([0xe0 | v.ch, b & 127, b >> 7]);
    }
    if (e.timbre !== undefined) send([0xb0 | v.ch, 74, to7(e.timbre)]);
    if (e.press !== undefined) send([0xd0 | v.ch, to7(e.press)]);
  }
  function off(id) {
    const v = live.get(id);
    if (!v) return;
    live.delete(id);
    send([0x80 | v.ch, v.note, 64]);
    if (v.ch > 0) free.push(v.ch);
    else if (!live.size) send([0xe0, 0, 64]); // the bend back to the middle, for whatever plays next
  }
  return {
    get count() { return live.size; },
    play(e) {
      if (e.type === "off") return off(e.id);
      if (e.type === "move") { const v = live.get(e.id); if (v) shape(v, e); return; }
      off(e.id);
      if (s.mpe && !free.length) off(live.keys().next().value); // a sixteenth note takes the oldest one's channel
      const v = { ch: s.mpe ? free.shift() : 0, note: Math.max(0, Math.min(127, Math.round(e.pitch))) };
      live.set(e.id, v);
      shape(v, e); // before the note, so it starts at its own pitch and colour
      send([0x90 | v.ch, v.note, s.velocity]);
    },
    /** New bend ranges, or MPE on or off: notes already sounding are let go first. */
    update(next) { for (const id of [...live.keys()]) off(id); Object.assign(s, next); },
    release() { for (const id of [...live.keys()]) off(id); },
  };
}
