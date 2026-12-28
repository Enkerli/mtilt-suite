/**
 * Workspace module model — the non-DOM logic (unit-tested in node): turning a
 * tool manifest into control-surface messages, its settings into groups, and a
 * value into words. @enkerli/protocol builds the messages; the scale of a slider
 * (a cutoff in octaves) is the suite's slider's own.
 */
import { makeParam, makeCommand } from "@enkerli/protocol";

/**
 * A piece's settings in groups of a size to look at. A manifest has no groups of its own, but its names do: three or
 * more that begin with the same word ("Vowel", "Transient") are a group of that name, and the rest are Main.
 */
export function groupParams(params) {
  const first = (p) => p.label.split(" ")[0];
  const count = params.reduce((m, p) => m.set(first(p), (m.get(first(p)) ?? 0) + 1), new Map());
  const groups = new Map();
  for (const p of params) {
    const title = count.get(first(p)) >= 3 ? first(p) : "Main";
    groups.set(title, [...(groups.get(title) ?? []), p]);
  }
  return [...groups].map(([title, list]) => ({ title, params: list }));
}

/** A `param` set message from a control-surface knob (sender defaults to the workspace's "external"). */
export function paramSet(from, app, id, value) {
  return makeParam(from, { mode: "set", id, value }, { to: app });
}
/** A `command` message from a control-surface button. */
export function commandInvoke(from, app, name, args) {
  return makeCommand(from, { name, ...(args ? { args } : {}) }, { to: app });
}

/** Human-readable value for a param, by unit — the readout under a knob. */
export function formatValue(spec, value) {
  switch (spec.unit) {
    case "hz": return value >= 1000 ? (value / 1000).toFixed(2) + " kHz" : Math.round(value) + " Hz";
    case "bpm": return Math.round(value) + " bpm";
    case "ms": return Math.round(value) + " ms";
    case "cents": return (value > 0 ? "+" : "") + Math.round(value) + " ¢";
    case "count": return String(Math.round(value));
    case "percent": return Math.round(value) + " %";
    case "ratio": return value.toFixed(3);
    case "bool": return value >= 0.5 ? "on" : "off";
    default: return String(value);
  }
}
