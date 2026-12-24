// SPDX-License-Identifier: CC0-1.0
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ENGINES, SYNTH_ENGINES, engineById } from "./engines/index.js";
import { fill, fromUnit, renderNote, toUnit, toUnits, fromUnits, Host } from "./engine.js";
import { getEngine } from "./engines/index.js";
import { concordance, fitEngine, scorePreset, targetsFromPreset } from "./match.js";
import { inherit, makePreset, wrapPreset, unwrapPreset } from "./preset.js";
import { validateEnvelope, isPresetItem, starWeight as libraryStarWeight } from "@enkerli/library";
import { blend, morphParams, planMorph, stateAt } from "./morph.js";
import { Drift, crossover, mutate, nextGeneration, starWeight } from "./evolve.js";
import { standouts } from "./words.js";
import { Rng } from "./dsp.js";

const study = JSON.parse(readFileSync(new URL("../../fieldwork/examples/clair-air-choir.study.json", import.meta.url), "utf8"));
const level = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };

describe("engines", () => {
  it("every engine and preset plays, finite and audible", () => {
    for (const e of ENGINES) {
      for (const p of [{}, ...Object.values(e.presets)]) {
        const x = renderNote(e, fill(e, p), { note: 57, seconds: 0.5, tail: 0.3, assets: { study } });
        expect(x.every(Number.isFinite), `${e.id} finite`).toBe(true);
        expect(level(x), `${e.id} audible`).toBeGreaterThan(1e-4);
      }
    }
  });
  it("every parameter has a 0–1 place that round-trips", () => {
    for (const e of ENGINES) for (const p of e.params) {
      const v = fromUnit(p, 0.37);
      expect(Math.abs(toUnit(p, v) - 0.37) < (p.curve === "int" ? 0.5 / Math.max(1, p.max - p.min) + 1e-9 : 1e-9), `${e.id}.${p.id}`).toBe(true);
    }
  });
});

describe("matching", () => {
  it("the measure points the right way for a simple engine", () => {
    expect(concordance(engineById.subtractive, { trials: 3 }).spearman).toBeGreaterThan(0.6);
  });
  it("search gets closer to a sound than the engine's defaults", () => {
    const e = engineById.karplus, hidden = fill(e, { bright: 0.2, t60: 1.2, pick: 0.35, hardness: 0.3, body: 0.6, bodyHz: 300 });
    const targets = targetsFromPreset(e, hidden, { notes: [55], velocities: [0.8] });
    const start = scorePreset(e, fill(e), targets).total;
    const r = fitEngine(e, targets, { budget: 40, seed: 2 });
    expect(r.distance).toBeLessThan(start);
  });
});

describe("presets", () => {
  it("open only when every source is open, and private wins in children", () => {
    const open = makePreset({ engine: "fm", params: {}, sources: [{ name: "VSCO flute C4", licence: "CC0-1.0", evidence: "LICENSE read" }] });
    const priv = makePreset({ engine: "fm", params: {}, sources: [{ name: "my take", licence: "NOASSERTION" }] });
    expect(open.route).toBe("open"); expect(open.licence).toBe("CC0-1.0");
    expect(priv.route).toBe("private"); expect(priv.localOnly).toBe(true);
    expect(inherit([open, priv]).route).toBe("private");
    const child = crossover(open, priv, { rng: new Rng(3) });
    expect(child.route).toBe("private");
    expect(wrapPreset(open).provenance.license).toBe("CC0-1.0");
    // A preset item the library accepts, filed as a preset (LIBRARY_SPEC §13), private stays private.
    const item = wrapPreset(priv);
    expect(validateEnvelope(item)).toEqual({ ok: true, errors: [] });
    expect(item.kind).toBe("preset");
    expect(isPresetItem(item)).toBe(true);
    expect(item.facets).toMatchObject({ piece: "menagerie", presetId: priv.id, made: "saved", route: "private", localOnly: true });
    // extra tags and facets (a bred family's), and items written as patches still read
    const kin = wrapPreset(priv, { tags: ["bass"], facets: { family: "f1" } });
    expect(kin.tags).toContain("bass"); expect(kin.facets).toMatchObject({ family: "f1", piece: "menagerie", localOnly: true });
    expect(validateEnvelope(kin).ok).toBe(true);
    expect(unwrapPreset(kin).id).toBe(priv.id);
    expect(unwrapPreset({ ...kin, kind: "patch" }).id).toBe(priv.id);
    expect(unwrapPreset(priv).id).toBe(priv.id);
    expect(unwrapPreset({ ...kin, kind: "clip" })).toBe(null);
    expect(typeof open.level).toBe("number");
  });
  it("says what stands out", () => {
    const p = makePreset({ engine: "subtractive", params: { cutoff: 60, resonance: 0.9 } });
    expect(standouts(p).join(" ")).toMatch(/dark|ringing/);
  });
});

