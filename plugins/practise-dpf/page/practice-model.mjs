// Practise's replies and gap fills from GloriArp's score-line model (packages/learner/src/scoremodel.ts), when
// one is kept in the suite library ("style-model", format "score-line-model": trained on Alex's Mac from
// openly licensed scores; private, like the takes). Without one, Practise answers along the chord scale.
//
// Motifs Exchange and Motifs Relay vary the ending of a reply, and fill gaps, from their own local Motifs model.
// Here the suite's model does it: a line over the phrase's chords that starts like the take and leans toward
// the call (its `morph`), as far as the Echo to Wander control says; the take's opening is kept intact.
import { readScoreModel, playScoreLines } from "../../../packages/learner/src/scoremodel.ts";

/** The chords of the phrase in the model's bar notation: "Dm7 | G7 Cmaj7". */
export function progressionOf(chords, beats, beatsPerBar = 4) {
  const bars = [];
  for (let b = 0; b < beats; b += beatsPerBar) {
    const names = chords.filter((c) => c.start >= b - 1e-9 && c.start < b + beatsPerBar - 1e-9).map((c) => c.name);
    const before = [...chords].reverse().find((c) => c.start < b + 1e-9);
    bars.push((names.length ? names : [before?.name || "C"]).slice(0, 2).join(" "));
  }
  return bars.join(" | ");
}

/** A score-line model from its library item's text (or its own file), with reply() and fill() for Practise. */
export function practiceModel(json, title = "") {
  const m = readScoreModel(typeof json === "string" ? JSON.parse(json) : json);
  const tq = m.spec.ticks;   // the model's ticks a quarter
  const line = (notes) => notes.map((n) => ({ on: Math.round(n.start * tq), pitch: n.pitch }));
  const play = ({ chords, beats, role, seed, morph }) => {
    const r = playScoreLines(m, { progression: progressionOf(chords, beats), bars: Math.max(1, Math.round(beats / 4)), mode: role === "bass" ? "bass" : "melody", seed, morph, shape: { beatTones: 0.5, turnBack: 0.4 } });
    return r.loop.notes.filter((n) => n.start < beats - 1e-9).map((n) => ({ start: n.start, len: Math.max(0.1, Math.min(n.len, beats - n.start)), pitch: n.pitch, vel: n.vel || 84 }));
  };
  return {
    title: title || m.name || "Score lines",
    /** Melody and bass only: the take's opening kept, the rest the model's, leaning from the take toward the call by `lean`. */
    reply({ take, call, chords, beats, role, lean = 0.5, seed = 1 }) {
      if (role !== "lead" && role !== "bass") return null;
      const onsets = [...new Set(take.map((n) => n.start))].sort((a, b) => a - b);
      const split = onsets[Math.floor(onsets.length * 0.58)] ?? 0;
      const morph = take.length && call.length ? { a: line(take), b: line(call), amount: Math.max(0, Math.min(1, lean)) } : undefined;
      const theirs = play({ chords, beats, role, seed, morph }).filter((n) => n.start >= split - 1e-9);
      const kept = take.filter((n) => n.start < split - 1e-9).map((n) => ({ ...n, len: Math.min(n.len, Math.max(0.1, split - n.start)) }));
      return kept.concat(theirs.filter((n) => kept.every((k) => Math.abs(k.start - n.start) > 0.1))).sort((a, b) => a.start - b.start);
    },
    /** Up to `most` short melody notes where nobody plays (a third of a beat clear of every onset), as Relay's Fill gaps. */
    fill({ chords, onsets, busy = [], beats = 4, seed = 1, most = 2 }) {
      const out = [];
      for (const n of play({ chords, beats, role: "lead", seed })) {
        if (onsets.some((o) => Math.abs(o - n.start) < 1 / 3)) continue;
        if (busy.some((b) => b.start <= n.start && b.start + b.len > n.start)) continue;
        out.push({ ...n, len: Math.min(n.len, 0.32), vel: Math.round((n.vel || 84) * 0.85) });
        if (out.length >= most) break;
      }
      return out;
    },
  };
}
