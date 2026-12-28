/** The clip as the suite's piano roll takes it: notes and chords in beats. */
import { buildChordWindows } from './piano-roll';
import type { Clip } from '../types/clip';
import type { RollChord, RollGap, RollNote } from '@enkerli/ui/piano-roll';

/** max(where the last note ends, the bar grid), in ticks: what the roll and the chord rows share as their width. */
export function clipTicks({ onsets, durations, num_bars, ticks_per_bar }: Clip['gesture']): number {
  return onsets.reduce((end, on, i) => Math.max(end, on + durations[i]!), num_bars * ticks_per_bar);
}

export function rollNotes({ gesture: g, harmonic }: Clip): RollNote[] {
  return g.onsets.map((on, i) => ({
    startBeat: on / g.ticks_per_beat, lengthBeats: g.durations[i]! / g.ticks_per_beat, pitch: harmonic.pitches[i]!, velocity: g.velocities[i]!,
  }));
}

/**
 * The written chords, one list a bar, each at its own beat; null without a leadsheet, and then no note is marked.
 * A chord that starts a bar late leaves the start of that bar without one, as the leadsheet says.
 */
export function rollChords(clip: Clip): (RollChord | RollGap)[][] | null {
  const { leadsheet, gesture: g } = clip;
  if (!leadsheet) return null;
  const windows = buildChordWindows(leadsheet, g.ticks_per_bar, g.ticks_per_beat, g.num_bars * g.ticks_per_bar);
  const symbols = new Map(leadsheet.bars.flatMap(b => b.chords.map((c, i) =>
    [Math.round(b.bar * g.ticks_per_bar + (c.beatPosition ?? (i / c.totalInBar) * (g.ticks_per_bar / g.ticks_per_beat)) * g.ticks_per_beat), c.chord?.symbol] as const)));
  return Array.from({ length: g.num_bars }, (_, bar) => {
    const start = bar * g.ticks_per_bar, end = start + g.ticks_per_bar;
    return windows.filter(w => w.startTick < end && w.endTick > start).map((w) => {
      const beat = (Math.max(w.startTick, start) - start) / g.ticks_per_beat;
      if (w.rootPc === null || !w.templatePcs) return { beat };
      return { symbol: symbols.get(Math.round(w.startTick)), rootPc: w.rootPc, pcs: w.templatePcs, beat };
    });
  });
}
