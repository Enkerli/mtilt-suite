/** The suite's own controls, as React components (@enkerli/ui/react-parts), with Consort's words on their values. */
import React from "react";
import { reactParts } from "@enkerli/ui/react-parts";
import { createSlider } from "@enkerli/ui/slider";
import { createRangeSlider } from "@enkerli/ui/range-slider";
import { createSegmented } from "@enkerli/ui/segmented";
import { createToggle } from "@enkerli/ui/toggle";
import { createMeter } from "@enkerli/ui/meter";
import { createChordPads } from "@enkerli/ui/chord-pads";
import { createLeadsheetEditor } from "@enkerli/ui/leadsheet-editor";
import { frameSay } from "./frame.js";

const part = reactParts(React);
const SuiteSlider = part(createSlider), SuiteStrip = part(createSegmented), SuiteToggle = part(createToggle), SuiteRange = part(createRangeSlider);
export const Meter = part(createMeter);
export const ChordPads = part(createChordPads);

/** Tells the layer around a control that it moved (Layer, SettingsPanel.jsx): the shared controls send no change event. */
export const TOUCHED = "consort-touched";
const useTouch = () => {
  const at = React.useRef(null);
  const wrap = (fn) => (...v) => { at.current?.dispatchEvent(new CustomEvent(TOUCHED, { bubbles: true })); fn(...v); };
  return [at, wrap];
};

/**
 * A typed value, read whichever way it is shown: "×1.5", "±12 cents", "plain (0.25)", "off", and "40%" or "400 ms"
 * where the setting itself counts from 0 to 1 or in seconds. Null: it can't be read.
 */
export function readTyped(text, max) {
  if (/^\s*(off|none)\s*$/i.test(text)) return 0;
  const inside = text.match(/\(([^)]*)\)/)?.[1] ?? text;
  const n = parseFloat(inside.replace(",", ".").replace("−", "-").match(/-?\d*\.?\d+/)?.[0] ?? "");
  if (!Number.isFinite(n)) return null;
  if (/%/.test(inside)) return n / 100;
  if (/ms/.test(inside)) return n / 1000;
  return n > max && max <= 1 ? n / 100 : n;
}

/** One continuous setting. `show`: its value in words; `ends`: words for the two ends. */
export function Slider({ label, value, min, max, step, onChange, show = String, title, ends = null }) {
  const [at, wrap] = useTouch();
  return (
    <div className="ar-slider" ref={at} title={title}>
      <SuiteSlider label={label} value={value} min={min} max={max} step={step} ends={ends} compact={!ends}
        format={(v) => String(show(+v.toFixed(4)))} parse={(t) => readTyped(t, max)}
        onChange={wrap((v) => onChange(+v.toFixed(4)))}
        onUnreadable={(t) => frameSay(`“${t}” is not a value for ${label}.`)} />
    </div>
  );
}

/** Two to five choices in view. `options`: [value, words] pairs or { value, label, title }. */
export function Strip({ label, options, value, onChange, showLabel = true, disabled = false, title, className = "" }) {
  const [at, wrap] = useTouch();
  return (
    <div className={`ar-strip ${className}`} ref={at} title={title}>
      <SuiteStrip label={label} showLabel={showLabel} disabled={disabled} value={value} onChange={wrap(onChange)}
        options={options.map((o) => (Array.isArray(o) ? { value: o[0], label: o[1] } : o))} />
    </div>
  );
}

/** One setting, on or off. */
export function Toggle({ label, pressed, onChange, disabled = false, title, className = "", words }) {
  const [at, wrap] = useTouch();
  return (
    <span className={`ar-toggle ${className}`} ref={at} title={title}>
      <SuiteToggle label={label} pressed={!!pressed} disabled={disabled} onChange={wrap(onChange)} {...(words && { words })} />
    </span>
  );
}

/** The bars, chord by chord. The page keeps the text; the editor sends it back at each change. */
export function Chart({ text, tonic, mode, onChange }) {
  const host = React.useRef(null), made = React.useRef(null), change = React.useRef(onChange), sent = React.useRef(text);
  change.current = onChange;
  const key = { tonic, mode };
  React.useEffect(() => {
    const ed = createLeadsheetEditor(host.current, {
      text, key, showKey: false, display: "absolute", onChange: () => { sent.current = ed.getText().trim(); change.current(sent.current); },
    });
    made.current = ed;
    return () => ed.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- made once; the next effect keeps it current
  // Bars from elsewhere (typed, a file, a version), or another key. Its own change comes back as the text it sent.
  React.useEffect(() => {
    if (sent.current !== text || made.current.value.key?.tonic !== tonic || made.current.value.key?.mode !== mode) {
      sent.current = text;
      try { made.current.update({ text, key }); } catch { /* bars half typed: the chart waits for the rest */ }
    }
  }, [text, tonic, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={host} className="ar-chart" />;
}

/** Named choices whose words go "name: what it is": the name on the strip, the rest under it for the one chosen. */
export function NamedStrip({ label, choices, value, onChange, disabled, title }) {
  const said = Object.entries(choices).map(([k, words]) => {
    const [name, ...rest] = words.split(/: | \(/);
    return { value: k, label: name, title: words, about: rest.join(", ").replace(/\)$/, "") };
  });
  const about = said.find((o) => o.value === value)?.about;
  return (
    <div className="ar-named" title={title}>
      <Strip label={label} value={value} onChange={onChange} disabled={disabled} options={said.map(({ about: _, ...o }) => o)} />
      {about && <p className="ar-note">{about}</p>}
    </div>
  );
}

/** Two pitches and the band between them, as note names. */
export function PitchRange({ label, names, low, high, min, max, onChange, noteName }) {
  const [at, wrap] = useTouch();
  const now = React.useRef([low, high]);
  now.current = [low, high];
  const send = wrap((lo, hi) => onChange(lo, hi));
  return (
    <div className="ar-slider ar-range" ref={at}>
      <span className="ar-range-name" aria-hidden="true">{label} <span className="ar-mono">{noteName(low)} to {noteName(high)}</span></span>
      <SuiteRange label={label} names={names} min={min} max={max} step={1} values={[low, high]} steppers={false} readout={(a, b) => `${noteName(a)} to ${noteName(b)}`}
        format={noteName} onChange={(lo, hi) => { if (lo !== now.current[0] || hi !== now.current[1]) send(lo, hi); }} />
    </div>
  );
}
