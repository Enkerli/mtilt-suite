// SPDX-License-Identifier: CC0-1.0
/**
 * Morphing presets: within one engine, across engines, and among several.
 *
 * Within one engine, a morph glides every setting from one preset to the
 * other in its 0–1 place (so a cutoff glides as the ear hears it, on a log
 * scale), and switches the settings that can't be halfway (an FM algorithm,
 * a material) at the middle.
 *
 * Across engines there is no shared setting to glide, so the morph builds a
 * bridge: the matcher finds the second engine's settings that sound most like
 * the first preset. The first half of the morph crossfades from the first
 * preset to its look-alike on the other engine (they sound alike, so the
 * seam is small); the second half glides the look-alike's settings to the
 * second preset. A plucked string can become a bowed glass this way, without
 * a jump where the engines change.
 *
 * Among several presets of one engine, `blend` takes weights, as a vector
 * synth blends its four corners; the page's square uses it.
 */
import { Host, fill, fromUnits, toUnits } from "./engine.js";
import { xfade } from "./dsp.js";
import { getEngine } from "./engines/index.js";
import { fitEngine, targetsFromPreset } from "./match.js";
import { inherit, levelGain, makePreset } from "./preset.js";

/** Settings partway (t from 0 to 1) from a to b, both of one engine. */
export function morphParams(engine, a, b, t) {
  const ua = toUnits(engine, fill(engine, a)), ub = toUnits(engine, fill(engine, b));
  const u = engine.params.map((p, i) => (p.morph === "switch" ? (t < 0.5 ? ua[i] : ub[i]) : ua[i] + (ub[i] - ua[i]) * t));
  return fromUnits(engine, u);
}

/** Settings weighted among several presets of one engine (weights need not sum to 1). */
export function blend(engine, presets, weights) {
  const units = presets.map((p) => toUnits(engine, fill(engine, p))), ws = weights.reduce((a, b) => a + b, 0) || 1;
  const heaviest = weights.indexOf(Math.max(...weights));
  const u = engine.params.map((p, i) => (p.morph === "switch" ? units[heaviest][i] : units.reduce((s, uu, k) => s + uu[i] * weights[k], 0) / ws));
  return fromUnits(engine, u);
}

/** The second engine's settings that sound most like preset a: the bridge of a morph across engines. */
export function bridgeFor(a, toEngineId, { budget = 80, notes = [48, 60, 72], seed = 5, onStep = null } = {}) {
  const ea = getEngine(a.engine), eb = getEngine(toEngineId);
  const targets = targetsFromPreset(ea, a.params, { notes, velocities: [0.75], assets: a.assets });
  const r = fitEngine(eb, targets, { budget, seed, onStep });
  return makePreset({
    engine: eb.id, params: r.params, name: `${a.name} on ${eb.name}`, ...inherit([a]),
    lineage: { op: "bridged", parents: [a.id], note: `matched to ${a.name}` }, fit: { distance: r.distance, parts: r.parts, against: a.id },
  });
}

/** A morph from a to b: the plan a player follows. Same engine: a glide. Different engines: through a bridge. */
export function planMorph(a, b, opts = {}) {
  if (a.engine === b.engine) return { kind: "glide", a, b };
  return { kind: "bridge", a, bridge: bridgeFor(a, b.engine, opts), b };
}

/** What sounds at t along a plan: one or two engines, their settings, and their gains. */
export function stateAt(plan, t) {
  t = Math.max(0, Math.min(1, t));
  // loudness trims glide too (in dB), so a morph doesn't jump in level
  const trim = (x, y, u) => 10 ** (((x.level ?? 0) + ((y.level ?? 0) - (x.level ?? 0)) * u) / 20);
  if (plan.kind === "glide") return [{ engine: plan.a.engine, params: morphParams(getEngine(plan.a.engine), plan.a.params, plan.b.params, t), gain: trim(plan.a, plan.b, t), assets: plan.a.assets }];
  if (t < 0.5) {
    const [ga, gb] = xfade(t * 2);
    return [{ engine: plan.a.engine, params: plan.a.params, gain: ga * levelGain(plan.a), assets: plan.a.assets }, { engine: plan.b.engine, params: plan.bridge.params, gain: gb * levelGain(plan.bridge), assets: plan.b.assets }];
  }
  return [{ engine: plan.b.engine, params: morphParams(getEngine(plan.b.engine), plan.bridge.params, plan.b.params, (t - 0.5) * 2), gain: trim(plan.bridge, plan.b, (t - 0.5) * 2), assets: plan.b.assets }];
}

/** Presets along a plan, for side-by-side listening; across engines, the steps before the middle are bridge blends and are named so. */
export function morphSeries(plan, steps = 5) {
  const out = [];
  for (let i = 0; i < steps; i++) {
    const t = steps === 1 ? 0.5 : i / (steps - 1), st = stateAt(plan, t), main = st.reduce((x, y) => (y.gain > x.gain ? y : x));
    // (the new preset's own trim is measured again by makePreset)
    out.push(makePreset({
      engine: main.engine, params: main.params, name: `${plan.a.name} → ${plan.b.name} ${Math.round(t * 100)}%`,
      ...inherit([plan.a, plan.b]), lineage: { op: "morphed", parents: [plan.a.id, plan.b.id], amount: t, note: st.length > 1 ? "a crossfade of two engines; the preset holds the louder one" : undefined },
    }));
  }
  return out;
}

/**
 * Plays a morph live: one or two hosts, their settings and gains following t.
 * The page moves t with a slider, the mod wheel or breath.
 */
export class MorphPlayer {
  /** make(engine, sampleRate): what plays each engine (a Host by default; the page's player passes a Player). */
  constructor(plan, sampleRate, { voices = 6, make = null } = {}) {
    this.sr = sampleRate; this.plan = plan; this.voices = voices; this.make = make; this.hosts = new Map(); this.t = 0; this.scratch = new Float32Array(128);
    if (make) for (const s of [plan.a, plan.b]) this.host(s.engine, s.assets);
    this.setT(0);
  }
  host(engineId, assets) {
    let h = this.hosts.get(engineId);
    if (!h) {
      h = this.make ? this.make(getEngine(engineId), this.sr) : new Host(getEngine(engineId), this.sr, { voices: this.voices });
      if (assets) h.setAssets(assets); this.hosts.set(engineId, h);
    }
    return h;
  }
  /** MIDI bytes to every engine's player (the caller keeps the mod wheel for the morph's place, if it likes). */
  midi(bytes) { for (const h of this.hosts.values()) h.midi(bytes); }
  setT(t) {
    this.t = t; this.state = stateAt(this.plan, t);
    for (const s of this.state) this.host(s.engine, s.assets).setParams(s.params);
  }
  noteOn(n, v) {
    const seen = new Set();
    for (const s of [this.plan.a, this.plan.b]) if (!seen.has(s.engine)) { seen.add(s.engine); this.host(s.engine, s.assets).noteOn(n, v); }
  }
  noteOff(n) { for (const h of this.hosts.values()) h.noteOff(n); }
  setExpr(k, v) { for (const h of this.hosts.values()) h.setExpr(k, v); }
  render(out, from, to) {
    for (const [id, h] of this.hosts) {
      const s = this.state.find((x) => x.engine === id), g = s ? s.gain : 0;
      if (this.scratch.length < to - from) this.scratch = new Float32Array(to - from);
      const tmp = this.scratch; tmp.fill(0, 0, to - from);
      h.render(tmp, 0, to - from); // keep silent engines running so a note sounds when the morph reaches it
      if (g > 0) for (let i = from; i < to; i++) out[i] += tmp[i - from] * g;
    }
  }
}
