/** The suite's own controls, as React components (@enkerli/ui/react-parts), and the shapes this page gives them. */
import { reactParts } from '@enkerli/ui/react-parts';
import { createSlider } from '@enkerli/ui/slider';
import { createRangeSlider } from '@enkerli/ui/range-slider';
import { createSegmented } from '@enkerli/ui/segmented';
import { createTabs } from '@enkerli/ui/tabs';
import { createPcsRing } from '@enkerli/ui/pcs-ring';
import { createPitchGrid } from '@enkerli/ui/pitch-grid';
import { createChordPads } from '@enkerli/ui/chord-pads';

const part = reactParts(React);
export const Slider = part(createSlider);
export const Range = part(createRangeSlider);
export const Tabs = part(createTabs);
export const Ring = part(createPcsRing);
export const PitchGrid = part(createPitchGrid);
export const ChordPads = part(createChordPads);
const Segmented = part(createSegmented);

/** Two to five choices in view. `options`: [value, words] pairs. */
export const Strip = ({ label, options, value, onChange }) => (
  <Segmented label={label} showLabel value={value} onChange={onChange}
    options={options.map(([v, words]) => ({ value: v, label: words }))} />
);

export const Btn = ({ small, quiet, primary, className = '', ...rest }) => (
  <button type="button" {...rest}
    className={['es-btn', small && 'es-small', quiet && 'es-quiet', primary && 'es-primary', className].filter(Boolean).join(' ')} />
);
