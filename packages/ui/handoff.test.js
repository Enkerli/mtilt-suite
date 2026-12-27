// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { stash, receive, offer, sniffKind, PIECES, prune } from "./handoff.js";

const mem = () => {
  const m = new Map();
  return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};

describe("handoffs between pieces", () => {
  it("carries a copy once, to the piece it was meant for", async () => {
    const store = mem();
    const r = stash("menagerie", { from: "trace", kind: "midi", name: "Sax line", filename: "sax.mid", mime: "audio/midi", bytes: new Uint8Array([77, 84, 104, 100]) },
      { store, base: "https://mtilt.ca/apps/trace/" });
    expect(r.ok).toBe(true);
    expect(r.url).toBe(`https://mtilt.ca/apps/menagerie/#handoff=${r.id}`);
    const loc = { hash: `#handoff=${r.id}`, pathname: "/apps/menagerie/", search: "" };
    const got = receive("menagerie", { store, loc, history: null });
    expect(got.fromName).toBe("Trace");
    expect(new Uint8Array(await got.file.arrayBuffer())).toEqual(new Uint8Array([77, 84, 104, 100]));
    expect(receive("menagerie", { store, loc, history: null })).toBeNull();
  });

  it("refuses what the other piece can't read, in words", () => {
    const r = stash("practice", { from: "fieldwork", kind: "fieldwork-study", name: "Air Choir", filename: "a.json", text: "{}" }, { store: mem() });
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/Practice can't read/);
  });

  it("inside a plugin or an app, saves a file named for the piece that reads it", () => {
    const saved = [];
    const r = offer("practice", { from: "trace", kind: "midi", name: "Sax line", filename: "sax.mid", bytes: new Uint8Array([1]) },
      { shell: true, saveFile: (...a) => saved.push(a) });
    expect(r.ok).toBe(true);
    expect(saved[0][0]).toBe("sax.mid");
    expect(r.text).toMatch(/open it in Practice/);
  });

  it("drops offers older than an hour", () => {
    const store = mem();
    stash("menagerie", { from: "trace", kind: "midi", name: "x", filename: "x.mid", text: "" }, { store, now: 0 });
    prune(store, 2 * 3600e3);
    expect(store.length).toBe(0);
  });

  it("tells a study from a preset", () => {
    expect(sniffKind('{"format":"fieldwork-study","formatVersion":1}')).toBe("fieldwork-study");
    expect(sniffKind('{"format":"menagerie-preset","engine":"fm","params":{}}')).toBe("menagerie-preset");
    expect(sniffKind("MThd")).toBe("unknown");
    expect(Object.keys(PIECES)).toEqual(["trace", "fieldwork", "menagerie", "practice", "swoop"]);
  });
});
