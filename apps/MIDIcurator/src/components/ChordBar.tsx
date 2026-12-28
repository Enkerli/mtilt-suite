import { useEffect, useMemo, useRef, useState } from 'react';
import type { BarChordInfo, Clip, DetectedChord } from '../types/clip';
import type { TickRange } from '../lib/piano-roll';
import { buildChordWindows } from '../lib/piano-roll';
import { describeSegmentDegrees } from '../lib/chord-detect';
import { clipTicks } from '../lib/roll-chords';

interface ChordBarProps {
  clip: Clip;
  barChords: BarChordInfo[];
  /** The roll's width in pixels, so each chord sits under its notes. */
  width: number;
  selectionRange?: TickRange | null;
  onSegmentClick: (startTick: number, endTick: number) => void;
  onChordEdit?: (startTick: number, endTick: number, newChordSymbol: string) => void;
}

interface Cell { start: number; end: number; chord: DetectedChord | null; pcs: number[]; where: string }

/** The chord as text; "?" and the pitch classes when it has no name; a dash for silence. */
function chordText(chord: DetectedChord | null, pcs: number[]): string {
  if (chord) return chord.symbol;
  return pcs.length ? `? [${[...pcs].sort((a, b) => a - b).join(',')}]` : '—';
}

/** One cell for each segment when the clip is cut; otherwise one for each chord in each bar. */
function cellsOf(clip: Clip, barChords: BarChordInfo[]): Cell[] {
  const segments = clip.segmentation?.segmentChords;
  if (segments?.length) return segments.map(s => ({ start: s.startTick, end: s.endTick, chord: s.chord, pcs: s.pitchClasses, where: `Segment ${s.index + 1}` }));
  const perBar = clip.gesture.ticks_per_bar;
  return barChords.flatMap((bc) => {
    const start = bc.bar * perBar, where = `Bar ${bc.bar + 1}`;
    if (!bc.segments || bc.segments.length < 2) return [{ start, end: start + perBar, chord: bc.segments?.[0]?.chord ?? bc.chord, pcs: bc.pitchClasses, where }];
    // A stretch with no chord of its own still rings with the one before it.
    let ringing: DetectedChord | null = null;
    return bc.segments.map((s) => {
      ringing = s.chord ?? ringing;
      return { start: start + s.startTick, end: start + s.endTick, chord: ringing, pcs: bc.pitchClasses, where };
    });
  });
}

/** The chords found in the notes, each under its own stretch of the roll. A press selects that stretch; a double press edits its chord. */
export function ChordBar({ clip, barChords, width, selectionRange, onSegmentClick, onChordEdit }: ChordBarProps) {
  const { gesture: g, harmonic, leadsheet } = clip;
  const [editing, setEditing] = useState<number | null>(null);
  const total = clipTicks(g);
  const cells = useMemo(() => cellsOf(clip, barChords), [clip, barChords]);
  const windows = useMemo(() => (leadsheet ? buildChordWindows(leadsheet, g.ticks_per_bar, g.ticks_per_beat, total) : null), [leadsheet, g, total]);

  /** What the stretch plays of the written chord ("R 3 ♭7"); null without a leadsheet or a chord there. */
  const degreesOf = ({ start, end }: Cell): string | null => {
    if (!windows) return null;
    const pitches = g.onsets.flatMap((on, i) => ((on >= start && on < end) || (on < start && on + g.durations[i]! > start) ? [harmonic.pitches[i]!] : []));
    // A very short stretch can straddle two chords: its middle first, then its two ends.
    for (const at of [(start + end) / 2, start + 1, end - 1]) {
      const w = windows.find(c => c.startTick <= at && c.endTick > at);
      const degrees = w && w.rootPc !== null ? describeSegmentDegrees(pitches, w.rootPc, w.qualityKey ?? null) : null;
      if (degrees) return degrees;
    }
    return null;
  };

  if (!cells.length) return null;
  return (
    <div className="mc-chordrow" role="group" aria-label="Chords played. Press one to select its notes." style={{ width }}>
      {cells.map((c, i) => {
        const place = { left: (c.start / total) * width, width: ((c.end - c.start) / total) * width };
        if (editing === i) {
          return <ChordEditInput key={i} style={place} label={`New chord for ${c.where.toLowerCase()}`} initial={c.chord?.symbol ?? ''}
            onSubmit={(v) => { setEditing(null); onChordEdit?.(c.start, c.end, v); }} onCancel={() => setEditing(null)} />;
        }
        const text = chordText(c.chord, c.pcs), degrees = degreesOf(c);
        const extras = c.chord?.extras?.length ? `, with ${c.chord.extras.length} more` : '';
        return (
          <button key={i} type="button" className="mc-chordcell" style={place}
            aria-pressed={selectionRange?.startTick === c.start && selectionRange.endTick === c.end}
            aria-label={`${c.where}: ${text}${c.chord ? `, ${c.chord.qualityName}` : ''}${extras}${degrees ? `. Plays ${degrees}` : ''}`}
            title={`${c.where}: ${text}${c.chord ? ` (${c.chord.qualityName})` : ''}${extras}${onChordEdit ? '. Double-click to change it.' : ''}`}
            onClick={() => onSegmentClick(c.start, c.end)}
            onDoubleClick={() => onChordEdit && setEditing(i)}
          >
            <span className={extras ? 'has-extras' : undefined}>{text}</span>
            <small>{degrees ?? c.where}</small>
          </button>
        );
      })}
    </div>
  );
}

function ChordEditInput({ initial, label, style, onSubmit, onCancel }: {
  initial: string; label: string; style: React.CSSProperties; onSubmit: (value: string) => void; onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  return (
    <input ref={ref} type="text" className="es-control mc-chordedit" style={style} aria-label={label} value={value}
      onChange={(e) => setValue(e.target.value)} onBlur={onCancel}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (value.trim()) onSubmit(value.trim()); else onCancel(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); }
      }} />
  );
}
