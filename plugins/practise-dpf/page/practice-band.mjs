// The band (packages/learner/src/band.ts, after Motifs Band 0.3) under Practise's relay.
//
// Motifs Relay's last bar has every part share the gesture's rhythm. Here the band plays that bar: the
// part closest to the take leads with the take's rhythm (keys for a melody or comping, the bass for a
// bassline, the kick for a groove), and bass, keys and drums listen to it as far as Follow says, then
// place their own pitches over the bar's chords. The melody stays the relay's own.
import { planBar, playBar, describePlan, bandSteps, BAND_TPQ } from "../../../packages/learner/src/band.ts";

/** The band part that leads with the take's rhythm, for a take's role. */
export const LEADS = { lead: "keys", comp: "keys", bass: "bass", kit: "kit" };
/** Practise's part names for the band's. */
const PART = { keys: "comp", bass: "bass", kit: "kit" };

/**
 * One bar from the band.
 * - `chords`: the bar's chords, [{ name, start, len }] in beats (one or two; they split the bar evenly).
 * - `next`: the next bar's first chord (what the bass anticipates).
 * - `onsets`: the take's rhythm in beats from the bar's start.
 * - `role`: the take's part (lead, comp, bass, kit).
 * Returns { parts: { comp, bass, kit } in beats, plan, words }.
 */
export function bandBar({ chords, next = "", onsets = [], role = "lead", seed = 17, follow = 0.75, energy = 0.55, style = "Funk", bar = 3 }) {
  const names = (chords || []).map((c) => c.name).filter(Boolean);
  if (!names.length) throw new Error("The band needs the bar's chords.");
  const N = bandSteps(style), per = N / 4;
  const heard = [...new Set(onsets.filter((t) => t >= 0 && t < 4).map((t) => Math.min(N - 1, Math.round(t * per))))].sort((a, b) => a - b);
  const leader = LEADS[role] || "keys";
  const planned = planBar({ bar, chords: names.slice(0, 2), next: next || names[0], phrase: { at: bar, of: 4 }, style, seed, leader, follow, energy, heard });
  const played = playBar(planned, {});
  const parts = { comp: [], bass: [], kit: [] };
  for (const n of played.notes) {
    parts[PART[n.role]].push({ start: n.start / BAND_TPQ, len: Math.max(0.05, n.dur / BAND_TPQ), pitch: n.pitch, vel: n.vel });
  }
  for (const k of Object.keys(parts)) parts[k].sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  return { parts, plan: planned.plan, words: describePlan(planned.plan) };
}
