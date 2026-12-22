import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDrumModel, playDrums } from "./drummodel.js";
import { applyPocket, playedOff } from "./pocket.js";

const m = readDrumModel(JSON.parse(readFileSync(join(__dirname, "fixtures/drum-grooves-tiny.json"), "utf8")));

describe("the pocket", () => {
  it("leaves a groove as it is with nothing set", () => {
    const r = playDrums(m, { bars: 2, seed: 5 });
    expect(applyPocket(r, {})).toBe(r);
  });

  it("moves the backbeat late or early, swings the off-sixteenths, and loosens by chance, notes and hits alike", () => {
    const r = playDrums(m, { bars: 2, seed: 5 });
    const back = applyPocket(r, { lay: 1 });
    const i = r.hits.findIndex((x) => x.voice === 1);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(playedOff(back.hits[i]!) - playedOff(r.hits[i]!)).toBeCloseTo(0.3, 2);
    expect(back.loop.notes[i]!.start - r.loop.notes[i]!.start).toBeCloseTo(0.3 * 0.25, 3);
    const k = r.hits.findIndex((x) => x.voice === 0);
    expect(back.loop.notes[k]!.start).toBeCloseTo(r.loop.notes[k]!.start, 6);
    const sw = applyPocket(r, { swing: 1 });
    const odd = r.hits.findIndex((x) => x.step % 2 === 1);
    if (odd >= 0) expect(playedOff(sw.hits[odd]!) - playedOff(r.hits[odd]!)).toBeCloseTo(0.5, 2);
    const a = applyPocket(r, { loose: 1 }), b = applyPocket(r, { loose: 1 });
    expect(a.loop.notes.map((n) => n.start)).toEqual(b.loop.notes.map((n) => n.start)); // the same seed, the same looseness
    expect(a.loop.notes.some((n, j) => Math.abs(n.start - r.loop.notes[j]!.start) > 1e-4)).toBe(true);
    expect(a.loop.notes.every((n) => n.start >= 0)).toBe(true);
  });
});

// ── Laid back that varies, and kinds of swing ───────────────────────────────

import type { DrumHit, DrumResult } from "./drummodel.js";
import { swingRatio, tempoFactor, ratioWords, LEANS, SWING_KINDS } from "./pocket.js";
import { measureSwing, measureGroove } from "./measures.js";

/** Two bars on the grid: hats on every sixteenth, kick on 1 and 3, snare on 2 and 4. */
function grid(bars = 2): DrumResult {
  const hits: DrumHit[] = [];
  for (let s = 0; s < bars * 16; s++) {
    hits.push({ step: s, voice: 2, vel: 0.6, off: 0 });
    if (s % 8 === 0) hits.push({ step: s, voice: 0, vel: 0.8, off: 0 });
    if (s % 8 === 4) hits.push({ step: s, voice: 1, vel: 0.8, off: 0 });
  }
  const tpb = 480;
  const notes = hits.map((x) => ({ pitch: [36, 38, 42][x.voice]!, start: x.step * 0.25 * tpb, dur: 60, vel: Math.round(x.vel * 127) })) as DrumResult["notes"];
  return {
    hits, notes, bars, ticksPerBeat: tpb, meter: { numerator: 4, denominator: 4 },
    loop: { lengthQ: bars * 4, notes: notes.map((n) => ({ start: n.start / tpb, len: 1 / 8, pitch: n.pitch, vel: n.vel, ch: 10 })) },
    settings: { style: "funk", busy: 1, nudge: 0, fillEvery: 4, feel: 1, temperature: 1, seed: 3 },
  };
}
const atOf = (r: DrumResult, step: number, voice: number) => playedOff(r.hits.find((x) => x.step === step && x.voice === voice)!);

