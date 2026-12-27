import { useRef, useState } from 'react';
import type { Clip, LeadsheetBar as Bar, LeadsheetChord } from '../types/clip';
import { clipTicks } from '../lib/roll-chords';

interface LeadsheetBarProps {
  clip: Clip;
  /** The roll's width in pixels, so each chord sits under its notes. */
  width: number;
  /**
   * Called when a chord change inside a bar is moved.
   * @param boundaryIndex   0: between the bar's first and second chord
   * @param newBeatPosition where the second one now starts, in beats from the bar line
   */
  onBoundaryMove?: (barIndex: number, boundaryIndex: number, newBeatPosition: number) => void;
}

/** A chord change lands on quarter-beats. */
const SNAP = 0.25;

/** The written chords under the roll, in time. The changes inside a bar can be dragged, or moved with the arrow keys. */
export function LeadsheetBar({ clip, width, onBoundaryMove }: LeadsheetBarProps) {
  const { leadsheet, gesture: g } = clip;
  if (!leadsheet?.bars.length) return null;
  const beats = g.ticks_per_bar / g.ticks_per_beat;
  const px = (width * g.ticks_per_beat) / clipTicks(g);   // a beat, in pixels
  const startOf = (c: LeadsheetChord, i: number, n: number) => c.beatPosition ?? (i / n) * beats;
  const endOf = (c: LeadsheetChord, i: number, n: number) => (c.beatPosition !== undefined && c.duration !== undefined ? c.beatPosition + c.duration : ((i + 1) / n) * beats);
  const nameOf = (c: LeadsheetChord) => c.chord?.symbol ?? (c.inputText || 'NC');

  /** The bar goes on with the chord before it, so its name isn't written again. */
  const goesOn = (bar: Bar, before: Bar | undefined) => {
    const now = bar.chords[0]?.chord, last = before?.chords[before.chords.length - 1];
    if (bar.isRepeat || bar.chords.length !== 1 || !now || !last?.chord || last.chord.root !== now.root || last.chord.qualityKey !== now.qualityKey) return false;
    return (last.beatPosition ?? 0) < beats * 0.75;   // it began so late in that bar that its name could not be read there
  };

  return (
    <div className="mc-chordrow mc-written" role="group" aria-label="Chords written" style={{ width }}>
      {Array.from({ length: g.num_bars }, (_, i) => {
        const bar = leadsheet.bars.find(b => b.bar === i), left = i * beats * px, w = beats * px;
        const cell = (text: string, title: string, dim = true) => (
          <span key={i} className={`mc-writtencell${dim ? ' is-dim' : ''}`} style={{ left, width: w }} title={title}>{text}</span>
        );
        if (!bar?.chords.length) return cell('NC', `Bar ${i + 1}: no chord`);
        if (bar.isRepeat) return cell('%', `Bar ${i + 1}: the same again`);
        if (goesOn(bar, leadsheet.bars.find(b => b.bar === i - 1))) return cell('—', `Bar ${i + 1}: ${nameOf(bar.chords[0]!)}, goes on`);
        const n = bar.chords.length;
        return bar.chords.map((c, j) => {
          const from = startOf(c, j, n), unread = !c.chord && nameOf(c).toUpperCase() !== 'NC';
          const style = { left: left + from * px, width: (endOf(c, j, n) - from) * px };
          return (
            <span key={`${i}.${j}`} className={`mc-writtencell${unread ? ' is-unread' : ''}${c.chord ? '' : ' is-dim'}`} style={style}
              title={`Bar ${i + 1}: ${nameOf(c)}${unread ? ', not a chord the suite can read' : ''}`}>
              {nameOf(c)}{unread && <span className="es-sr-only"> (can't be read)</span>}
              {j > 0 && onBoundaryMove && (
                <Change at={from} px={px} beats={beats} label={`Bar ${i + 1}: where ${nameOf(c)} starts`}
                  min={startOf(bar.chords[j - 1]!, j - 1, n) + SNAP} max={endOf(c, j, n) - SNAP}
                  onMove={(beat) => onBoundaryMove(i, j - 1, beat)} />
              )}
            </span>
          );
        });
      })}
    </div>
  );
}

/** The handle on a chord change: a slider in beats. */
function Change({ at, px, beats, min, max, label, onMove }: {
  at: number; px: number; beats: number; min: number; max: number; label: string; onMove: (beat: number) => void;
}) {
  const from = useRef<{ x: number; at: number } | null>(null);
  const [held, setHeld] = useState(false);
  const to = (beat: number) => {
    const next = Math.max(min, Math.min(max, Math.round(beat / SNAP) * SNAP));
    if (next !== at) onMove(next);
  };
  return (
    <span className={`mc-change${held ? ' is-held' : ''}`} role="slider" tabIndex={0} aria-label={label} aria-orientation="horizontal"
      aria-valuemin={min + 1} aria-valuemax={max + 1} aria-valuenow={at + 1} aria-valuetext={`beat ${Number((at + 1).toFixed(2))} of ${beats}`}
      title="Drag, or use the arrow keys, to move this chord change"
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, at }; setHeld(true); }}
      onPointerMove={(e) => { if (from.current) to(from.current.at + (e.clientX - from.current.x) / px); }}
      onPointerUp={() => { from.current = null; setHeld(false); }} onPointerCancel={() => { from.current = null; setHeld(false); }}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -SNAP, ArrowDown: -SNAP, ArrowRight: SNAP, ArrowUp: SNAP }[e.key];
        const next = step ? at + step : e.key === 'Home' ? min : e.key === 'End' ? max : null;
        if (next !== null) { e.preventDefault(); e.stopPropagation(); to(next); }
      }} />
  );
}
