import { describe, it, expect } from "vitest";
import { createShell, voiceMessages, b64ToBytes, bytesToB64 } from "./shell.mjs";

describe("Fieldwork's page and its shell", () => {
  it("turns the voice's messages into the shell's", () => {
    expect(voiceMessages({ midi: [0x90, 60, 100] })).toEqual([["fieldworkMidi", { bytes: [0x90, 60, 100] }]]);
    expect(voiceMessages({ control: ["breath", 0.5] })).toEqual([["fieldworkControl", { name: "breath", value: 0.5 }]]);
    expect(voiceMessages({ schedule: [{ t: 0.5, midi: [0x80, 60, 0] }] })[0][1].events[0]).toEqual({ t: 0.5, bytes: [0x80, 60, 0] });
    expect(voiceMessages({ study: { name: "x" } })[0]).toEqual(["fieldworkStudy", { text: '{"name":"x"}' }]);
    expect(voiceMessages({ stop: true })).toEqual([["fieldworkStop", null]]);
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