describe("swing as a ratio", () => {
  it("maps the setting to a long-short ratio, names it, and narrows it as the tempo rises", () => {
    expect(swingRatio({ swing: 0.5 })).toBeCloseTo(2, 6);
    expect(swingRatio({ swing: 1 })).toBeCloseTo(3, 6);
    expect(ratioWords(2)).toMatch(/triplet/);
    expect(ratioWords(1.5)).toMatch(/quintuplet/);
    expect(ratioWords(4 / 3)).toMatch(/septuplet/);
    expect(tempoFactor(120)).toBeCloseTo(1, 6);
    expect(swingRatio({ swing: 0.5, tempo: true, bpm: 200 })).toBeLessThan(1.6);
    expect(swingRatio({ swing: 0.5, tempo: true, bpm: 80 })).toBeGreaterThan(2);
    expect(LEANS.map((l) => l.id)).toEqual(["backbeat", "ride", "kit"]);
    expect(SWING_KINDS.map((k) => k.id)).toEqual(["even", "layered"]);
  });

  it("swings sixteenths or eighths by warping each pair, and the measure reads the ratio and the level back", () => {
    const r = grid();
    expect(measureSwing(r)).toMatchObject({ ratio: 1, level: 16 });
    const s16 = applyPocket(r, { swing: 0.5 });
    expect(atOf(s16, 1, 2)).toBeCloseTo(1 / 3, 3);          // 2:1 puts the off-sixteenth a third of a sixteenth late
    expect(atOf(s16, 2, 2)).toBeCloseTo(0, 6);
    const m16 = measureSwing(s16)!;
    expect(m16.level).toBe(16);
    expect(m16.ratio).toBeCloseTo(2, 1);
    expect(m16.says).toMatch(/triplet swing.*sixteenths/);
    const s8 = applyPocket(r, { swing: 0.5, level: 8 });
    expect(atOf(s8, 2, 2)).toBeCloseTo(2 / 3, 3);           // the off-eighth two thirds of a sixteenth late
    expect(atOf(s8, 1, 2)).toBeCloseTo(1 / 3, 3);           // the sixteenth inside the long eighth spread in proportion
    expect(atOf(s8, 4, 2)).toBeCloseTo(0, 6);
    const m8 = measureSwing(s8)!;
    expect(m8.level).toBe(8);
    expect(m8.ratio).toBeCloseTo(2, 1);
  });

  it("in 'layered', the ride and hats swing hardest while the kick and snare land late on downbeats and meet them on off-beats", () => {
    const r = grid();
    const p = applyPocket(r, { swing: 1, kind: "layered" });
    expect(atOf(p, 0, 2)).toBeCloseTo(0, 6);                // the hats' downbeat on time
    expect(atOf(p, 0, 0)).toBeGreaterThan(0.05);            // the kick's downbeat late
    expect(atOf(p, 4, 1)).toBeGreaterThan(0.05);            // and the snare's
    expect(atOf(p, 1, 2)).toBeCloseTo(0.5, 3);              // the hats' off-beat at 3:1
    // the late downbeats read as laid back, though the snare sits with the kick
    expect(measureGroove("laid back", p)!.value).toBeGreaterThan(0.55);
  });

  it("doesn't read even swing as a lean", () => {
    const p = applyPocket(grid(), { swing: 0.5 });
    expect(measureGroove("laid back", p)!.value).toBeCloseTo(0.5, 2);
    expect(measureGroove("swung", p)!.value).toBeGreaterThan(0.6);
  });
});

