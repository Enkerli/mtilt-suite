/**
 * The progression as the piano roll wants it (@enkerli/ui/piano-roll): for each bar, the chords that start in it, so
 * the roll can mark each note's part in its chord. A chord longer than a bar is given again in each bar it holds.
 */
export function rollChords(chords, starts, total, beatsPerBar = 4) {
  const bars = Array.from({ length: Math.ceil(total / beatsPerBar) }, () => []);
  chords.forEach((c, i) => {
    const end = starts[i + 1] ?? total;
    for (let at = starts[i]; at < end; at = (Math.floor(at / beatsPerBar) + 1) * beatsPerBar) {
      const known = c?.rootPc != null && c.pcs?.length;
      bars[Math.floor(at / beatsPerBar)].push(known
        ? { symbol: c.symbol, rootPc: c.rootPc, pcs: c.pcs, beat: at % beatsPerBar }
        : { beat: at % beatsPerBar });
    }
  });
  return bars;
}
