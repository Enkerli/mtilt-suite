import { useState } from 'react';
import { PROGRESSIONS, VOICING_SHAPES, VOICING_LABELS, KEY_NAMES } from '../lib/progressions';
import type { VoicingShape } from '../lib/progressions';
import { Strip } from './suite';

interface ProgressionGeneratorProps {
  onGenerate: (progressionIndex: number, keyOffset: number, voicing: VoicingShape) => void;
}

/** A clip from nothing: a known progression, in a key, as chords. */
export function ProgressionGenerator({ onGenerate }: ProgressionGeneratorProps) {
  const [progIdx, setProgIdx] = useState(0);
  const [keyOffset, setKeyOffset] = useState(0);
  const [voicing, setVoicing] = useState<VoicingShape>('block');
  const voicings = VOICING_SHAPES.map(v => ({ value: v as string, label: VOICING_LABELS[v] }));
  return (
    <div className="mc-block">
      <p className="es-note">A new clip from a known progression, to work on like any other.</p>
      <div className="es-row">
        <label className="es-field">Progression
          <select className="es-control" value={progIdx} onChange={e => setProgIdx(Number(e.target.value))}>
            {PROGRESSIONS.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}
          </select>
        </label>
        <label className="es-field">Key
          <select className="es-control" value={keyOffset} onChange={e => setKeyOffset(Number(e.target.value))}>
            {KEY_NAMES.map((name, i) => <option key={name} value={i}>{name}</option>)}
          </select>
        </label>
      </div>
      {voicings.length <= 5
        ? <Strip label="Voicing" showLabel options={voicings} value={voicing} onChange={(v) => setVoicing(v as VoicingShape)} />
        : <label className="es-field">Voicing
            <select className="es-control" value={voicing} onChange={e => setVoicing(e.target.value as VoicingShape)}>{voicings.map(v => <option key={v.value} value={v.value}>{v.label}</option>)}</select>
          </label>}
      <div><button type="button" className="es-btn es-primary es-big" onClick={() => onGenerate(progIdx, keyOffset, voicing)}>Make the progression</button></div>
    </div>
  );
}
