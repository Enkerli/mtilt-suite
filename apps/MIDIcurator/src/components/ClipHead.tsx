import { useEffect, useRef, useState } from 'react';
import type { Clip } from '../types/clip';
import { Slider, TitlePill, Toggle } from './suite';

interface ClipHeadProps {
  clip: Clip;
  /** Down (1) or up (-1) the library's list, as it is filtered and sorted. */
  onStep: (by: 1 | -1) => void;
  onTempo: (bpm: number) => void;
  onFlag: () => void;
  onExport: () => void;
  onDelete: () => void;
}

/** The clip that is open: its name, its neighbours, its facts, and what can be done with the whole of it. */
export function ClipHead({ clip, onStep, onTempo, onFlag, onExport, onDelete }: ClipHeadProps) {
  const g = clip.gesture;
  return (
    <section className="es-card mc-clip" aria-label="The clip">
      <div className="mc-clipname">
        <TitlePill kind="clip" name={clip.filename.replace(/\.midi?$/i, '')} onPrev={() => onStep(-1)} onNext={() => onStep(1)} />
        <p className="mc-facts">
          {g.onsets.length} notes, {g.num_bars} {g.num_bars === 1 ? 'bar' : 'bars'}. Density {g.density.toFixed(2)}, syncopation {g.syncopation_score.toFixed(2)}.
        </p>
      </div>
      <Tempo clip={clip} onTempo={onTempo} />
      <div className="mc-acts">
        <button type="button" className="es-btn" onClick={onExport}>Export MIDI</button>
        <Toggle label="Flag" pressed={!!clip.flagged} onChange={onFlag} />
        <button type="button" className="es-btn" onClick={onDelete}>Delete</button>
      </div>
    </section>
  );
}

/** The tempo written with the clip. A drag shows at once and is kept when it rests, so one gesture is one change. */
function Tempo({ clip, onTempo }: { clip: Clip; onTempo: (bpm: number) => void }) {
  const [bpm, setBpm] = useState(clip.bpm);
  const wait = useRef<ReturnType<typeof setTimeout>>(), save = useRef(onTempo);
  save.current = onTempo;
  useEffect(() => { clearTimeout(wait.current); setBpm(clip.bpm); }, [clip.id, clip.bpm]);
  useEffect(() => () => clearTimeout(wait.current), []);
  return (
    <Slider label="Tempo" hostProps={{ className: 'mc-tempo', title: 'Beats per minute. Change it if the file had it wrong.' }}
      min={Math.min(20, clip.bpm)} max={Math.max(300, clip.bpm)} step={1} curve="int" value={bpm} default={clip.bpm} compact
      format={(v) => `${Math.round(v)} BPM`}
      onChange={(v) => { setBpm(v); clearTimeout(wait.current); wait.current = setTimeout(() => save.current(Math.round(v)), 400); }} />
  );
}
