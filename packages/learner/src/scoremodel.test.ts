import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  readScoreModel, looksLikeScoreModel, gruStep, ioiLogits, ivLogits, gateLogits, eventVec, ivCtx, ioiClass,
  playScoreLines, condVec, onsetAllowed,
} from "./scoremodel.js";

// A tiny model train.py made from the made-up pieces of tools/scores/fixture.py: it proves the plumbing, not the music.
const raw = JSON.parse(readFileSync(join(__dirname, "fixtures/score-lines-tiny.json"), "utf8"));
const m = readScoreModel(raw);

describe("the score line model", () => {
  it("reads train.py's file, and the library item around it", () => {
    expect(looksLikeScoreModel(raw)).toBe(true);
    expect(looksLikeScoreModel({ payload: raw })).toBe(true);
    expect(readScoreModel({ envelope: "enkerli-library-item", format: "score-line-model", payload: raw }).hidden).toBe(m.hidden);
    expect(() => readScoreModel({ format: "something else" })).toThrow();
  });

  it("builds the features exactly as train.py does", () => {
    const c = m.check!;
    const { events, num, part, cond } = (c as any).line;
    const s = m.spec;
    const center = s.center[part]!;
    for (let t = 0; t < c.x.length; t++) {
      const [on, p, , r, mask] = events[t];
      let ioiK, ivK, gateK;
      if (t) {
        const prev = events[t - 1];
        ioiK = ioiClass(s, on - prev[0]); ivK = Math.max(-12, Math.min(12, p - prev[1])) + 12;
        const g = Math.min(1, prev[2] / Math.max(1, on - prev[0]));
        gateK = s.gates.reduce((b, x, k) => (Math.abs(x - g) < Math.abs(s.gates[b]! - g) ? k : b), 0);
      } else { ioiK = ioiClass(s, s.ticks); ivK = 12; gateK = s.gates.length - 1; }
      expect(eventVec(s, ioiK, ivK, gateK, on, num, p, r, mask, center, t === 0, cond)).toEqual(c.x[t]);
      const [on2, , , r2, m2] = events[t + 1];
      expect(ivCtx(s, ioiClass(s, on2 - on), on2, num, p, r2, m2)).toEqual(c.ivc[t]);
    }
    expect(condVec(s, 0, 0, 1, 1)).toHaveLength(s.parts.length + s.modes.length + 2 * s.buckets + (s.corpora?.length ?? 0));
  });

  it("runs the network as PyTorch does", () => {
    const c = m.check!;
    let h = new Float64Array(m.hidden);
    for (let t = 0; t < c.x.length; t++) {
      h = gruStep(m, c.x[t]!, h);
      const outs = [ioiLogits(m, h), ivLogits(m, h, c.ivc[t]!), gateLogits(m, h, c.ioi[t]!, c.iv[t]!)];
      outs.forEach((o, k) => {
        const want = c.out[k]![t]!;
        for (let i = 0; i < want.length; i++) expect(o[i]!).toBeCloseTo(want[i]!, 4);
      });
    }
  });

  const base = { progression: "Dm7 | G7 | Cmaj7 | A7", bars: 4, seed: 5 };

  it("plays a line over the chords, the same for the same seed", () => {
    const a = playScoreLines(m, { ...base, mode: "melody" });
    expect(a.loop.lengthQ).toBe(16);
    expect(a.notes.length).toBeGreaterThan(8);
    expect(playScoreLines(m, { ...base, mode: "melody" }).loop).toEqual(a.loop);
    expect(playScoreLines(m, { ...base, mode: "melody", seed: 6 }).loop).not.toEqual(a.loop);
    expect(a.settings).toMatchObject({ part: "melody", key: 1, seed: 5 });   // Dm7 first: minor
    for (const n of a.loop.notes) expect(n.start).toBeLessThan(16);
  });

  it("keeps each part in its register, and holds back repeated notes", () => {
    let reps = 0, pairs = 0;
    for (let seed = 1; seed <= 20; seed++) for (const mode of ["melody", "bass"] as const) {
      const r = playScoreLines(m, { ...base, mode, seed, rounds: 2 });
      const p = r.notes.map((n) => n.pitch);
      const [lo, hi] = mode === "bass" ? [29, 59] : [58, 88];
      for (const x of p) { expect(x).toBeGreaterThanOrEqual(lo - 6); expect(x).toBeLessThanOrEqual(hi + 6); }
      for (let i = 1; i < p.length; i++) { pairs++; if (p[i] === p[i - 1]) reps++; }
    }
    expect(reps / pairs).toBeLessThan(0.05);
  });

  it("refuses drums", () => {
    expect(() => playScoreLines(m, { ...base, mode: "drums" })).toThrow(/over chords/);
  });
});

describe("folk tunes and the beat", () => {
  const base = { progression: "C | F | G7 | C", bars: 4, seed: 2, mode: "melody" as const };

  it("blends from the scores to the folk tunes, and a scores-only model ignores the blend", () => {
    expect(m.spec.corpora).toEqual(["scores", "folk"]);
    const a = playScoreLines(m, { ...base, folk: 0 }), b = playScoreLines(m, { ...base, folk: 1 });
    expect(b.settings.folk).toBe(1);
    expect(a.loop).not.toEqual(b.loop);
    const old = { ...m, spec: { ...m.spec, corpora: undefined } };
    expect(condVec(old.spec, 0, 0, 1, 1, 1)).toHaveLength(m.spec.parts.length + m.spec.modes.length + 2 * m.spec.buckets);
  });

  it("keeps each beat in one subdivision", () => {
    expect(onsetAllowed(m.spec, 0, 3)).toBe(true);
    expect(onsetAllowed(m.spec, 3, 4)).toBe(false);
    expect(onsetAllowed(m.spec, 4, 8)).toBe(true);
    expect(onsetAllowed(m.spec, 8, 9)).toBe(false);
    expect(onsetAllowed(m.spec, 9, 12)).toBe(true);
    expect(onsetAllowed(m.spec, 0, 1)).toBe(false);
    for (let seed = 1; seed <= 30; seed++) {
      const r = playScoreLines(m, { ...base, seed, rounds: 2 });
      const on = r.notes.map((n) => Math.round((n.start * m.spec.ticks) / r.ticksPerBeat));
      for (let i = 1; i < on.length; i++) expect(onsetAllowed(m.spec, on[i - 1]!, on[i]!), `seed ${seed} at ${on[i]}`).toBe(true);
    }
  });
});
