/** The suite's own controls, as React components (@enkerli/ui/react-parts), and the two shapes this page gives them. */
import React from "react";
import { reactParts } from "@enkerli/ui/react-parts";
import { createSlider } from "@enkerli/ui/slider";
import { createSegmented } from "@enkerli/ui/segmented";
import { createToggle } from "@enkerli/ui/toggle";
import { createChordPads } from "@enkerli/ui/chord-pads";
import { createTransport } from "@enkerli/ui/transport";

const part = reactParts(React);
export const Slider = part(createSlider);
export const Toggle = part(createToggle);
export const ChordPads = part(createChordPads);
export const Transport = part(createTransport);
const Segmented = part(createSegmented);

/** Two to five choices in view. `options`: [value, words] pairs. `about`: what the setting does, for a hover. */
export function Strip({ label, options, value, onChange, about }) {
  return (
    <div className="pg-strip" title={about}>
      <Segmented label={label} showLabel value={value} onChange={onChange}
        options={options.map(([v, words]) => ({ value: v, label: words }))} />
    </div>
  );
}

/** A long list, as a menu. `options`: values, or [value, words] pairs. */
export function Menu({ label, options, value, onChange, about }) {
  return (
    <label className="es-field pg-menu" title={about}>
      {label}
      <select className="es-control" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}
      </select>
    </label>
  );
}
