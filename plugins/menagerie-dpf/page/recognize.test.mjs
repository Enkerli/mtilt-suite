// SPDX-License-Identifier: CC0-1.0
// What Menagerie makes of a file before it changes anything (apps/menagerie/recognize.mjs).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { recognize, refusal } from "../../../apps/menagerie/recognize.mjs";
import { wrapPreset, makePreset } from "../../../packages/menagerie/src/preset.js";

const root = join(import.meta.dirname, "../../..");
const study = readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8");

describe("recognising a file", () => {
  it("opens a sound file and a sound kept in the library", () => {
    const p = makePreset({ engine: "karplus", params: { t60: 2 }, name: "Nylon, mine" });
    expect(recognize(JSON.stringify(p))).toMatchObject({ ok: true, kind: "menagerie-preset", name: "Nylon, mine" });
    expect(recognize(JSON.stringify(wrapPreset(p))).preset.engine).toBe("karplus");
  });
  it("opens a Fieldwork study, as a file or a library item, as a study sound", () => {
    const r = recognize(study);
    expect(r).toMatchObject({ ok: true, kind: "fieldwork-study", name: "Clair, Air Choir" });
    expect(r.preset.engine).toBe("study");
    const item = { envelope: "enkerli-library-item", kind: "patch", format: "fieldwork-study", payload: JSON.parse(study) };
    expect(recognize(JSON.stringify(item)).preset.assets.study.name).toBe("Clair, Air Choir");
  });
  it("names everything else, and says why a study or a sound can't play", () => {
    expect(recognize(JSON.stringify({ format: "consort-arrangement" }))).toMatchObject({ ok: false, what: "a Consort arrangement" });
    expect(recognize(JSON.stringify({ hello: 1 }))).toMatchObject({ ok: false, kind: "json" });
    expect(recognize("MThd…")).toMatchObject({ ok: false, kind: "unknown" });
    expect(recognize(JSON.stringify({ format: "fieldwork-study", zones: [] }))).toMatchObject({ ok: false, why: "the study has no notes to play from" });
    expect(recognize(JSON.stringify({ format: "menagerie-preset", engine: "nope", params: {} }))).toMatchObject({ ok: false, what: "a Menagerie sound" });
    const r = recognize(JSON.stringify({ format: "vane-preset" }));
    expect(refusal("x.json", r, "Clair: Clearwater")).toBe("x.json is a Vane preset. The sound is still Clair: Clearwater. Menagerie opens its own sound files (.preset.json) and Fieldwork studies.");
  });
});
