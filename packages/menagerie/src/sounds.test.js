// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { ENGINES, getEngine } from "./engines/index.js";
import { builtinSounds, mainControls, MAIN_CONTROLS, KIND_BY_PRESET, SOUND_KINDS, FIRST_SOUND, soundId } from "./sounds.js";

describe("sounds, as a musicker chooses them", () => {
  it("lists every built-in preset that needs no recording, each with a kind", () => {
    const list = builtinSounds();
    const expected = ENGINES.filter((e) => !e.needsSamples && !e.needsStudy).reduce((n, e) => n + Object.keys(e.presets).length, 0);
    expect(list).toHaveLength(expected);
    for (const s of list) {
      expect(SOUND_KINDS).toContain(s.kind);
      expect(KIND_BY_PRESET[`${s.engine}/${s.preset}`]).toBe(s.kind);
      expect(s.id).toBe(soundId(s.engine, s.preset));
      expect(s.name).toBe(`${getEngine(s.engine).name}: ${s.preset}`);
    }
    expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    expect(list.some((s) => s.engine === "pcm" || s.engine === "study")).toBe(false);
  });
  it("says which sounds play with breath", () => {
    const by = Object.fromEntries(builtinSounds().map((s) => [`${s.engine}/${s.preset}`, s]));
    expect(by["waveguide/Clarinet"].breath).toBe(true);
    expect(by["karplus/Nylon"].breath).toBe(false);
  });
  it("gives every engine a few main controls, with words for both ends", () => {
    for (const e of ENGINES) {
      const qs = mainControls(e.id);
      expect(qs.length, e.id).toBeGreaterThanOrEqual(3);
      expect(qs.length).toBeLessThanOrEqual(4);
      expect(qs.map((q) => q.id)).toEqual(MAIN_CONTROLS[e.id].filter((id) => qs.some((q) => q.id === id)));
    }
    expect(mainControls("subtractive").map((q) => q.id)).toEqual(["cutoff", "resonance", "envAmount", "release"]);
  });
  it("opens on a sound that exists", () => {
    expect(getEngine(FIRST_SOUND.engine).presets[FIRST_SOUND.preset]).toBeTruthy();
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FAMILIES, familyOf, studyPreset } from "./sounds.js";

describe("families and studies", () => {
  it("puts Clair's sounds and Fieldwork studies in families of their own, kept sounds under Yours", () => {
    expect(FAMILIES.slice(0, 3)).toEqual(["Yours", "Clair", "Fieldwork studies"]);
    expect(familyOf({ engine: "clair", kind: "Keys" })).toBe("Clair");
    expect(familyOf({ engine: "fm", kind: "Bell" })).toBe("Bell");
    expect(familyOf({ engine: "fm", kind: "Bell", kept: true })).toBe("Yours");
    expect(familyOf({ engine: "study", kept: true })).toBe("Fieldwork studies");
    for (const s of builtinSounds()) expect(FAMILIES).toContain(familyOf(s));
  });
  it("makes a Fieldwork study a sound on the study engine, open as the study is", () => {
    const study = JSON.parse(readFileSync(join(import.meta.dirname, "../../fieldwork/examples/clair-air-choir.study.json"), "utf8"));
    const p = studyPreset(study);
    expect(p).toMatchObject({ format: "menagerie-preset", engine: "study", name: study.name, route: "open" });
    expect(p.assets.study).toBe(study);
    expect(p.sources).toHaveLength(1);
    expect(studyPreset({ envelope: "enkerli-library-item", format: "fieldwork-study", payload: study }).engine).toBe("study");
    expect(() => studyPreset({ format: "fieldwork-study", zones: [] })).toThrow(/no notes/);
    expect(() => studyPreset({ engine: "fm", params: {} })).toThrow(/isn't a Fieldwork study/);
  });
});

describe("the macros, as the plugin gives them to a host", () => {
  it("are MAIN_CONTROLS in order, word for word with the plugin's table (Macro 1 to 4)", () => {
    const core = readFileSync(join(import.meta.dirname, "../../../plugins/menagerie-dpf/core/MenagerieCore.hpp"), "utf8");
    const table = core.slice(core.indexOf("kMacroTable"), core.indexOf("};", core.indexOf("kMacroTable")));
    const rows = [...table.matchAll(/\{ ("[^}]*") \}/g)].map((m) => JSON.parse(`[${m[1]}]`));
    expect(Object.fromEntries(rows.map(([engine, ...ids]) => [engine, ids]))).toEqual(MAIN_CONTROLS);
    expect(rows.map((r) => r[0])).toEqual(ENGINES.map((e) => e.id));
  });
});
