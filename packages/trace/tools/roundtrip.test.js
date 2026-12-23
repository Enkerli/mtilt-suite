// SPDX-License-Identifier: CC0-1.0
// The roundtrip (tools/roundtrip.mjs), on one line and two synths: what Trace writes plays back on the suite's
// synths close enough that tracing them again finds the same line.
import { describe, it, expect } from "vitest";
import { scenes, render } from "../src/bench.js";
import { roundtrip } from "./roundtrip.mjs";

describe("roundtrip through suite synths", () => {
  it("sax line: Menagerie FM and Clair play it back within 50 cents almost everywhere", () => {
    const s = scenes().find((x) => x.id === "sax"), r = render(s.ph, s.timbre, s.opts);
    const { out } = roundtrip(r.x, r.sampleRate, { preset: "sax", engines: ["fm"] });
    expect(out["Menagerie FM"].in50).toBeGreaterThan(0.97);
    expect(out["Menagerie FM"].median).toBeLessThan(3);
    expect(out["Clair (MPE)"].in50).toBeGreaterThan(0.95);
    for (const v of Object.values(out)) expect(v.missed).toBeLessThan(0.05);
  }, 120000);
});
