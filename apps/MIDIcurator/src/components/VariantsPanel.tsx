import { useState } from 'react';
import type { Clip, DetectedChord } from '../types/clip';
import type { IntensityPreset } from '../lib/intensity-synthesis';
import { DEFAULT_FAMILY, DENSITY_MAX, DENSITY_MIN, familyDensities, times, type FamilyShape } from '../lib/family';
import { VpIntensityControls } from './VpIntensityControls';
import { GeneralIntensityControls } from './GeneralIntensityControls';
import { ChordRealizeControls } from './ChordRealizeControls';
import { RangeSlider, Slider, Strip } from './suite';

interface VariantsPanelProps {
  clip: Clip;
  /** The clip this one was made from, when it is still in the library. */
  sourceClip: Clip | undefined;
  /** How many clips in the library were made from this one. */
  variantCount: number;
  density: number;
  onDensity: (v: number) => void;
  family: FamilyShape;
  onFamily: (f: FamilyShape) => void;
  onMakeOne: () => void;
  onMakeFamily: () => void;
  onDownloadVariants: () => void;
  /** Clips with the same Virtual Pianist source and pattern, at other intensities. */
  vpSiblings: Clip[];
  onIntensity: (target: string) => void;
  onIntensities: (targets: string[]) => void;
  onGeneralIntensity: (preset: IntensityPreset) => void;
  onRealize: (from: DetectedChord, to: DetectedChord) => void;
}

/** Other versions of the clip: thinner or fuller, softer or stronger, or on another chord. Each one is a new clip in the library. */
export function VariantsPanel({
  clip, sourceClip, variantCount, density, onDensity, family, onFamily, onMakeOne, onMakeFamily, onDownloadVariants,
  vpSiblings, onIntensity, onIntensities, onGeneralIntensity, onRealize,
}: VariantsPanelProps) {
  const [make, setMake] = useState<string>('one');
  const n = clip.gesture.onsets.length, densities = familyDensities(family);
  const about = (d: number) => Math.round(n * d);
  return (
    <>
      <VariantOf clip={clip} source={sourceClip} />
      <div className="mc-block">
        <h3>Density</h3>
        <Strip label="Make" showLabel options={[{ value: 'one', label: 'One variant' }, { value: 'family', label: 'A family' }]} value={make} onChange={setMake} />
        {make === 'one' ? <>
          <Slider label="Density" min={DENSITY_MIN} max={DENSITY_MAX} step={0.05} value={density} default={1} ends={['fewer notes', 'more notes']}
            format={times} parse={(t) => { const v = Number.parseFloat(t.replace(/^[×x]/i, '')); return Number.isFinite(v) ? v : null; }} onChange={onDensity} />
          <p className="es-note">About {about(density)} notes, from {n}.</p>
          <div><button type="button" className="es-btn es-primary es-big" onClick={onMakeOne}>Make the variant</button></div>
        </> : <>
          <RangeSlider label="Densities" names={['Fewest notes', 'Most notes']} min={DENSITY_MIN} max={DENSITY_MAX} step={0.05} steppers readout={false}
            values={[family.lo, family.hi]} defaults={[DEFAULT_FAMILY.lo, DEFAULT_FAMILY.hi]} format={times}
            parse={(t) => { const v = Number.parseFloat(t.replace(/^[×x]/i, '')); return Number.isFinite(v) ? v : null; }}
            onChange={(lo, hi) => { if (lo !== family.lo || hi !== family.hi) onFamily({ ...family, lo, hi }); }} />
          <Slider label="How many" min={2} max={9} curve="int" step={1} value={family.count} default={DEFAULT_FAMILY.count} compact onChange={(count) => onFamily({ ...family, count })} />
          <p className="es-note mc-num">{densities.map(times).join('  ')}, about {densities.map(about).join(', ')} notes</p>
          <div><button type="button" className="es-btn es-primary es-big" onClick={onMakeFamily}>Make {densities.length} {densities.length === 1 ? 'variant' : 'variants'}</button></div>
        </>}
      </div>
      {clip.vpMeta
        ? <VpIntensityControls clip={clip} siblings={vpSiblings} onSynthesize={onIntensity} onSynthesizeAll={onIntensities} />
        : <GeneralIntensityControls clip={clip} onSynthesize={onGeneralIntensity} />}
      <ChordRealizeControls clip={clip} onRealize={onRealize} />
      <div><button type="button" className="es-btn" disabled={!variantCount} onClick={onDownloadVariants}>Export this clip's variants, .zip ({variantCount})</button></div>
    </>
  );
}

/** Where a variant came from, kept with the clip even when its source has left the library. */
function VariantOf({ clip, source }: { clip: Clip; source: Clip | undefined }) {
  if (!clip.source && !clip.sourceFilename) return null;
  const density = clip.notes?.match(/density: ([\d.]+)x/)?.[1];
  const from = source?.gesture.onsets.length, now = clip.gesture.onsets.length;
  return (
    <p className="es-note">
      A variant of {source?.filename ?? clip.sourceFilename ?? 'a clip no longer here'}{density ? `, density ×${density}` : ''}
      {from !== undefined ? `, ${now} notes from ${from} (${now >= from ? '+' : '−'}${Math.abs(now - from)})` : ''}.
    </p>
  );
}
