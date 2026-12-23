// Trace's shell bridge in Node: messages out, answers matched, a recording gathered from its pieces.
import { describe, it, expect } from "vitest";
import { createShell, takeCollector, bytesToB64, b64ToBytes } from "./shell.mjs";

describe("Trace's shell bridge", () => {
  it("sends in the suite's wire format and matches answers", async () => {
    const sent = [], bridge = { post: (s) => sent.push(s) };
    const shell = createShell(bridge);
    const got = shell.ask("traceHello", null, "traceSession");
    expect(sent[0]).toBe('enkerli {"id":"traceHello","payload":null}');
    bridge.receive("traceSession", { takeSeconds: 2 });
    expect((await got).takeSeconds).toBe(2);
  });
  it("round-trips bytes through base64", () => {
    const u = Uint8Array.from({ length: 70000 }, (_, i) => i & 255);
    expect(Array.from(b64ToBytes(bytesToB64(u)))).toEqual(Array.from(u));
  });
  it("gathers a recording sent in pieces, in order", () => {
    const x = Float32Array.from({ length: 25 }, (_, i) => i / 10);
    const piece = (a, b, index, count) => ({ sampleRate: 48000, frames: 25, index, count, b64: bytesToB64(new Uint8Array(x.slice(a, b).buffer)) });
    const c = takeCollector();
    expect(c.add(piece(0, 10, 0, 3))).toBe(null);
    expect(c.add(piece(10, 20, 1, 3))).toBe(null);
    const take = c.add(piece(20, 25, 2, 3));
    expect(take.sampleRate).toBe(48000);
    expect(Array.from(take.channels[0])).toEqual(Array.from(x));
  });
  it("hands back an empty recording as empty", () => {
    expect(takeCollector().add({ sampleRate: 44100, frames: 0, index: 0, count: 1, b64: "" }).channels[0].length).toBe(0);
  });
});
