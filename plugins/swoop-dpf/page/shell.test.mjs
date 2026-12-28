// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { soundMessages, outMessage, createShell } from "./shell.mjs";

describe("Swoop's shell messages", () => {
  it("wraps a part's sound messages for that part", () => {
    const m = soundMessages("pad", { midi: new Uint8Array([0x91, 60, 90]) });
    expect(m).toEqual([["swoopSound", { part: "pad", id: "menagerieMidi", payload: { bytes: [0x91, 60, 90] } }]]);
    const p = soundMessages("lead", { preset: { engine: "fm", params: {} } });
    expect(p[0][1].id).toBe("menageriePreset");
  });
  it("sends MPE out as plain bytes", () => {
    expect(outMessage(new Uint8Array([0xe1, 0, 64]))).toEqual(["swoopOut", { bytes: [0xe1, 0, 64] }]);
  });
  it("posts on the suite's wire", () => {
    const posted = [], bridge = { post: (s) => posted.push(s) };
    createShell(bridge).send("swoopHello");
    expect(posted).toEqual(['enkerli {"id":"swoopHello","payload":null}']);
  });
});
