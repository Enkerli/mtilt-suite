// SPDX-License-Identifier: CC0-1.0
/**
 * The progression ProgGenie's plugin plays, as the suite's messages sent with its clip, so the pieces after it
 * in the host know what it plays (docs/SWOOP.md: Swoop follows them with the next chord in hand). The plugin's
 * core sends them in time with the loop (consort-dpf/core/SuiteCues.hpp); this makes them, once per clip:
 *
 *   cues  at each chord change, a `chord` message naming the chord and the next one (packages/protocol's
 *         ChordBody.next), at that chord's beat in the clip
 *   once  the progression (a `progression` message), when playback starts or the clip changes
 *
 * Each message is encoded as SysEx frames (F0 7D 'E' 'K' … F7), as GloriArp's take does
 * (plugins/gloriarp-dpf/page/cues.ts).
 */
import { encodeMessage, makeMessage } from "@enkerli/protocol";
import { chordStartBeats } from "./exportMidi.js";

const frames = (m) => encodeMessage(m).map((f) => Array.from(f));

/** The clip's chord changes: [{ q, symbol }] (beats from the clip's start), a chord repeated in a row once. */
export function chordTimeline(voicings) {
  const starts = chordStartBeats(voicings);
  const out = [];
  voicings.forEach((v, i) => {
    const symbol = v?.symbol;
    if (symbol && out.at(-1)?.symbol !== symbol) out.push({ q: starts[i], symbol });
  });
  if (out.length > 1 && out[0].symbol === out.at(-1).symbol) out.pop();   // the loop comes round on the same chord
  return out;
}

/** The clip's cues: { cues: [{ q, bytes }], once: [bytes] }, or null when there are no chords to name. */
export function progressionCues(voicings, prog) {
  const line = chordTimeline(voicings ?? []);
  if (!line.length) return null;
  const cues = [];
  line.forEach((c, i) => {
    const next = line[(i + 1) % line.length].symbol;
    const body = line.length > 1 ? { symbol: c.symbol, next } : { symbol: c.symbol };
    for (const bytes of frames(makeMessage("proggenie", "chord", body))) cues.push({ q: c.q, bytes });
  });
  let once = [];
  if (prog) {
    try { once = frames(makeMessage("proggenie", "progression", { prog })); } catch { once = []; }
  }
  return { cues, once };
}