describe("laid back that varies", () => {
  it("leans different parts: the backbeat, the ride ahead with the backbeat behind, or the whole kit", () => {
    const r = grid();
    const back = applyPocket(r, { lay: 1 });
    expect(atOf(back, 4, 1)).toBeCloseTo(0.3, 3);
    expect(atOf(back, 0, 2)).toBeCloseTo(0, 6);
    const ride = applyPocket(r, { lay: 1, lean: "ride" });
    expect(atOf(ride, 4, 1)).toBeCloseTo(0.3, 3);
    expect(atOf(ride, 16, 2)).toBeCloseTo(-0.15, 3);         // (the very first hit can't go before the start)
    expect(atOf(ride, 0, 0)).toBeCloseTo(0, 6);
    const kit = applyPocket(r, { lay: 1, lean: "kit" });
    expect(atOf(kit, 0, 0)).toBeCloseTo(0.3, 3);
    const m = measureGroove("laid back", kit)!;
    expect(m.value).toBeGreaterThan(0.6);
    expect(m.says).toMatch(/kick and cymbals .* behind the beat/);
    expect(measureGroove("laid back", applyPocket(r, { lay: -1 }))!.value).toBeLessThan(0.4);
  });

  it("grows or eases over each phrase", () => {
    const r = grid(4);
    const builds = applyPocket(r, { lay: 1, shape: "builds", phrase: 4 });
    expect(atOf(builds, 3 * 16 + 4, 1)).toBeGreaterThan(atOf(builds, 4, 1) + 0.1);
    const eases = applyPocket(r, { lay: 1, shape: "eases", phrase: 4 });
    expect(atOf(eases, 3 * 16 + 4, 1)).toBeLessThan(atOf(eases, 4, 1) - 0.1);
  });

  it("drifts each part in and out of its lean, bar by bar, the same way for the same seed", () => {
    const r = grid(4);
    const a = applyPocket(r, { drift: 1 }), b = applyPocket(r, { drift: 1 });
    expect(a.hits.map((x) => x.at)).toEqual(b.hits.map((x) => x.at));
    const kickByBar = [1, 2, 3].map((bar) => atOf(a, bar * 16, 0));
    expect(new Set(kickByBar.map((x) => x.toFixed(3))).size).toBeGreaterThan(1);
    expect(kickByBar.every((x) => Math.abs(x) <= 0.08 + 1e-9)).toBe(true);
    // within a bar, one part keeps its place: the wander is slow, not jitter
    expect(atOf(a, 16, 2)).toBeCloseTo(atOf(a, 18, 2), 6);
    // the kick and the hats wander apart
    expect([1, 2, 3].some((bar) => Math.abs(atOf(a, bar * 16, 0) - atOf(a, bar * 16, 2)) > 0.01)).toBe(true);
  });

  it("accents the swung off-beats and the backbeat, softens the downbeats between, and carries it to the notes", () => {
    const r = grid();
    const p = applyPocket(r, { accent: 1 });
    const vel = (res: DrumResult, step: number, voice: number) => res.hits.find((x) => x.step === step && x.voice === voice)!.vel;
    expect(vel(p, 1, 2)).toBeGreaterThan(vel(r, 1, 2));
    expect(vel(p, 2, 2)).toBeLessThan(vel(r, 2, 2));
    expect(vel(p, 0, 2)).toBe(vel(r, 0, 2));
    expect(vel(p, 4, 1)).toBeGreaterThan(vel(r, 4, 1));
    const i = r.hits.findIndex((x) => x.step === 1 && x.voice === 2);
    expect(p.loop.notes[i]!.vel).toBeGreaterThan(r.loop.notes[i]!.vel);
    expect(p.notes[i]!.vel).toBe(p.loop.notes[i]!.vel);
  });
});

describe("the swing measure with a lean", () => {
  it("doesn't read a laid-back snare, ghost notes and all, as swing", () => {
    const r = grid();
    // ghost snare notes on off-sixteenths, then the backbeat laid back all the way
    const ghosts: DrumHit[] = [3, 7, 11, 15, 19, 23, 27, 31].map((step) => ({ step, voice: 1, vel: 0.3, off: 0 }));
    const withGhosts: DrumResult = { ...r, hits: [...r.hits, ...ghosts], notes: [], loop: { ...r.loop, notes: [] } };
    const p = applyPocket(withGhosts, { lay: 1, swing: 1 / 6 });   // 4:3, septuplet
    const m = measureSwing(p)!;
    expect(m.ratio).toBeCloseTo(4 / 3, 1);
    expect(m.says).toMatch(/septuplet/);
  });
});
