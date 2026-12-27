import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Clip } from '../types/clip';
import { collectNoteBoundaries, snapToNearestBoundary, isMinimumDrag, snapForScissors, noteName } from '../lib/piano-roll';
import type { TickRange } from '../lib/piano-roll';
import { clipTicks, rollChords, rollNotes } from '../lib/roll-chords';
import { say } from '../lib/frame';
import { Roll } from './suite';

interface PianoRollProps {
  clip: Clip;
  /** Current playback time in seconds (0 when stopped) */
  playbackTime: number;
  /** Whether playback is active; a pause keeps the playhead where it is */
  isPlaying: boolean;
  /** How wide the roll is drawn, in CSS pixels: the chord rows under it share it. */
  width: number;
  /** Canvas height in CSS pixels */
  height?: number;
  zoomLevel?: number;
  /** Called when the wheel zooms with Ctrl or Cmd held */
  onZoomChange?: (newZoom: number) => void;
  selectionRange: TickRange | null;
  /** Called when a drag ends, or with null when a click clears it */
  onRangeSelect: (range: TickRange | null) => void;
  /** Cutting: a press adds a cut, a press on a cut removes it, a drag moves it */
  scissorsMode?: boolean;
  /** Where the clip is cut, in ticks */
  boundaries?: number[];
  onBoundaryAdd?: (tick: number) => void;
  onBoundaryRemove?: (tick: number) => void;
  onBoundaryMove?: (fromTick: number, toTick: number) => void;
}

/** How near a press has to be to a cut to take hold of it: more for a finger. */
const HIT_PX = { mouse: 8, pen: 12, touch: 22 } as const;
const MIN_ZOOM = 1, MAX_ZOOM = 10;

/**
 * The suite's piano roll, which marks what each note does in the written chords, under a sheet of this app's own:
 * selecting a stretch, cutting the clip into segments, the playhead and the keyboard's cursor. The roll is drawn
 * once and the sheet moves over it, so neither the playhead nor a drag redraws the notes.
 */
