import { describe, expect, it } from "vitest";
import { DEFINITIONS, definitionsOf, definitionCoverage } from "./definitions.js";
import { LEXICON, LEX_SOURCES } from "./lexicon.js";

describe("definitions for the lexicon", () => {
  it("covers every term, with sources that exist, and nothing for a term not in the lexicon", () => {
    const ids = new Set(LEXICON.map((t) => t.id));
    for (const t of LEXICON) expect(DEFINITIONS[t.id], t.id).toBeDefined();
    for (const k of Object.keys(DEFINITIONS)) expect(ids.has(k), k).toBe(true);
    const srcs = new Set(LEX_SOURCES.map((s) => s.id));
    for (const [k, v] of Object.entries(DEFINITIONS)) for (const x of v.defs) expect(srcs.has(x.source), `${k}: ${x.source}`).toBe(true);
    expect(definitionsOf("glorpy")).toEqual({ defs: [], status: "ours" });
  });

  it("keeps each status honest", () => {
    for (const [k, v] of Object.entries(DEFINITIONS)) {
      if (v.status === "ours") expect(v.defs.filter((x) => x.source !== "alex"), k).toEqual([]);
      if (v.status === "differ" || v.status === "vague") expect(v.note, `${k} needs a note on how they differ`).toBeTruthy();
      if (v.status === "agree") expect(v.defs.length, k).toBeGreaterThanOrEqual(2);
    }
    const cov = definitionCoverage();
    expect(Object.values(cov).reduce((a, b) => a + b, 0)).toBe(LEXICON.length);
    expect(cov.ours).toBeLessThan(LEXICON.length / 5);
  });
});
