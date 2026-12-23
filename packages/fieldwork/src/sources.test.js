// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { describePath, velocityFromLayer, sourceFields, included, octaveFromPitches, articulationOf } from "./sources.js";
import { routeFor } from "./catalogue.js";

const registry = JSON.parse(readFileSync(new URL("../sources/open-sources.json", import.meta.url), "utf8"));
const vsco = registry.sources.find((s) => s.id === "vsco2ce");
const vcsl = registry.sources.find((s) => s.id === "vcsl");
const akwf = registry.sources.find((s) => s.id === "akwf");

describe("open sources", () => {
  it("every source has an open licence, a place it was read and what it said", () => {
    for (const s of registry.sources) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.evidence).toMatch(/read \d{4}-\d{2}-\d{2}/);
      expect(routeFor({ kind: "audio", title: "x.wav", ...sourceFields(s, "a/b/x.wav"), about: { instrument: "flute" } }).route).toBe("open");
    }
  });
  it("reads instrument, playing style, layer and round robin from a VSCO path", () => {
    const d = describePath(vsco, "Woodwinds/Clarinet/susLong/DCClar_susLong_D5_v3_rr1_sum.wav");
    expect(d).toMatchObject({ instrument: "Clarinet", articulation: "sustain", style: "susLong", layer: 3, roundRobin: 1, note: 74 });
    expect(describePath(vsco, "Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_A3_f.wav")).toMatchObject({ instrument: "Solo Violin", articulation: "vibrato", note: 57 });
  });
  it("reads a deeper VCSL path, and knows a release from a note", () => {
    const d = describePath(vcsl, "Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Releases/Vib/x_C4_vl2_rr1.wav");
    expect(d).toMatchObject({ instrument: "Harmonica-Hohner-Super64", articulation: "release", layer: 2 });
    expect(describePath(vcsl, "Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato/BrettTenor_NV_Main_A#1_vl2_rr1.wav")).toMatchObject({ instrument: "Tenor Saxophone", articulation: "sustain", note: 34 });
  });
  it("takes only AKWF's own waveforms, not the folders named after other synths", () => {
    expect(included(akwf, "AKWF/AKWF_flute/AKWF_flute_0001.wav")).toBe(true);
    expect(included(akwf, "AKWF--Surge/x.wav")).toBe(false);
    expect(describePath(akwf, "AKWF/AKWF_flute/AKWF_flute_0001.wav").instrument).toBe("flute");
  });
  it("guesses velocity from loudness layers, and says so only where there are layers", () => {
    expect(velocityFromLayer(1, [1, 3])).toBe(40);
    expect(velocityFromLayer(3, [1, 2, 3])).toBe(120);
    expect(velocityFromLayer(2, [2])).toBe(90);
    expect(velocityFromLayer(null, [1, 2])).toBe(null);
  });
  it("moves note names by whole octaves only when the pitch heard agrees", () => {
    const heard = (n) => Array.from({ length: 20 }, (_, i) => n + (i % 3) * 0.1);
    expect(octaveFromPitches([{ named: 57, heard: heard(69) }, { named: 60, heard: heard(72) }, { named: 64, heard: heard(76) }])).toBe(12);
    expect(octaveFromPitches([{ named: 57, heard: heard(57) }, { named: 60, heard: heard(60.2) }])).toBe(0);
    expect(octaveFromPitches([{ named: 57, heard: heard(63) }])).toBe(0); // a tritone off isn't an octave
    expect(octaveFromPitches([])).toBe(0);
  });
  it("names playing styles from folder words", () => {
    expect(articulationOf("susNV")).toBe("sustain");
    expect(articulationOf("susvib")).toBe("vibrato");
    expect(articulationOf("Stacc")).toBe("staccato");
    expect(articulationOf("Pizz")).toBe("pizzicato");
    expect(articulationOf("Loud")).toBe(null);
  });
});
