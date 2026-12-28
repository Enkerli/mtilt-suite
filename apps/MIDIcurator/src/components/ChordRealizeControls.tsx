import { useState, useMemo } from 'react';
import type { Clip, DetectedChord } from '../types/clip';
import { parseChordSymbol } from '../lib/chord-parser';

interface ChordRealizeControlsProps {
  clip: Clip;
  /**
   * Called when the user confirms a target chord.
   * `sourceChord` is the resolved source (leadsheet-preferred) so the handler
   * doesn't need to repeat the resolution logic.
   */
  onRealize: (sourceChord: DetectedChord, targetChord: DetectedChord) => void;
}

export function ChordRealizeControls({ clip, onRealize }: ChordRealizeControlsProps) {
  const [targetInput, setTargetInput] = useState('');

  // Prefer the leadsheet's first explicit chord (user-authoritative) over the
  // auto-detected aggregate chord, which can reflect notes from many chord
  // sections and may not match the intended source.
  const sourceChord = useMemo(() => {
    const fromLeadsheet = clip.leadsheet?.bars
      .flatMap(b => b.chords)
      .find(c => c.chord?.qualityKey != null)
      ?.chord ?? null;
    return fromLeadsheet ?? clip.harmonic.detectedChord;
  }, [clip]);

  // Parse the target input
  const parsedTarget = useMemo(
    () => (targetInput.trim() ? parseChordSymbol(targetInput.trim()) : null),
    [targetInput],
  );

  // Requires a known source chord with a quality key to map degrees from
  if (!sourceChord?.qualityKey) return null;

  const wrong = targetInput.trim() !== '' && !parsedTarget;

  function commit() {
    if (parsedTarget) {
      onRealize(sourceChord!, parsedTarget);
      setTargetInput('');
    }
  }

  return (
    <div className="mc-block">
      <h3>On another chord</h3>
      <p className="es-note">Each note keeps what it does in <strong>{sourceChord.symbol}</strong> and moves to the chord you name, as a new clip.</p>
      <div className="es-row">
        <label className="es-field">Chord
          <input type="text" className="es-control mc-chordfield" value={targetInput} placeholder="Fm7" aria-invalid={wrong}
            onChange={e => setTargetInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') commit(); }}
            autoComplete="off" spellCheck={false} />
        </label>
        <button type="button" className="es-btn" disabled={!parsedTarget} onClick={commit}>{parsedTarget ? `Make it on ${parsedTarget.symbol}` : 'Make it'}</button>
        {wrong && <span className="es-note">Not a chord yet. Try Fm7, Bb7 or Abmaj7.</span>}
      </div>
    </div>
  );
}
