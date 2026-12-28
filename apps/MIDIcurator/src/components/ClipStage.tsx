import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Clip, DetectedChord } from '../types/clip';
import type { PlaybackState } from '../lib/playback';
import type { TickRange } from '../lib/piano-roll';
import { IN_PLUGIN } from '../lib/juce-bridge';
import { parseChordSymbol } from '../lib/chord-parser';
import { getEffectiveBarChords } from '../lib/gesture';
import { clipTicks } from '../lib/roll-chords';
import { say } from '../lib/frame';
import { PianoRoll } from './PianoRoll';
import { ChordBar } from './ChordBar';
import { LeadsheetBar } from './LeadsheetBar';
import { ChordReadout, type RangeChord } from './ChordReadout';
import { Slider, Toggle, Transport } from './suite';

interface ClipStageProps {
  clip: Clip;
  playbackState: PlaybackState;
  /** In seconds, at the clip's own tempo. */
  playbackTime: number;
  onToggle: () => void;
  onStop: () => void;
  selectionRange: TickRange | null;
  onRangeSelect: (range: TickRange | null) => void;
  rangeChord: RangeChord | null;
  onSetChord: () => void;
  onAdaptChord: (chord: DetectedChord) => void;
  scissorsMode: boolean;
  onScissors: (on: boolean) => void;
  onAddBoundary: (tick: number) => void;
  onRemoveBoundary: (tick: number) => void;
  onMoveBoundary: (fromTick: number, toTick: number) => void;
  /** Cuts the clip where its written chords change; absent without written chords. */
  onSegmentFromLeadsheet?: () => void;
  onLeadsheetBoundaryMove: (barIndex: number, boundaryIndex: number, newBeatPosition: number) => void;
}

/** No bar gets narrower than this: a long clip scrolls sideways in its own frame. */
const MIN_BAR = 48;

/** Hearing and seeing the clip: the transport, the roll, and under it the chords played and the chords written. */
export function ClipStage({
  clip, playbackState, playbackTime, onToggle, onStop, selectionRange, onRangeSelect, rangeChord, onSetChord, onAdaptChord,
  scissorsMode, onScissors, onAddBoundary, onRemoveBoundary, onMoveBoundary, onSegmentFromLeadsheet, onLeadsheetBoundaryMove,
}: ClipStageProps) {
  const g = clip.gesture, playing = playbackState === 'playing';
  const [zoom, setZoom] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  useEffect(() => setZoom(1), [clip.id]);
  useLayoutEffect(() => {
    const el = scroller.current!;
    const measure = () => { if (el.clientWidth > 0) setRoom(el.clientWidth); };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);
  const width = Math.round(Math.max(room, g.num_bars * MIN_BAR) * zoom);

  // Keep the playhead in view.
  const beat = playbackTime * (clip.bpm / 60);
  useEffect(() => {
    const el = scroller.current!;
    if (!playing || width <= room) return;
    const x = ((beat * g.ticks_per_beat) / clipTicks(g)) * width;
    if (x < el.scrollLeft || x > el.scrollLeft + room - 40) el.scrollLeft = x - room / 3;
  }, [beat, playing, width, room, g]);

  const editChord = useCallback((startTick: number, endTick: number, symbol: string) => {
    const parsed = parseChordSymbol(symbol);
    if (!parsed) { say(`“${symbol}” is not a chord the suite can read.`); return; }
    onRangeSelect({ startTick, endTick });
    setTimeout(() => adapt.current(parsed), 0);   // once the selection has reached the page
  }, [onRangeSelect]);
  const adapt = useRef(onAdaptChord);
  adapt.current = onAdaptChord;

  const barChords = getEffectiveBarChords(clip) ?? clip.harmonic.barChords ?? [];
  return (
    <section className="es-card mc-stage" aria-label="Play and look">
      <div className="mc-stagebar">
        <Transport directions={['forward']} clock={null} label="Playback"
          state={{ external: IN_PLUGIN, clockRunning: playing, userPaused: IN_PLUGIN && playbackState === 'stopped', started: 0 }}
          position={playbackState === 'stopped' ? null : beat} beatsPerBar={g.ticks_per_bar / g.ticks_per_beat} onToggle={onToggle} />
        {!IN_PLUGIN && <button type="button" className="es-btn" disabled={playbackState === 'stopped'} onClick={onStop}>Back to the start</button>}
        <Slider label="Zoom" hostProps={{ className: 'mc-zoom', title: 'Ctrl or Cmd and the wheel zoom too.' }} compact
          min={1} max={10} curve="exp" value={zoom} default={1} format={(v) => `${Math.round(v * 100)}%`}
          parse={(t) => { const n = Number.parseFloat(t); return Number.isFinite(n) ? n / 100 : null; }} onChange={setZoom} />
        <Toggle label="Scissors" pressed={scissorsMode} onChange={onScissors} />
        {onSegmentFromLeadsheet && <button type="button" className="es-btn" onClick={onSegmentFromLeadsheet}>Cut at the written chords</button>}
      </div>
      {scissorsMode && <p className="es-note">Press the roll to cut the clip there, press a cut to take it out, or drag it. Each segment gets its own chord.</p>}
      <div ref={scroller} className="mc-scroll">
        {width > 0 && <>
          <PianoRoll clip={clip} width={width} playbackTime={playbackTime} isPlaying={playing} zoomLevel={zoom} onZoomChange={setZoom}
            selectionRange={selectionRange} onRangeSelect={onRangeSelect} scissorsMode={scissorsMode} boundaries={clip.segmentation?.boundaries ?? []}
            onBoundaryAdd={onAddBoundary} onBoundaryRemove={onRemoveBoundary} onBoundaryMove={onMoveBoundary} />
          <ChordBar clip={clip} barChords={barChords} width={width} selectionRange={selectionRange}
            onSegmentClick={(startTick, endTick) => onRangeSelect({ startTick, endTick })} onChordEdit={editChord} />
          <LeadsheetBar clip={clip} width={width} onBoundaryMove={onLeadsheetBoundaryMove} />
        </>}
      </div>
      <ChordReadout clip={clip} playbackTime={playbackTime} isPlaying={playing} range={rangeChord} onSetChord={onSetChord} onAdapt={onAdaptChord} />
    </section>
  );
}
