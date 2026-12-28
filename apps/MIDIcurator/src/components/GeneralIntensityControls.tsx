import { useMemo } from 'react';
import type { Clip } from '../types/clip';
import { computeIntensityStats, INTENSITY_PRESETS, type IntensityPreset } from '../lib/intensity-synthesis';

interface GeneralIntensityControlsProps { clip: Clip; onSynthesize: (preset: IntensityPreset) => void }

/** Softer with fewer notes, or stronger with more, for any clip. */
export function GeneralIntensityControls({ clip, onSynthesize }: GeneralIntensityControlsProps) {
  const stats = useMemo(() => computeIntensityStats(clip.gesture, clip.harmonic), [clip]);
  return (
    <div className="mc-block">
      <h3>Intensity</h3>
      <p className="es-note">This clip: {stats.noteCount} notes, average velocity {stats.velMean.toFixed(1)}, {stats.onsetDensity.toFixed(2)} onsets a bar. Each button makes a clip.</p>
      <div className="es-row" role="group" aria-label="Make a clip at another intensity">
        {INTENSITY_PRESETS.map(p => (
          <button key={p.label} type="button" className="es-btn" onClick={() => onSynthesize(p)}
            title={`${Math.round(p.noteRatio * 100)}% of the notes, ${Math.round(p.velRatio * 100)}% of the velocity`}>
            {p.noteRatio < 1 ? 'Lighter' : 'Stronger'} {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
