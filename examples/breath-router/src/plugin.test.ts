import { afterEach, describe, expect, it, vi } from "vitest";

// plugin.ts picks its shell when it loads, so each case sets the shell up first and loads it afresh.
const g = globalThis as Record<string, unknown>;
afterEach(() => { delete g.__ENKERLI__; delete g.__JUCE__; vi.resetModules(); });

describe("the page inside Flue", () => {
  it("is not in a plugin in a browser", async () => {
    const p = await import("./plugin.ts");
    expect(p.inPlugin).toBe(false);
    p.toPlugin("uiReady");   // nothing to send to, and no error
  });

  it("speaks the suite's DPF wire (window.__ENKERLI__)", async () => {
    const posted: string[] = [];
    const bridge: { post(s: string): void; receive?: (id: string, payload: unknown) => void } = { post: (s) => posted.push(s) };
    g.__ENKERLI__ = bridge;
    const p = await import("./plugin.ts");
    expect(p.inPlugin).toBe(true);

    const configs: unknown[] = [], ticks: unknown[] = [];
    p.fromPlugin("config", (c) => configs.push(c));
    p.fromPlugin("tick", (t) => ticks.push(t));
    p.toPlugin("uiReady");
    p.toPlugin("setConfig", { sourceChannel: 5 });
    expect(posted).toEqual([
      'enkerli {"id":"uiReady","payload":{}}',
      'enkerli {"id":"setConfig","payload":{"sourceChannel":5}}',
    ]);

    bridge.receive!("config", null);
    bridge.receive!("tick", { now: 1, ev: [], fr: [], s: {}, rate: 0 });
    bridge.receive!("nobodyListens", {});
    expect(configs).toEqual([null]);
    expect(ticks).toHaveLength(1);

    p.saveInPlugin("a.csv", "hi");
    expect(JSON.parse(posted[2].slice("enkerli ".length))).toEqual({ id: "enkerliSaveFile", payload: { name: "a.csv", b64: btoa("hi") } });
  });

  it("still speaks the JUCE Flue's (window.__JUCE__.backend)", async () => {
    const sent: [string, unknown][] = [];
    g.__JUCE__ = { backend: { emitEvent: (id: string, p: unknown) => sent.push([id, p]), addEventListener: () => 0 } };
    const p = await import("./plugin.ts");
    expect(p.inPlugin).toBe(true);
    p.toPlugin("reset");
    expect(sent).toEqual([["reset", {}]]);
  });
});