export function PianoRoll({
  clip, playbackTime, isPlaying, width, height = 260, zoomLevel = 1, onZoomChange,
  selectionRange, onRangeSelect, scissorsMode = false, boundaries = [],
  onBoundaryAdd, onBoundaryRemove, onBoundaryMove,
}: PianoRollProps) {
  const g = clip.gesture;
  const total = useMemo(() => clipTicks(g), [g]);
  const notes = useMemo(() => rollNotes(clip), [clip]);
  const chords = useMemo(() => rollChords(clip), [clip]);
  const sheet = useRef<SVGSVGElement>(null);
  const x = (tick: number) => (tick / total) * width;

  // A drag in progress: a stretch being selected, or a cut being moved.
  const [drag, setDrag] = useState<{ kind: 'range'; from: number; to: number } | { kind: 'cut'; from: number; to: number } | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  // The keyboard's place on the roll, and where Shift+arrow started from.
  const [cursor, setCursor] = useState<number | null>(null);
  const anchor = useRef<number | null>(null);
  useEffect(() => { setCursor(null); setDrag(null); setHover(null); anchor.current = null; }, [clip.id]);

  const tickAt = (e: React.PointerEvent) => {
    const r = sheet.current!.getBoundingClientRect();
    return Math.max(0, Math.min(total, ((e.clientX - r.left) / r.width) * total));
  };
  const cutAt = (tick: number, pointer: string) => {
    const near = ((HIT_PX[pointer as keyof typeof HIT_PX] ?? HIT_PX.mouse) / width) * total;
    return boundaries.filter(b => Math.abs(b - tick) <= near).sort((a, b) => Math.abs(a - tick) - Math.abs(b - tick))[0] ?? null;
  };
  const snapCut = (tick: number, free: boolean) => snapForScissors(tick, g.onsets, g.durations, g.ticks_per_beat, free);

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const tick = tickAt(e);
    if (scissorsMode) {
      const cut = cutAt(tick, e.pointerType);
      if (cut === null) { onBoundaryAdd?.(snapCut(tick, e.shiftKey)); return; }
      setDrag({ kind: 'cut', from: cut, to: cut });
    } else setDrag({ kind: 'range', from: tick, to: tick });
    sheet.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const tick = tickAt(e);
    if (drag) setDrag({ ...drag, to: drag.kind === 'cut' ? snapCut(tick, e.shiftKey) : tick });
    else if (scissorsMode && e.pointerType !== 'touch') setHover(cutAt(tick, e.pointerType) ?? snapCut(tick, e.shiftKey));
  };
  const up = () => {
    if (!drag) return;
    setDrag(null);
    const { kind, from, to } = drag;
    if (kind === 'cut') {
      if (from === to) onBoundaryRemove?.(from); else onBoundaryMove?.(from, to);
      return;
    }
    // A press without a drag clears the selection.
    if (!isMinimumDrag(from, to, g.ticks_per_beat)) { onRangeSelect(null); return; }
    const edges = collectNoteBoundaries(g.onsets, g.durations);
    const [startTick, endTick] = [Math.min(from, to), Math.max(from, to)].map(t => snapToNearestBoundary(t, edges, g.ticks_per_beat)) as [number, number];
    onRangeSelect(startTick === endTick ? null : { startTick, endTick });
  };

  // Ctrl/Cmd and the wheel zoom. Not React's onWheel: that one can't stop the page from zooming too.
  const zoom = useRef({ zoomLevel, onZoomChange });
  zoom.current = { zoomLevel, onZoomChange };
  useEffect(() => {
    const el = sheet.current!;
    const wheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoom.current.onZoomChange?.(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom.current.zoomLevel * (e.deltaY < 0 ? 1.2 : 1 / 1.2))));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  const place = useCallback((tick: number) => {
    const beats = tick / g.ticks_per_beat, perBar = g.ticks_per_bar / g.ticks_per_beat;
    return `Bar ${Math.floor(beats / perBar) + 1}, beat ${Number((beats % perBar + 1).toFixed(2))}`;
  }, [g]);

  const keys = (e: React.KeyboardEvent) => {
    const at = cursor ?? 0;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); e.stopPropagation();
      // The first arrow shows the cursor at the start; each one after moves it an eighth note.
      const next = cursor === null ? 0 : Math.max(0, Math.min(total, at + (e.key === 'ArrowLeft' ? -1 : 1) * (g.ticks_per_beat / 2)));
      setCursor(next);
      if (e.shiftKey && !scissorsMode) {
        anchor.current ??= at;
        const [startTick, endTick] = [Math.min(anchor.current, next), Math.max(anchor.current, next)];
        onRangeSelect(startTick === endTick ? null : { startTick, endTick });
        say(`Selected ${place(startTick).toLowerCase()} to ${place(endTick).toLowerCase()}`);
      } else { anchor.current = null; say(place(next)); }
    } else if (e.key === 'Escape') {
      setCursor(null); anchor.current = null;   // the page's own Escape clears the selection, or puts the scissors down
    } else if (scissorsMode && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); e.stopPropagation();
      onBoundaryAdd?.(snapCut(at, false));
      say(`Cut at ${place(snapCut(at, false)).toLowerCase()}`);
    } else if (scissorsMode && (e.key === 'Delete' || e.key === 'Backspace') && boundaries.length) {
      e.preventDefault(); e.stopPropagation();
      const near = boundaries.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
      onBoundaryRemove?.(near);
      say(`Took out the cut at ${place(near).toLowerCase()}`);
    }
  };

  const playing = (isPlaying || playbackTime > 0) ? playbackTime * (clip.bpm / 60) * g.ticks_per_beat : null;
  const shown = drag?.kind === 'range' ? { startTick: Math.min(drag.from, drag.to), endTick: Math.max(drag.from, drag.to) } : selectionRange;
  const uniqueNotes = useMemo(() => [...new Set(clip.harmonic.pitches)].sort((a, b) => a - b).map(noteName).join(', '), [clip.harmonic.pitches]);
  const line = (tick: number, cls: string, key?: string | number) => <line key={key} className={cls} x1={x(tick)} x2={x(tick)} y1={0} y2={height} />;

  return (
    <div className="mc-roll" style={{ width }}>
      <Roll notes={notes} chords={chords} beatsPerBar={g.ticks_per_bar / g.ticks_per_beat} lengthBeats={total / g.ticks_per_beat}
        height={height} noteList="hidden" hostProps={{ className: 'mc-roll-notes', style: { width } }} key={width} />
      <svg
        ref={sheet} className={`mc-roll-sheet${scissorsMode ? ' is-cutting' : ''}`} width={width} height={height}
        tabIndex={0} role="application" aria-roledescription="piano roll"
        aria-label={scissorsMode
          ? `Cutting: ${uniqueNotes}. Left and right move the cursor, Enter cuts, Delete takes out the nearest cut, Escape puts the scissors down.`
          : `Notes: ${uniqueNotes || 'none'}. Left and right move the cursor, with Shift they select a stretch, Escape clears it.`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)} onPointerLeave={() => setHover(null)}
        onContextMenu={(e) => { if (scissorsMode) e.preventDefault(); }}
        onKeyDown={keys}
      >
        {shown && <rect className="mc-roll-range" x={x(shown.startTick)} width={Math.max(1, x(shown.endTick) - x(shown.startTick))} y={0.5} height={height - 1} />}
        {boundaries.map((b) => {
          const at = drag?.kind === 'cut' && drag.from === b ? drag.to : b;
          return <g key={b} className="mc-roll-cut">{line(at, '')}<path d={`M${x(at) - 6} 0h12l-6 9z`} /></g>;
        })}
        {scissorsMode && hover !== null && !drag && line(hover, 'mc-roll-hover')}
        {cursor !== null && line(cursor, 'mc-roll-cursor')}
        {playing !== null && playing <= total && line(playing, 'mc-roll-playhead')}
      </svg>
    </div>
  );
}
