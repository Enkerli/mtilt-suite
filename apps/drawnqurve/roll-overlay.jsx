// ── Piano-roll overlay ───────────────────────────────────────
// Renders recorded MIDI note events as translucent horizontal bars,
// using the lane's range to determine Y mapping — matching the curve canvas.
// Acts as onion skin when the user draws a new curve over a recorded pattern.
//
// Live preview: when liveRecRef + isRecording are provided, also renders
// in-progress notes (both completed and still-held) in real time at 100 ms
// resolution, before eventsToQurve runs at stop.
export function PianoRollOverlay({ lane, w, h, liveRecRef, isRecording, liveRecTick }) {
  if (!lane) return null;
  const lo    = Math.round(lane.rangeMin * 127);
  const hi    = Math.round(lane.rangeMax * 127);
  const span  = Math.max(1, hi - lo);
  const rowH  = Math.max(3, Math.min(14, h / span));
  const color = lane.color || '#888';
  const noteToY = (note) => h * (1 - (note - lo) / span);

  // Committed notes from previous recording (onion skin)
  const committed = lane.midiNotes ?? [];

  // Live notes during active recording — read directly from mutable ref
  // so we avoid a full state copy for every 100 ms tick.
  const liveNotes = [];
  if (isRecording && liveRecRef?.current) {
    const live = liveRecRef.current;
    const now  = performance.now();
    // We need the recording start time to convert ms → seconds.
    // It's stored on eventsRef (via rec.startMs) but we can derive it from
    // done notes' tStart values, or just use the first entry's tStart.
    // Simpler: accept that we don't know startMs here and render durations
    // as-is using the done list (tStart/tEnd) and active notes clipped to 1.
    // We use tEnd - tStart proportional to loopSec — but we don't have loopSec here.
    // So we skip the fraction conversion for live notes and instead render them
    // relative to the MAXIMUM observed tEnd (or a rolling window).
    // NOTE: for the live preview we render positions using normalised t-values
    // capped to [0,1], which are pre-computed in stopRecording anyway.
    // For simplicity, we just show completed notes with tStart/tEnd as fractions
    // assuming a 1-second loop — this gives a relative picture, not exact.
    // The PianoRoll is just feedback; the real output comes from eventsToQurve.
    live.done.forEach(n => {
      liveNotes.push({ note: n.note, vel: n.vel, start: n.tStart, end: n.tEnd });
    });
    const maxT = Math.max(1, ...live.done.map(n => n.tEnd ?? 0),
                          ...Object.values(live.active).map(n => n.tStart));
    Object.entries(live.active).forEach(([noteStr, { vel, tStart }]) => {
      liveNotes.push({ note: parseInt(noteStr), vel, start: tStart, end: maxT });
    });
    // Suppress the liveRecTick dependency warning — we want re-renders on tick
    void liveRecTick;
  }

  if (!committed.length && !liveNotes.length) return null;

  // Scale factor: committed notes are already in [0,1] fractions.
  // Live notes are in seconds; normalise by the max time seen.
  const liveMax = liveNotes.length
    ? Math.max(1, ...liveNotes.map(n => n.end ?? n.start)) : 1;

  return (
    <svg width={w} height={h} style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2,
    }}>
      {/* Committed (onion skin) */}
      {committed.map((n, i) => (
        <rect key={`c${i}`}
          x={n.start * w}
          y={noteToY(n.note) - rowH / 2}
          width={Math.max(3, (n.end - n.start) * w)}
          height={rowH}
          fill={color}
          opacity={(n.vel / 127) * 0.28}
          rx={2}
        />
      ))}
      {/* Live — brighter while recording */}
      {liveNotes.map((n, i) => (
        <rect key={`l${i}`}
          x={(n.start / liveMax) * w}
          y={noteToY(n.note) - rowH / 2}
          width={Math.max(3, ((n.end - n.start) / liveMax) * w)}
          height={rowH}
          fill={color}
          opacity={Math.min(0.80, (n.vel / 127) * 0.65)}
          rx={2}
        />
      ))}
    </svg>
  );
}
