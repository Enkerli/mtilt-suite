/** The suite's own controls, as React components (@enkerli/ui/react-parts), and the shapes this page gives them. */
import React from 'react';
import { reactParts } from '@enkerli/ui/react-parts';
import { createSlider } from '@enkerli/ui/slider';
import { createSegmented } from '@enkerli/ui/segmented';
import { createToggle } from '@enkerli/ui/toggle';
import { createMeter } from '@enkerli/ui/meter';
import { createTransport } from '@enkerli/ui/transport';

const part = reactParts(React);
export const Slider = part(createSlider);
export const Toggle = part(createToggle);
export const Transport = part(createTransport);
const Segmented = part(createSegmented);
const MeterPart = part(createMeter);

/** Two to five choices in view. `options`: [value, words] pairs. `about`: what the setting does, for a hover. */
export function Strip({ label, options, value, onChange, about }) {
  return (
    <div className="sp-strip" title={about}>
      <Segmented label={label} showLabel value={value} onChange={onChange}
        options={options.map(([v, words]) => ({ value: v, label: words }))} />
    </div>
  );
}

/** A long list, as a menu. `options`: [value, words] pairs. */
export function Menu({ label, options, value, onChange, about }) {
  return (
    <label className="es-field sp-menu" title={about}>
      {label}
      <select className="es-control" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, words]) => <option key={v} value={v}>{words}</option>)}
      </select>
    </label>
  );
}

/** A reading, 0 to 1, shown and never set. `text` is what stands beside the bar and what is read out. */
export function Reading({ label, frac, text }) {
  const say = () => text;
  return <MeterPart label={label} value={Math.max(0, Math.min(1, frac || 0))} min={0} max={1} cc={null} format={say} words={say} />;
}

/** The suite's collapsible panel. */
export function Section({ title, open, children }) {
  return (
    <details className="es-section" open={!!open}>
      <summary>{title}</summary>
      <div className="es-section-body sp-body">{children}</div>
    </details>
  );
}
