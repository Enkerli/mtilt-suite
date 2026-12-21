/**
 * What a melodic line does, in numbers a musicker can read beside it: how
 * busy and how wide, its shape, how it moves (steps, leaps, and whether leaps
 * turn back), its syncopation, where it meets the chords, its repeated notes,
 * and how much it reuses its own motifs.
 *
 * The measures come from published work on melody, used as concepts:
 *   - post-skip reversal: after a leap, a melody tends to turn back (von
 *     Hippel and Huron, 2000; the "gap-fill" of Meyer and Narmour);
 *   - step declination and the phrase arch: melodies move mostly by step and
 *     tend to rise then fall over a phrase (Huron, Sweet Anticipation, 2006);
 *   - syncopation as notes that start off the beat and carry over it
 *     (after Longuet-Higgins and Lee, 1984, in a simple form);
 *   - motif repetition and sequence: a short figure returning, the same or
 *     moved in pitch (any theory of melodic development).
 *
 * A line is notes in twelfths of a quarter (the score model's grid), each with
 * the chord sounding at its onset.
 */

export interface LineNote {
  /** Onset and length in twelfths of a quarter. */
  on: number;
  dur: number;
  pitch: number;
  /** The chord at the onset: root pitch class and pitch-class set (bit 0 = C). */
  root: number;
  mask: number;
}

export interface LineAnalysis {
  notes: number;
  /** Notes per beat. */
  density: number;
  /** Lowest and highest notes, and the span in semitones. */
  low: number;
  high: number;
  span: number;
  /** Where the highest note falls, 0 (start) to 1 (end), and the overall rise in semitones (end minus start). */
  peakAt: number;
  rise: number;
  /** "arch", "rising", "falling", "dip" or "level": the shape in a word. */
  contour: string;
  /** Shares of moves: by step (1–2 semitones), by leap (3 or more), and large leaps (5 or more). */
  steps: number;
  leaps: number;
  bigLeaps: number;
  /** Average size of a move, in semitones. */
  meanMove: number;
  /** Of the large leaps, how many turn back right after (post-skip reversal). */
  leapsTurnBack: number;
  /** Share of notes that start off the beat and carry over the next beat (or have no note on it). */
  syncopation: number;
  /** Shares of notes on chord tones: all notes, and notes starting on a beat. */
  chordTones: number;
  chordTonesOnBeats: number;
  /** Share of moves that repeat the note before. */
  repeats: number;
  /** Share of four-note figures (three moves and their rhythm) heard more than once: as is, or moved in pitch (a sequence). */
  motifs: number;
  /** Whether the last note is the root, 3rd or 5th of its chord. */
  endsStable: boolean;
}

const TICKS = 12;
const mod12 = (n: number) => ((n % 12) + 12) % 12;
const inChord = (n: LineNote) => ((n.mask >> mod12(n.pitch)) & 1) === 1;

