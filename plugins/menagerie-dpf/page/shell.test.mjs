import { describe, it, expect } from "vitest";
import { createShell, workletMessages, wirePreset, unwirePreset, b64ToBytes, bytesToB64 } from "./shell.mjs";

describe("Menagerie's page and its shell", () => {
  it("turns the worklet's messages into the shell's", () => {
    const preset = { engine: "fm", params: { r2: 3 }, level: -2 };
    expect(workletMessages({ preset, drift: null })).toEqual([["menageriePreset", { preset: { ...preset, assets: null }, drift: null }]]);
    expect(workletMessages({ params: { r2: 2 } })).toEqual([["menagerieParams", { params: { r2: 2 } }]]);
    expect(workletMessages({ drift: { width: 0.1, rate: 0.3 } })).toEqual([["menagerieDrift", { drift: { width: 0.1, rate: 0.3 } }]]);
    expect(workletMessages({ t: 0.25 })).toEqual([["menagerieT", { t: 0.25 }]]);
    expect(workletMessages({ plan: { kind: "glide", a: preset, b: preset }, t: 0.5 })[0][0]).toBe("menagerieMorph");
    expect(workletMessages({ plan: { kind: "glide", a: preset, b: preset }, t: 0.5 })).toHaveLength(1);
    expect(workletMessages({ midi: [0x90, 60, 100] })).toEqual([["menagerieMidi", { bytes: [0x90, 60, 100] }]]);
    expect(workletMessages({ schedule: [{ t: 0.5, midi: [0x80, 60, 0] }] })[0][1].events[0]).toEqual({ t: 0.5, bytes: [0x80, 60, 0] });
    expect(workletMessages({ report: true })).toEqual([["menagerieReport", null]]);
    expect(workletMessages({ level: -6 })).toEqual([["menagerieLevel", { db: -6 }]]);
    expect(workletMessages({ stop: true })).toEqual([["menagerieStop", null]]);
    expect(workletMessages({ play: { mode: "legato" } })).toEqual([["menageriePlay", { play: { mode: "legato" } }]]);
    expect(workletMessages({ rig: { mpe: false } })).toEqual([["menagerieRig", { rig: { mpe: false } }]]);
    expect(workletMessages({ tuning: null })).toEqual([["menagerieTuning", { name: "", pitches: null, followMts: true }]]);
    expect(workletMessages({ tuning: { name: "J", pitches: [1], followMts: false } })[0][1]).toEqual({ name: "J", pitches: [1], followMts: false });
  });
  it("sends recordings as base64 and brings them back", () => {
    const data = new Float32Array([0, 0.5, -1, 0.25]);
    const p = { engine: "pcm", params: {}, assets: { samples: [{ data, sampleRate: 22050, root: 60 }] } };
    const wired = wirePreset(p);
    expect(wired.assets.samples[0].data).toBeUndefined();
    expect(typeof wired.assets.samples[0].b64).toBe("string");
    expect(JSON.parse(JSON.stringify(wired)).assets.samples[0].root).toBe(60);
    expect(Array.from(unwirePreset(JSON.parse(JSON.stringify(wired))).assets.samples[0].data)).toEqual([0, 0.5, -1, 0.25]);
  });
  it("asks and matches the answer", async () => {
    const sent = [];
    const bridge = { post: (s) => sent.push(s) };
    const shell = createShell(bridge);
    const p = shell.ask("enkerliLibrarySave", { file: "a.json", text: "{}" }, "enkerliLibrarySaved", (q) => q.file === "a.json");
    bridge.receive("enkerliLibrarySaved", { file: "b.json", ok: true });
    bridge.receive("enkerliLibrarySaved", { file: "a.json", ok: true });
    expect((await p).ok).toBe(true);
    expect(JSON.parse(sent[0].slice(8)).id).toBe("enkerliLibrarySave");
  });
  it("round-trips bytes through base64", () => {
    const b = new Uint8Array([0, 1, 254, 255]);
    expect(Array.from(b64ToBytes(bytesToB64(b)))).toEqual([0, 1, 254, 255]);
  });
});

describe("library file names", () => {
  it("follow the suite's rules, as every shell checks them (packages/library/native/vectors.json)", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const { libraryFileName } = await import("./shell.mjs");
    const v = JSON.parse(readFileSync(join(import.meta.dirname, "../../../packages/library/native/vectors.json"), "utf8"));
    for (const c of v.itemFileNames) expect(libraryFileName(c.title, c.id, "model")).toBe(c.file);
    expect(libraryFileName("", "abc")).toBe("sound-abc.json");
  });
});
