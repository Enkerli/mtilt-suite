import { useMemo, useState } from 'react';
import type { Clip, DetectedChord } from '../types/clip';
import { rootName, spellInChordContext, buildChordToneSpellingMap, findQualityByKey } from '../lib/chord-dictionary';
import { parseChordSymbol } from '../lib/chord-parser';
import { getEffectiveBarChords } from '../lib/gesture';

export interface RangeChord { chord: DetectedChord | null; pitchClasses: number[]; noteCount: number }

interface ChordReadoutProps {
  clip: Clip;
  /** Current playback time in seconds. */
  playbackTime: number;
  isPlaying: boolean;
  /** What is in the selection; wins over the playhead and the whole clip. */
  range: RangeChord | null;
  /** Writes the selection's chord into the bars it covers. */
  onSetChord: () => void;
  /** Moves the selection's notes to another chord. */
  onAdapt: (chord: DetectedChord) => void;
}

type Heard = Pick<RangeChord, 'pitchClasses'> & { chord: DetectedChord | null | undefined };

/** The chord under the playhead, or the whole clip's when nothing plays. */
function chordAt(clip: Clip, time: number, isPlaying: boolean): Heard {
  const whole: Heard = { chord: clip.harmonic.detectedChord, pitchClasses: clip.harmonic.pitchClasses || [] };
  const bars = getEffectiveBarChords(clip);
  if (!isPlaying || time <= 0 || !bars?.length) return whole;
  const tick = time * (clip.bpm / 60) * clip.gesture.ticks_per_beat;
  const index = Math.floor(tick / clip.gesture.ticks_per_bar), bar = bars[index];
  if (!bar) return whole;
  const pitchClasses = bar.pitchClasses || [];
  if (bar.segments && bar.segments.length > 1) {
    const local = tick - index * clip.gesture.ticks_per_bar;
    const at = bar.segments.findIndex(s => local >= s.startTick && local < s.endTick);
    // A stretch with no chord of its own still rings with the one before it.
    if (at >= 0) return { chord: bar.segments.slice(0, at + 1).reverse().find(s => s.chord)?.chord ?? null, pitchClasses };
  }
  return { chord: bar.chord, pitchClasses };
}

/** The pitch classes as notes, spelled the way the chord spells them (A♭, not G♯, in Dm7♭5). */
function noteNames(pcs: number[], chord: DetectedChord | null | undefined): string {
  const quality = chord ? findQualityByKey(chord.qualityKey ?? '') : undefined;
  const spelled = chord && quality ? buildChordToneSpellingMap(chord.root, quality) : null;
  return [...new Set(pcs.map(pc => ((pc % 12) + 12) % 12))].sort((a, b) => a - b)
    .map(pc => spelled?.get(pc) ?? (chord ? spellInChordContext(pc, chord.root, chord.rootName) : rootName(pc))).join(' ');
}

/** What chord this is, and, with a stretch selected, what to do about it. */
export function ChordReadout({ clip, playbackTime, isPlaying, range, onSetChord, onAdapt }: ChordReadoutProps) {
  const [text, setText] = useState('');
  const heard = useMemo(() => range ?? chordAt(clip, playbackTime, isPlaying), [range, clip, playbackTime, isPlaying]);
  const target = useMemo(() => (text.trim() ? parseChordSymbol(text) : null), [text]);
  const wrong = text.trim() !== '' && !target;
  const adapt = () => { if (target) { onAdapt(target); setText(''); } };
  const { chord, pitchClasses } = heard;
  const where = range ? `Selection, ${range.noteCount} ${range.noteCount === 1 ? 'note' : 'notes'}` : isPlaying && playbackTime > 0 ? 'At the playhead' : 'Whole clip';

  return (
    <div className="mc-readout">
      <p className="mc-heard">
        <span className="es-note">{where}</span>{' '}
        <strong>{chord?.symbol ?? (pitchClasses.length ? 'No name for it' : 'No chord')}</strong>{' '}
        <span>{chord ? chord.qualityName : ''}</span>{' '}
        <span className="mc-num">{noteNames(pitchClasses, chord)}</span>
      </p>
      {range && (
        <div className="es-row">
          {range.chord && <button type="button" className="es-btn es-small" onClick={onSetChord} title="Enter">Keep {range.chord.symbol} for these bars</button>}
          <label className="es-field">Change to
            <input type="text" className="es-control mc-chordfield" placeholder="Am7" value={text} aria-invalid={wrong} aria-describedby={wrong ? 'mc-adapt-wrong' : undefined}
              autoComplete="off" spellCheck={false} onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); adapt(); }
                else if (e.key === 'Escape') { e.stopPropagation(); setText(''); }
              }} />
          </label>
          <button type="button" className="es-btn es-small" disabled={!target} onClick={adapt}>{target ? `Move the notes to ${target.symbol}` : 'Move the notes'}</button>
          {wrong && <span className="es-note" id="mc-adapt-wrong">Not a chord yet. Try C, Am, Dm7 or G7.</span>}
        </div>
      )}
    </div>
  );
}
