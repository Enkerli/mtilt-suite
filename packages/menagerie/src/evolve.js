// SPDX-License-Identifier: CC0-1.0
/**
 * Evolving presets, two ways.
 *
 * Breeding, with you as the ear (interactive evolution, as in Dawkins's
 * Biomorphs and Takagi's surveys of it): a small population, your ratings
 * from one to five stars, and the next generation made from the ones you
 * liked. Children take their settings group by group from one parent or the
 * other (the filter with the filter, the envelope with the envelope), so a
 * child is a plausible mix and not noise, then mutate a little. Parents on
 * different engines meet through a bridge (morph.js): one parent is heard
 * again on the other's engine first.
 *
 * Drifting, while you play: every setting wanders around the preset in its
 * 0–1 place and is pulled back toward it (an Ornstein-Uhlenbeck walk), so a
 * held sound keeps changing without leaving home. Width says how far it may
 * wander, rate how quickly.
 *
 * Ratings weigh as Fieldwork's do (about 0.2× at one star, 1× at three, 2.2×
 * at five), so the same stars mean the same thing across the suite.
 */
import { fill, fromUnits, toUnits } from "./engine.js";
import { Rng, clamp } from "./dsp.js";
import { getEngine } from "./engines/index.js";
import { inherit, makePreset } from "./preset.js";

export const starWeight = (stars) => (stars == null ? 1 : (Math.max(1, Math.min(5, stars)) / 3) ** 1.5); // as Fieldwork's weightOf

/** A preset moved a little: each setting by a normal step of size `amount` in its 0–1 place, choices switched now and then. */
export function mutate(preset, { amount = 0.1, share = 0.5, rng = new Rng(Date.now() & 0xffff), lock = [] } = {}) {
  const e = getEngine(preset.engine), u = toUnits(e, fill(e, preset.params));
  const v = e.params.map((p, i) => {
    if (lock.includes(p.id) || rng.next() > share) return u[i];
    if (p.curve === "int") return rng.next() < amount * 0.6 ? rng.next() : u[i];
    return clamp(u[i] + amount * rng.gauss(), 0, 1);
  });
  return makePreset({ engine: e.id, params: fromUnits(e, v), name: `${preset.name.replace(/ \(varied\)$/, "")} (varied)`, ...inherit([preset]), assets: preset.assets, lineage: { op: "mutated", parents: [preset.id], amount } });
}

/** A child of two presets of one engine: settings group by group from either parent, a few blended, then a small mutation. */
export function crossover(a, b, { rng = new Rng(1), blendShare = 0.3, amount = 0.05 } = {}) {
  const e = getEngine(a.engine);
  if (b.engine !== e.id) throw new Error("crossover needs two presets of one engine; bridge one first");
  const ua = toUnits(e, fill(e, a.params)), ub = toUnits(e, fill(e, b.params));
  const groups = [...new Set(e.params.map((p) => p.group))], from = Object.fromEntries(groups.map((g) => [g, rng.next() < 0.5 ? "a" : "b"]));
  const u = e.params.map((p, i) => {
    if (p.curve !== "int" && rng.next() < blendShare) { const t = rng.next(); return ua[i] + (ub[i] - ua[i]) * t; }
    return from[p.group] === "a" ? ua[i] : ub[i];
  });
  const child = makePreset({ engine: e.id, params: fromUnits(e, u), name: `${a.name} × ${b.name}`, ...inherit([a, b]), assets: a.assets ?? b.assets, lineage: { op: "bred", parents: [a.id, b.id] } });
  return amount > 0 ? { ...mutate(child, { amount, share: 0.3, rng }), name: child.name, lineage: child.lineage } : child;
}

/**
 * The next generation from a rated population.
 * @param {Array<{ preset: object, stars?: number }>} rated
 * @param {{ size?: number, keep?: number, amount?: number, seed?: number, bridge?: (preset, engineId) => object }} opts
 *   `bridge` hears a preset on another engine (morph.js bridgeFor); without it, parents on different engines don't breed.
 */
export function nextGeneration(rated, { size = 8, keep = 2, amount = 0.08, seed = 7, bridge = null } = {}) {
  const rng = new Rng(seed);
  const pool = rated.map((r) => ({ ...r, w: starWeight(r.stars) })).sort((x, y) => y.w - x.w);
  const total = pool.reduce((s, r) => s + r.w, 0);
  const pick = () => { let x = rng.next() * total; for (const r of pool) { x -= r.w; if (x <= 0) return r; } return pool[0]; };
  const out = pool.slice(0, keep).map((r) => r.preset); // the favourites stay, unchanged
  let guard = 0;
  while (out.length < size && guard++ < size * 10) {
    const a = pick(), b = pick();
    let child;
    if (a === b || rng.next() < 0.25) child = mutate(a.preset, { amount: amount * 1.5, rng });
    else if (a.preset.engine === b.preset.engine) child = crossover(a.preset, b.preset, { rng, amount });
    else if (bridge) {
      // the liked parent's engine wins; the other parent is heard on it first
      const [lead, other] = a.w >= b.w ? [a.preset, b.preset] : [b.preset, a.preset];
      child = crossover(lead, bridge(other, lead.engine), { rng, amount });
      child.lineage = { op: "bred", parents: [lead.id, other.id], note: `${other.name} heard on ${getEngine(lead.engine).name} first` };
    } else child = mutate(a.preset, { amount, rng });
    if (!out.some((p) => p.engine === child.engine && unitDistance(p, child) < 0.02)) out.push(child);
  }
  return out;
}

/** How far apart two presets of one engine are, as the mean move in their 0–1 places. */
export function unitDistance(a, b) {
  if (a.engine !== b.engine) return Infinity;
  const e = getEngine(a.engine), ua = toUnits(e, fill(e, a.params)), ub = toUnits(e, fill(e, b.params));
  return ua.reduce((s, v, i) => s + Math.abs(v - ub[i]), 0) / ua.length;
}

/** A held sound that wanders: call `step(seconds)` and get the settings for now. */
export class Drift {
  constructor(preset, { width = 0.08, rate = 0.3, seed = 11, lock = [] } = {}) {
    this.e = getEngine(preset.engine); this.home = toUnits(this.e, fill(this.e, preset.params));
    this.u = this.home.slice(); this.width = width; this.rate = rate; this.rng = new Rng(seed);
    this.free = this.e.params.map((p) => p.curve !== "int" && !lock.includes(p.id) && p.group !== "response");
  }
  step(seconds) {
    const theta = this.rate, s = this.width * Math.sqrt(2 * theta * seconds);
    for (let i = 0; i < this.u.length; i++) {
      if (!this.free[i]) continue;
      this.u[i] = clamp(this.u[i] + theta * (this.home[i] - this.u[i]) * seconds + s * this.rng.gauss(), 0, 1);
    }
    return fromUnits(this.e, this.u);
  }
  /** Move home to where it has wandered: keep what the drift found. */
  settle() { this.home = this.u.slice(); return fromUnits(this.e, this.u); }
}
