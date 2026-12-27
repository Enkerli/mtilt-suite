// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { stash, receive, offer, sniffKind, PIECES, prune, shellLibrary, keepFor, waitingFor, takeWaiting, arrivals, handoffFileName, HANDOFF_FORMAT } from "./handoff.js";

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
    expect(Object.keys(PIECES)).toEqual(["trace", "fieldwork", "lab", "menagerie", "practice", "swoop"]);
  });
});

// A library as the DPF shells keep it (LibraryMessages.hpp), in memory: save never replaces, change merges facets.
function memLibrary() {
  const files = new Map();
  return {
    files,
    async save(file, text) { if (files.has(file)) return { file, ok: false, error: "exists" }; files.set(file, JSON.parse(text)); return { file, ok: true }; },
    async list({ formats } = {}) {
      return { items: [...files.entries()].filter(([, e]) => !formats || formats.includes(e.format))
        .map(([file, e]) => ({ file, id: e.id, kind: e.kind, format: e.format, title: e.title, savedAt: e.savedAt, app: e.app, facets: e.facets }))
        .sort((a, b) => b.savedAt.localeCompare(a.savedAt)) };
    },
    async load(file) { const e = files.get(file); return e ? { file, text: JSON.stringify(e) } : { file, error: "not found" }; },
    async change({ items, facets }) {
      for (const e of files.values()) if (items.includes(e.id)) e.facets = { ...e.facets, ...facets };
      return { ok: true, items };
    },
  };
}
const frameStub = () => { const f = { said: [], confirms: [], say: (t) => f.said.push(t), confirm: (t, a) => f.confirms.push({ t, a }) }; return f; };

describe("handoffs in a plugin or an app: through the suite library (decision 16)", () => {
  const line = { from: "trace", kind: "midi", name: "Sax line", detail: "MPE MIDI", filename: "sax.mid", mime: "audio/midi", bytes: new Uint8Array([77, 84, 104, 100]) };

  it("keeps the copy in the library for the other piece instead of saving a file", async () => {
    const library = memLibrary(), saved = [];
    const r = await offer("menagerie", line, { shell: true, library, saveFile: (...a) => saved.push(a) });
    expect(r.ok).toBe(true);
    expect(r.kept).toBe(true);
    expect(r.text).toMatch(/Kept Sax line in the library for Menagerie · Menagerie offers it when it next opens/);
    expect(saved).toEqual([]);
    const [env] = library.files.values();
    expect(env).toMatchObject({ envelope: "enkerli-library-item", format: HANDOFF_FORMAT, kind: "clip", app: "trace",
      facets: { handoffTo: "menagerie", handoffFrom: "trace", carries: "midi", localOnly: true } });
    expect([...library.files.keys()][0]).toMatch(/^sax-line-[A-Za-z0-9]{8}\.json$/);
  });

  it("still saves a file in a shell with no library to reach", () => {
    const saved = [];
    const r = offer("menagerie", line, { shell: true, saveFile: (...a) => saved.push(a) });
    expect(r.saved).toBe(true);
    expect(saved[0][0]).toBe("sax.mid");
  });

  it("refuses what the other piece can't read, keeping nothing", async () => {
    const library = memLibrary();
    const r = await keepFor("trace", line, library);
    expect(r.ok).toBe(false);
    expect(r.text).toBe("Trace can't read midi yet.");
    expect(library.files.size).toBe(0);
  });

  it("says so when the library doesn't take it", async () => {
    const r = await keepFor("menagerie", line, { save: async () => ({ ok: false, error: "the disk is full" }) });
    expect(r).toMatchObject({ ok: false, text: "Couldn't keep Sax line in the library: the disk is full" });
  });

  it("the other piece offers it when it opens, and takes it once", async () => {
    const library = memLibrary();
    await keepFor("menagerie", line, library, { now: new Date("2026-12-27T10:00:00Z") });
    await keepFor("practice", line, library, { now: new Date("2026-12-27T10:01:00Z") });
    expect((await waitingFor("menagerie", library)).length).toBe(1);
    const frame = frameStub(), took = [];
    const list = await arrivals("menagerie", { library, frame, take: (g) => took.push(g) });
    expect(list.length).toBe(1);
    expect(frame.confirms[0].t).toBe("Trace left Sax line for Menagerie in the library");
    expect(frame.confirms[0].a.map((a) => a.label)).toEqual(["Open it", "Not now"]);
    await frame.confirms[0].a[0].run();
    expect(took[0]).toMatchObject({ from: "trace", fromName: "Trace", kind: "midi", name: "Sax line", filename: "sax.mid" });
    expect(new Uint8Array(await took[0].file.arrayBuffer())).toEqual(new Uint8Array([77, 84, 104, 100]));
    expect(await waitingFor("menagerie", library)).toEqual([]);
    // the copy stays in the library, marked taken; Practice's is still waiting
    expect(library.files.size).toBe(2);
    expect((await waitingFor("practice", library)).length).toBe(1);
  });

  it("Not now leaves it waiting for next time", async () => {
    const library = memLibrary();
    await keepFor("practice", line, library);
    const frame = frameStub();
    await arrivals("practice", { library, frame, take: () => {} });
    frame.confirms[0].a[1].run();
    expect((await waitingFor("practice", library)).length).toBe(1);
  });

  it("is quiet when nothing waits or the library can't be reached", async () => {
    const frame = frameStub();
    expect(await arrivals("swoop", { library: memLibrary(), frame, take: () => {} })).toEqual([]);
    expect(await arrivals("swoop", { library: { list: async () => { throw new Error("no answer"); } }, frame, take: () => {} })).toEqual([]);
    expect(frame.confirms).toEqual([]);
  });

  it("asks the shell with the library's own messages", async () => {
    const asked = [];
    const lib = shellLibrary((id, p, answer) => { asked.push([id, answer]); return Promise.resolve({ ok: true }); });
    await lib.save("a-12345678.json", "{}"); await lib.list(); await lib.load("a-12345678.json"); await lib.change({ items: [] });
    expect(asked).toEqual([["enkerliLibrarySave", "enkerliLibrarySaved"], ["enkerliLibraryList", "enkerliLibrary"],
      ["enkerliLibraryLoad", "enkerliLibraryItem"], ["enkerliLibraryChange", "enkerliLibraryChanged"]]);
    expect(handoffFileName({ title: "Air Choir · étude", id: "ab-cd-ef-12-34" })).toBe("air-choir-etude-abcdef12.json");
  });
});