describe("morph and evolve", () => {
  const e = engineById.fm, a = fill(e, e.presets.Bell), b = fill(e, e.presets["FM bass"]);
  it("a morph starts at one preset and ends at the other", () => {
    const u0 = toUnits(e, morphParams(e, a, b, 0)), u1 = toUnits(e, morphParams(e, a, b, 1));
    toUnits(e, a).forEach((v, i) => expect(u0[i]).toBeCloseTo(v, 6));
    toUnits(e, b).forEach((v, i) => expect(u1[i]).toBeCloseTo(v, 6));
    expect(blend(e, [a, b], [1, 0]).r2).toBeCloseTo(a.r2, 6);
  });
  it("a morph across engines crosses through a bridge without silence", () => {
    const pa = makePreset({ engine: "karplus", params: engineById.karplus.presets.Steel, name: "steel" });
    const pb = makePreset({ engine: "modal", params: engineById.modal.presets.Marimba, name: "marimba" });
    const plan = planMorph(pa, pb, { budget: 12, notes: [60] });
    expect(plan.kind).toBe("bridge"); expect(plan.bridge.engine).toBe("modal");
    const mid = stateAt(plan, 0.25); expect(mid.length).toBe(2);
    expect(mid.reduce((s, x) => s + x.gain ** 2, 0)).toBeGreaterThan(0.01);
  });
  it("breeding favours the liked and keeps engines whole", () => {
    expect(starWeight(5)).toBeGreaterThan(starWeight(3)); expect(starWeight(3)).toBeCloseTo(1, 6);
    for (const s of [undefined, 1, 2, 3, 4, 5]) expect(starWeight(s)).toBeCloseTo(libraryStarWeight(s), 9);   // one weighting across the suite
    const pa = makePreset({ engine: "fm", params: a, name: "a" }), pb = makePreset({ engine: "fm", params: b, name: "b" });
    const gen = nextGeneration([{ preset: pa, stars: 5 }, { preset: pb, stars: 1 }], { size: 6, keep: 1, seed: 9 });
    expect(gen[0].id).toBe(pa.id); expect(gen.length).toBe(6);
    expect(gen.every((p) => p.engine === "fm")).toBe(true);
    const m = mutate(pa, { amount: 0.2, rng: new Rng(4) }); expect(m.lineage.parents).toEqual([pa.id]);
  });
  it("drift wanders but stays near home", () => {
    const d = new Drift(makePreset({ engine: "subtractive", params: {} }), { width: 0.05, rate: 0.5 });
    let p; for (let i = 0; i < 400; i++) p = d.step(0.05);
    const home = toUnits(engineById.subtractive, fill(engineById.subtractive)), now = toUnits(engineById.subtractive, p);
    const moved = now.reduce((s, v, i) => s + Math.abs(v - home[i]), 0) / now.length;
    expect(moved).toBeGreaterThan(0.001); expect(moved).toBeLessThan(0.2);
    expect(fromUnits(engineById.subtractive, now).cutoff).toBeGreaterThan(0);
  });
  it("the searchable engines are the ones that need no recording", () => {
    expect(SYNTH_ENGINES.some((x) => x.id === "pcm" || x.id === "study")).toBe(false);
  });
});

describe("MPE", () => {
  it("bends each member channel's note on its own, by more than 2 semitones, plus the master's bend", () => {
    const h = new Host(getEngine("subtractive"), 44100, { voices: 4 });
    for (const d of [[0xb0, 101, 0], [0xb0, 100, 6], [0xb0, 6, 15]]) h.midi(d);
    h.midi([0xe1, 0, 64 + 8]); h.midi([0x91, 60, 100]);   // +8/64 of ±48: +6 semitones
    h.midi([0x92, 64, 100]);
    const on = h.voices.filter((s) => s.v.on);
    expect(on.map((s) => s.ch).sort()).toEqual([1, 2]);
    expect(on.find((s) => s.ch === 1).v.pitch).toBeCloseTo(66, 6);
    expect(on.find((s) => s.ch === 2).v.pitch).toBeCloseTo(64, 6);
    h.midi([0xe0, 0, 64 + 32]);                            // master: +32/64 of ±2 = +1
    expect(on.find((s) => s.ch === 1).v.pitch).toBeCloseTo(67, 6);
    expect(on.find((s) => s.ch === 2).v.pitch).toBeCloseTo(65, 6);
    h.midi([0x81, 60, 0]);
    expect(on.find((s) => s.ch === 1).v.on).toBe(false);
    expect(on.find((s) => s.ch === 2).v.on).toBe(true);
  });
  it("keeps the old behaviour without MPE: any channel's bend reaches every note, ±2 or an RPN's range", () => {
    const h = new Host(getEngine("subtractive"), 44100, { voices: 4 });
    h.midi([0x90, 60, 100]); h.midi([0x93, 64, 100]);
    h.midi([0xe0, 0, 127]);
    for (const s of h.voices.filter((x) => x.v.on)) expect(s.v.bend).toBeCloseTo(2 * 8064 / 8192, 6);
    for (const d of [[0xb0, 101, 0], [0xb0, 100, 0], [0xb0, 6, 12]]) h.midi(d);
    h.midi([0xe0, 0, 96]);
    for (const s of h.voices.filter((x) => x.v.on)) expect(s.v.bend).toBeCloseTo(6, 6);
  });
});
