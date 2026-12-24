// takes.mjs on the repository's sample library and takes (docs/excerpts/samples): which takes Practise can
// start from, their MIDI read from the right folder, a practice as a take, and the session store.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { takeChoices, midiOfTake, practicePlan, sessionStore } from "./takes.mjs";
import { lineSmf } from "../../../docs/excerpts/take-library.mjs";

const samples = join(import.meta.dirname, "../../../docs/excerpts/samples");
const items = readdirSync(join(samples, "Library/items")).map((name) => ({ name, text: readFileSync(join(samples, "Library/items", name), "utf8") }));
const listing = { folders: [
  { name: "2026-12-13 18-30-00 Two rings", path: "/T/Twirl/2026-12-13 18-30-00 Two rings", files: ["take.json", "take.mid", "cushion-wet.wav"] },
  { name: "2026-12-13 23-00-00 Take 1", path: "/T/Serpe/2026-12-13 23-00-00 Take 1", files: ["take.json", "take.mid", "state/patterns.json"] },
] };

describe("the takes Practise starts from", () => {
  const choices = takeChoices(items);

  it("lists the takes with notes, newest first, with a few words on each", () => {
    expect(choices.length).toBeGreaterThan(0);
    for (const c of choices) {
      expect(c.label).toBeTruthy();
      expect(typeof c.detail).toBe("string");
    }
    const when = choices.map((c) => c.take.savedAt);
    expect([...when].sort().reverse()).toEqual(when);
  });

  it("reads a take's MIDI from its own folder, through the shell", async () => {
    const twirl = choices.find((c) => c.take.folderName === "2026-12-13 18-30-00 Two rings");
    expect(twirl).toBeTruthy();
    const asked = [];
    const bytes = await midiOfTake(twirl.take, { listing, read: async (p, f) => { asked.push([p, f]); return new Uint8Array([77, 84, 104, 100]); } });
    expect(asked).toEqual([["/T/Twirl/2026-12-13 18-30-00 Two rings", "take.mid"]]);
    expect(String.fromCharCode(...bytes)).toBe("MThd");
  });

  it("says plainly when a take's folder isn't there", async () => {
    const twirl = choices.find((c) => c.take.folderName === "2026-12-13 18-30-00 Two rings");
    await expect(midiOfTake(twirl.take, { listing: { folders: [] }, read: async () => null })).rejects.toThrow("isn't in the takes folders");
  });

  it("takes a line's MIDI from its item, with no folder to read", async () => {
    const smf = lineSmf([{ onset: 0, duration: 480, note: 62, velocity: 90 }], { tpb: 480, bpm: 90, name: "D" });
    const bytes = await midiOfTake({ source: "line", smf });
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe("MThd");
  });
});

describe("a practice kept as a take", () => {
  it("is a private mtilt-take of Practise's, a lane per part", () => {
    const when = new Date(2026, 11, 24, 10, 0, 0);
    const plan = practicePlan(new Uint8Array([77, 84, 104, 100]), "Practice: a melody", ["the line", "you", "the replies"], when);
    expect(plan.piece).toBe("Practise");
    expect(plan.folder).toBe("2026-12-24 10-00-00 Practice - a melody");
    expect(plan.files.map((f) => f.name)).toEqual([`${plan.folder}.mid`, `${plan.folder}.json`]);
    const item = JSON.parse(plan.itemText);
    expect(item.format).toBe("mtilt-take");
    expect(item.app).toBe("practise");
    expect(item.facets).toMatchObject({ piece: "practise", localOnly: true });
    expect(item.payload.take.lanes.map((l) => l.name)).toEqual(["the line", "you", "the replies"]);
    // and the Take Player reads it back as a take of Practise's
    expect(takeChoices([{ name: "p.json", text: plan.itemText }])[0].detail).toContain("Practise");
  });
});

describe("the session store", () => {
  const local = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };

  it("reads what the project kept first, then this computer's", () => {
    const l = local(); l.setItem("tp-practice", "{\"bpm\":70}"); l.setItem("tp-practice-feel", "{\"f\":1}");
    const s = sessionStore({ "tp-practice": "{\"bpm\":96}" }, l, () => {});
    expect(s.getItem("tp-practice")).toBe("{\"bpm\":96}");
    expect(s.getItem("tp-practice-feel")).toBe("{\"f\":1}");
    expect(s.getItem("nothing")).toBe(null);
  });

  it("writes both, and tells the project only of a change", () => {
    const l = local(), told = [];
    const s = sessionStore({}, l, (k, v) => told.push([k, v]));
    s.setItem("tp-practice", "{\"bpm\":84}");
    s.setItem("tp-practice", "{\"bpm\":84}");
    s.setItem("tp-practice", "{\"bpm\":88}");
    expect(l.m.get("tp-practice")).toBe("{\"bpm\":88}");
    expect(told).toEqual([["tp-practice", "{\"bpm\":84}"], ["tp-practice", "{\"bpm\":88}"]]);
    s.removeItem("tp-practice-vocabulary");
    expect(told.at(-1)).toEqual(["tp-practice-vocabulary", ""]);
  });

  it("keeps working with no page storage", () => {
    const told = [];
    const s = sessionStore({}, null, (k, v) => told.push([k, v]));
    s.setItem("tp-practice", "{}");
    expect(s.getItem("tp-practice")).toBe("{}");
    expect(told.length).toBe(1);
  });
});
