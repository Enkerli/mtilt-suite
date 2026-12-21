import { describe, expect, it } from "vitest";
import { contourLine, contourWords, followContour, qurveAt, qurveValues } from "./contour.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { playScoreLines, readScoreModel } from "./scoremodel.js";

const qurve = (values: number[]) => ({ envelope: "enkerli-library-item", kind: "qurve", format: "drawnqurve-qurve", title: "q", payload: { values } });
const ramp = (f: (x: number) => number) => Array.from({ length: 256 }, (_, i) => Math.round(f(i / 255) * 1e4) / 1e4);

describe("shape the line: a DrawnQurve qurve as a contour (docs/ECOSYSTEM.md, direction D)", () => {
  it("reads a qurve's values, clamped, and refuses anything else", () => {
    expect(qurveValues(qurve([0, 0.5, 2, -1]))).toEqual([0, 0.5, 1, 0]);
    expect(qurveValues(qurve([0.3]))).toBeNull();
    expect(qurveValues({ ...qurve([0, 1]), kind: "pattern" })).toBeNull();
    expect(qurveValues(null)).toBeNull();
    expect(qurveAt([0, 1], 0.25)).toBeCloseTo(0.25);
  });

  it("lays one pass of the shape over every pass, in the model's ticks", () => {
    const line = contourLine([0, 1], { bars: 2, rounds: 2, beats: 4, ticks: 12, center: 72, range: 12 });
    expect(line).toHaveLength(32);
    expect(line[0]).toEqual({ on: 0, pitch: 66 });
    expect(line[15]).toEqual({ on: 90, pitch: 78 });
    expect(line[16]).toEqual({ on: 96, pitch: 66 });
    expect(followContour(line)).toEqual({ morph: { a: line, b: line, amount: 0 } });
    expect(followContour([])).toEqual({});
  });

  it("says the shape in a few words", () => {
    expect(contourWords(ramp((x) => x))).toBe("rises");
    expect(contourWords(ramp((x) => 1 - x))).toBe("falls");
    expect(contourWords(ramp((x) => Math.sin(Math.PI * x)))).toBe("an arch");
    expect(contourWords(ramp((x) => 1 - Math.sin(Math.PI * x)))).toBe("a dip");
    expect(contourWords(ramp((x) => 0.5 + 0.4 * Math.sin(6 * Math.PI * x)))).toBe("a wave");
    expect(contourWords(ramp(() => 0.5))).toBe("flat");
  });

  it("leads a line from the scores up or down, without touching the model (the tiny fixture model)", () => {
    const m = readScoreModel(JSON.parse(readFileSync(join(__dirname, "fixtures/score-lines-tiny.json"), "utf8")));
    const base = { progression: "C | F | G | C", bars: 4, mode: "melody" as const };
    const center = m.spec.center.melody ?? 72;
    const lean = (f: (x: number) => number) => {
      let gap = 0;
      for (let seed = 1; seed <= 6; seed++) {
        const r = playScoreLines(m, { ...base, seed, ...followContour(contourLine(ramp(f), { bars: 4, beats: 4, ticks: m.spec.ticks, center, range: 12 })) });
        const half = Math.floor(r.line.length / 2);
        const avg = (xs: typeof r.line) => xs.reduce((a, x) => a + x.pitch, 0) / Math.max(1, xs.length);
        gap += avg(r.line.slice(half)) - avg(r.line.slice(0, half));
      }
      return gap / 6;
    };
    expect(lean((x) => x)).toBeGreaterThan(2);
    expect(lean((x) => 1 - x)).toBeLessThan(-2);
  });
});