export function analyzeLine(line: LineNote[]): LineAnalysis {
  const n = line.length;
  const empty: LineAnalysis = {
    notes: 0, density: 0, low: 0, high: 0, span: 0, peakAt: 0, rise: 0, contour: "level", steps: 0, leaps: 0, bigLeaps: 0,
    meanMove: 0, leapsTurnBack: 0, syncopation: 0, chordTones: 0, chordTonesOnBeats: 0, repeats: 0, motifs: 0, endsStable: false,
  };
  if (!n) return empty;
  const ps = line.map((x) => x.pitch);
  const low = Math.min(...ps), high = Math.max(...ps);
  const last = line[n - 1]!;
  const beats = Math.max(1, (last.on + last.dur - line[0]!.on) / TICKS);
  const peakIdx = ps.indexOf(high);
  const peakAt = n > 1 ? peakIdx / (n - 1) : 0;
  const rise = ps[n - 1]! - ps[0]!;
  const lowIdx = ps.indexOf(low);
  const contour = high - low <= 2 ? "level"
    : peakAt > 0.2 && peakAt < 0.8 && high - Math.max(ps[0]!, ps[n - 1]!) >= 3 ? "arch"
    : n > 2 && lowIdx / (n - 1) > 0.2 && lowIdx / (n - 1) < 0.8 && Math.min(ps[0]!, ps[n - 1]!) - low >= 3 ? "dip"
    : rise > 0 ? "rising" : rise < 0 ? "falling" : "level";

  const moves = ps.slice(1).map((p, i) => p - ps[i]!);
  const m = Math.max(1, moves.length);
  const steps = moves.filter((d) => Math.abs(d) >= 1 && Math.abs(d) <= 2).length / m;
  const leaps = moves.filter((d) => Math.abs(d) >= 3).length / m;
  const big = moves.map((d, i) => ({ d, i })).filter(({ d }) => Math.abs(d) >= 5);
  const turned = big.filter(({ d, i }) => i + 1 < moves.length && Math.sign(moves[i + 1]!) === -Math.sign(d)).length;
  const withNext = big.filter(({ i }) => i + 1 < moves.length).length;

  // Syncopation: an onset off the beat whose note carries over the next beat, or with no onset on that beat.
  const onsets = new Set(line.map((x) => x.on));
  let sync = 0;
  for (const x of line) {
    if (x.on % TICKS === 0) continue;
    const nextBeat = (Math.floor(x.on / TICKS) + 1) * TICKS;
    if (x.on + x.dur > nextBeat || !onsets.has(nextBeat)) sync++;
  }
  const onBeat = line.filter((x) => x.on % TICKS === 0);

  // Motifs: four-note figures, as three moves and three gaps; a sequence is the same moves from another pitch.
  const figs: string[] = [];
  for (let i = 0; i + 3 < n; i++) {
    figs.push(`${moves.slice(i, i + 3).join(",")}|${[1, 2, 3].map((k) => line[i + k]!.on - line[i + k - 1]!.on).join(",")}`);
  }
  const count = new Map<string, number>();
  for (const f of figs) count.set(f, (count.get(f) ?? 0) + 1);
  const motifs = figs.length ? figs.filter((f) => count.get(f)! > 1).length / figs.length : 0;
  const lastPc = mod12(last.pitch - last.root);
  return {
    notes: n, density: round(n / beats), low, high, span: high - low, peakAt: round(peakAt), rise, contour,
    steps: round(steps), leaps: round(leaps), bigLeaps: round(big.length / m),
    meanMove: round(moves.reduce((a, d) => a + Math.abs(d), 0) / m),
    leapsTurnBack: withNext ? round(turned / withNext) : 0,
    syncopation: round(sync / n),
    chordTones: round(line.filter(inChord).length / n),
    chordTonesOnBeats: onBeat.length ? round(onBeat.filter(inChord).length / onBeat.length) : 0,
    repeats: round(moves.filter((d) => d === 0).length / m),
    motifs: round(motifs),
    endsStable: inChord(last) && [0, 3, 4, 7].includes(lastPc),
  };
}

const round = (x: number) => Math.round(x * 100) / 100;

/** The analysis in a few short phrases, for the page. */
export function describeAnalysis(a: LineAnalysis): string[] {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return [
    `${a.density} notes a beat, over ${a.span} semitones`,
    `shape: ${a.contour}`,
    `${pct(a.steps)} steps, ${pct(a.leaps)} leaps` + (a.bigLeaps ? `; large leaps turn back ${pct(a.leapsTurnBack)}` : ""),
    `syncopation ${pct(a.syncopation)}`,
    `chord tones ${pct(a.chordTones)} (${pct(a.chordTonesOnBeats)} on beats)`,
    `motifs reused ${pct(a.motifs)}`,
    `repeated notes ${pct(a.repeats)}`,
    a.endsStable ? "ends on a stable note" : "ends open",
  ];
}
