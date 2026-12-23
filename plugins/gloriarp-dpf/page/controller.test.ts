import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { readSmfNotes } from "@enkerli/midi";
import { looksLikeModel, validateModel } from "@enkerli/accompaniment";
import type { CapturedBar, CapturedNote } from "@enkerli/learner";
import { Controller, REST_SLOT, chordMask, fromBase64, pcsMask, portamentoOf, toBase64 } from "./controller";
import { prettyChordText } from "@enkerli/theory";

const FUNKA = join(__dirname, "../../../funka");
const WEBUI = join(__dirname, "../WebUI/index.html");

function fakeHost() {
  const sent: { id: string; payload: any }[] = [];
  return { sent, send: (id: string, payload?: unknown) => { sent.push({ id, payload }); }, last: (id: string) => [...sent].reverse().find((m) => m.id === id)?.payload };
}

const chordTones = (pitches: number[]): CapturedNote[] => pitches.map((p) => ({ start: 0, len: 4, pitch: p, vel: 80, ch: 16 }));

describe.skipIf(!existsSync(FUNKA))("the GloriArp page", () => {
  // As the plugin sends them: one bar a message, E♭7 held on channel 16.
  const bars = readdirSync(FUNKA).filter((f) => f.endsWith(".mid")).sort().map((f, i) => {
    const smf = readSmfNotes(new Uint8Array(readFileSync(join(FUNKA, f))));
    const tpq = smf.ticksPerBeat;
    return {
      serial: i + 1, index: i, num: 4, den: 4,
      notes: smf.notes.map((n) => ({ start: n.startTick / tpq, len: n.durationTicks / tpq, pitch: n.pitch, vel: n.velocity ?? 96, ch: 1 })),
      chordNotes: chordTones([51, 55, 58, 61]),
    } satisfies CapturedBar & { serial: number };
  });

  it("learns bars as they come, acknowledges them, and sends a loop", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.start();
    expect(h.sent[0]!.id).toBe("uiReady");
    c.receive("gloriarpSession", { settings: {}, ui: null, live: null, pending: [], clip: null });
    c.receive("gloriarpBars", { bars: bars.slice(0, 2) });
    expect(h.last("gloriarpLearned")).toEqual({ upTo: 2 });
    const loop = h.last("gloriarpSetClip");
    expect(loop.lengthQ).toBe(64);                       // 4 bars of 4/4 over Dm7 | G7 | Cmaj7 | A7, 4 times round
    expect(loop.notes.length).toBeGreaterThan(10);
    expect(h.last("gloriarpLive").models.comping.cells.length).toBeGreaterThan(0);
  });

  it("makes a new take once a loop's worth of new bars is learned", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars: bars.slice(0, 1) });
    const clips = () => h.sent.filter((m) => m.id === "gloriarpSetClip").length;
    expect(clips()).toBe(1);
    c.receive("gloriarpBars", { bars: bars.slice(1, 4) });
    expect(clips()).toBe(1);                              // 3 new bars: not yet
    c.receive("gloriarpBars", { bars: bars.slice(4, 5) });
    expect(clips()).toBe(2);                              // the 4th: a new take
  });

  it("names a model from the mode and the time, and New name makes another", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 12, 8, 54);
    c.receive("gloriarpBars", { bars });
    expect(c.modelName()).toBe("Comping 2026-12-12 08:54");
    c.now = () => new Date(2026, 11, 12, 9, 3);
    c.newName();
    expect(c.modelName()).toBe("Comping 2026-12-12 09:03");
    expect(h.last("gloriarpUi").names.comping).toBe("Comping 2026-12-12 09:03");   // kept with the session
    c.setName("  Funkastic comping ");
    expect(c.modelName()).toBe("Funkastic comping");
    c.setMode("bass");
    expect(c.ui.names.comping).toBe("Funkastic comping");            // each mode keeps its own
  });

  it("saves to the suite library under its name, never over another of the same name", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funkastic comping");
    c.receive("enkerliLibrary", { dir: "/lib", items: [{ file: "funkastic-comping-aaaa1111.json", id: "aaaa1111", title: "Funkastic comping", savedAt: "2026-12-12T13:00:00Z" }] });
    c.saveToLibrary();
    const save = h.last("enkerliLibrarySave");
    const item = JSON.parse(save.text);
    expect(item.title).toBe("Funkastic comping 2");
    expect(c.modelName()).toBe("Funkastic comping 2");
    expect(item.kind).toBe("style-model");
    expect(item.app).toBe("gloriarp");
    expect(item.facets).toMatchObject({ mode: "comping", localOnly: true });
    expect(item.payload.kind).toBe("enkerli.learner");
    expect(save.file).toMatch(/^funkastic-comping-2-[A-Za-z0-9]{1,8}\.json$/);
    c.receive("enkerliLibrarySaved", { file: save.file, ok: true });
    expect(c.message).toContain("Funkastic comping 2");

    // Loading it back, as a fresh page would.
    const d = new Controller(fakeHost());
    d.receive("enkerliLibraryItem", { file: save.file, text: save.text });
    expect(d.session.model()?.cells.length).toBe(c.session.model()?.cells.length);
    expect(d.modelName()).toBe("Funkastic comping 2");
    expect(d.message).toContain("Loaded");
  });

  it("changes the loop each time round, repeating only after the rounds asked for", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    const round = (loop: any, r: number) => JSON.stringify(loop.notes.filter((x: CapturedNote) => x.start >= r * 16 && x.start < (r + 1) * 16).map((x: CapturedNote) => [x.pitch, x.start - r * 16]));
    const four = h.last("gloriarpSetClip");
    expect(four.lengthQ).toBe(64);
    expect(round(four, 1)).not.toBe(round(four, 0));
    c.setUi({ rounds: 1 });
    expect(h.last("gloriarpSetClip").lengthQ).toBe(16);
    c.setUi({ rounds: 8, wander: 0.9 });
    expect(h.last("gloriarpSetClip").lengthQ).toBe(128);
    // An old session without these settings gets the defaults.
    const d = new Controller(fakeHost());
    d.receive("gloriarpSession", { settings: {}, ui: { bars: 4, rounds: 3, wander: 7 }, live: null, pending: [], clip: null });
    expect([d.ui.rounds, d.ui.wander]).toEqual([4, 0.5]);
  });

  it("exports a model GloriArp can play, named after it", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funk vamp");
    c.exportStyle();
    const f = h.last("enkerliSaveFile");
    expect(f.name).toBe("funk-vamp.style-model.json");
    const style = JSON.parse(new TextDecoder().decode(fromBase64(f.b64)));
    expect(looksLikeModel(style)).toBe(true);
    expect(validateModel(style).ok).toBe(true);
    expect(style).toMatchObject({ id: "funk-vamp", role: "comping", frame: { symbol: "E♭7" } });
    expect(c.message).toMatch(/GloriArp style/);
    c.setMode("drums");
    c.receive("gloriarpBars", { bars: [{ ...bars[0]!, serial: 99, index: 50 }] });
    c.exportStyle();
    expect(c.message).toMatch(/drum model stays a model/);
  });

  it("exports a model as a named library item, and opens both kinds of file", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funk vamp");
    c.saveModel();
    const f = h.last("enkerliSaveFile");
    expect(f.name).toBe("funk-vamp.json");
    const text = new TextDecoder().decode(fromBase64(f.b64));
    const d = new Controller(fakeHost());
    d.receive("fileOpened", { name: "whatever.json", b64: f.b64 });
    expect(d.modelName()).toBe("Funk vamp");
    // A bare model, as GloriArp saved them before: named after its file.
    const bare = JSON.stringify(JSON.parse(text).payload);
    const e = new Controller(fakeHost());
    e.receive("fileOpened", { name: "learner-comping.json", b64: toBase64(new TextEncoder().encode(bare)) });
    expect(e.session.model()).not.toBeNull();
    expect(e.modelName()).toBe("learner-comping");
  });

  it("names takes after the model, or as you type, and keeps each in the library", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funk vamp");
    expect(c.takeName()).toBe("Funk vamp take 1");
    c.saveTake();
    const save = h.last("enkerliLibrarySave");
    const item = JSON.parse(save.text);
    expect([item.kind, item.format, item.title]).toEqual(["clip", "learner-take", "Funk vamp take 1"]);
    expect(item.facets).toMatchObject({ mode: "comping", source: "learned", model: "Funk vamp", localOnly: true });
    expect(item.payload.notes.length).toBe(c.take!.notes.length);
    expect(String.fromCharCode(...fromBase64(item.payload.smf).slice(0, 4))).toBe("MThd");
    expect(h.last("enkerliSaveFile").name).toBe("funk-vamp-take-1.mid");
    c.receive("enkerliLibrarySaved", { file: save.file, ok: true });
    expect(c.message).toBe("Saved the take “Funk vamp take 1” to the suite library.");
    expect(c.takeName()).toBe("Funk vamp take 2");     // the next save never takes the same name

    c.setTakeName("Ghost notes");
    expect(c.takeName()).toBe("Ghost notes");
    c.saveTake();
    expect(JSON.parse(h.last("enkerliLibrarySave").text).title).toBe("Ghost notes");
    expect(h.last("enkerliSaveFile").name).toBe("ghost-notes.mid");
    c.setTakeName("Ghost notes");
    expect(c.takeName()).toBe("Ghost notes 2");
    c.newTake();                                          // a new take: named after the model again
    expect(c.ui.takeName).toBe("");
    expect(c.libraryModels()).toEqual([]);                // takes aren't models: Load doesn't list them
  });

  it("puts every save in the library: a model once while unchanged, a style linked to it", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funk vamp");
    const all = () => h.sent.filter((m) => m.id === "enkerliLibrarySave").map((m) => JSON.parse(m.payload.text));
    const saves = () => all().filter((s) => s.kind !== "clip");
    const takes = () => all().filter((s) => s.kind === "clip");
    expect(takes()).toHaveLength(1);                      // the first take was kept as it came
    c.saveToLibrary();
    c.saveModel();                                        // unchanged: the file, but no second library item
    expect(saves()).toHaveLength(1);
    const model = saves()[0];
    const file = JSON.parse(new TextDecoder().decode(fromBase64(h.last("enkerliSaveFile").b64)));
    expect(file.id).toBe(model.id);                       // the file and the library item are one item
    expect(c.libraryModels().map((e) => e.title)).toEqual(["Funk vamp"]);

    c.exportStyle();
    const style = saves()[1];
    expect([style.kind, style.format, style.title]).toEqual(["style-model", "gloriarp-style-model", "Funk vamp"]);
    expect(style.provenance.derivedFrom).toEqual([{ id: model.id, role: "model" }]);
    expect(looksLikeModel(style.payload)).toBe(true);
    c.saveTake();
    expect(takes().at(-1).title).toBe("Funk vamp take 1");
    expect(takes().at(-1).provenance.derivedFrom).toEqual([{ id: model.id, role: "model" }]);

    // Once it has learned more, saving writes it again, under a new name.
    c.receive("gloriarpBars", { bars: bars.slice(0, 2).map((b, i) => ({ ...b, serial: 500 + i, index: 500 + i })) });
    c.saveModel();
    expect(saves().at(-1).title).toBe("Funk vamp 2");
    expect(c.libraryModels()).toHaveLength(2);
  });

  it("keeps a model per mode, and restores the whole session", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setMode("bass");
    expect(c.session.model()).toBeNull();
    expect(c.summary()).toMatch(/Nothing learned as bass/);
    c.setMode("comping");
    c.setUi({ progression: "E7#9 | A9", bars: 2 });
    expect(h.last("gloriarpSetClip").lengthQ).toBe(32);   // 2 bars, 4 times round

    const h2 = fakeHost();
    const again = new Controller(h2);
    again.receive("gloriarpSession", { settings: h.last("gloriarpSettings") ?? {}, ui: h.last("gloriarpUi"), live: h.last("gloriarpLive"), pending: [], clip: h.last("gloriarpSetClip") });
    expect(again.session.bars()).toBe(9);
    expect(again.ui.progression).toBe("E7♯9 | A9");
    expect(again.take).not.toBeNull();
    expect(h2.sent.some((m) => m.id === "gloriarpSetClip")).toBe(false);   // the plugin already plays it
  });

  it("follows the chord channel when asked", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars: bars.slice(0, 4) });
    c.setUi({ follow: true, bars: 2 });
    // Two bars of D minor then G7 on the chord channel, with nothing to learn.
    const chordsOnly = [[50, 53, 57, 60], [55, 59, 62, 65]].map((p, i) => ({ serial: 100 + i, index: 50 + i, num: 4, den: 4, notes: [], chordNotes: chordTones(p) }));
    c.receive("gloriarpBars", { bars: chordsOnly });
    expect(c.playingOver()).toMatch(/^D.*\| G/);
    expect(h.last("gloriarpSetClip").lengthQ).toBe(32);   // 2 bars, 4 times round
  });

  it("learns a .mid opened from disk, and saves takes and models as files", () => {
    const h = fakeHost();
    const c = new Controller(h);
    const file = readdirSync(FUNKA).filter((f) => f.endsWith(".mid")).sort()[0]!;
    c.setUi({ learnOver: "E♭7" }, { retake: false });
    c.receive("fileOpened", { name: file, b64: toBase64(new Uint8Array(readFileSync(join(FUNKA, file)))) });
    expect(c.message).toMatch(/^Learned/);
    expect(c.session.bars()).toBe(1);
    c.saveTake();
    const take = h.last("enkerliSaveFile");
    expect(take.name).toMatch(/\.mid$/);
    expect(String.fromCharCode(...fromBase64(take.b64).slice(0, 4))).toBe("MThd");
    c.saveModel();
    const model = h.last("enkerliSaveFile");
    const saved = JSON.parse(new TextDecoder().decode(fromBase64(model.b64)));
    expect(saved.kind).toBe("style-model");          // a library item, the model inside
    expect(saved.payload.mode).toBe("comping");
  });

  it("keeps each new take in the library as it comes, once, and only while asked", () => {
    const h = fakeHost();
    const c = new Controller(h);
    const kept = () => h.sent.filter((m) => m.id === "enkerliLibrarySave").map((m) => JSON.parse(m.payload.text)).filter((s) => s.kind === "clip");
    c.receive("gloriarpBars", { bars: bars.slice(0, 1) });
    expect(kept()).toHaveLength(1);
    c.keepTake();                                          // kept already: nothing new
    expect(kept()).toHaveLength(1);
    expect(c.message).toMatch(/already in the suite library/);
    c.setTakeName("Groove");                               // a new name: kept again, under it
    c.keepTake();
    expect(kept().at(-1).title).toBe("Groove");
    c.receive("gloriarpBars", { bars: bars.slice(1, 5) });  // a loop's worth more: a new take, kept
    expect(kept()).toHaveLength(3);
    expect(new Set(kept().map((t) => t.title)).size).toBe(3);
    c.setUi({ keepTakes: false });
    c.receive("gloriarpBars", { bars: bars.slice(5, 9).map((b, i) => ({ ...b, serial: 300 + i, index: 300 + i })) });
    expect(kept()).toHaveLength(3);
  });

  it("writes chords with ♭ and ♯, however they are typed", () => {
    const c = new Controller(fakeHost());
    c.setUi({ progression: "Bb7 | F#m7b5 | C#maj7", learnOver: "Eb7" });
    expect(c.ui.progression).toBe("B♭7 | F♯m7♭5 | C♯maj7");
    expect(c.ui.learnOver).toBe("E♭7");
  });

  it("plays a GloriArp style from the library over the typed chords", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funk vamp");
    c.saveStyle();
    const item = JSON.parse(h.last("enkerliLibrarySave").text);
    c.saveStyle();                                         // unchanged: no second style
    expect(h.sent.filter((m) => m.id === "enkerliLibrarySave" && JSON.parse(m.payload.text).kind === "style-model" && JSON.parse(m.payload.text).format === "gloriarp-style-model")).toHaveLength(1);

    const h2 = fakeHost();
    const d = new Controller(h2);
    d.receive("enkerliLibrary", { dir: "/lib", items: [{ file: "funk.json", id: item.id, kind: item.kind, format: item.format, title: item.title, savedAt: "" }] });
    expect(d.libraryStyles().map((e) => e.title)).toEqual(["Funk vamp"]);
    d.chooseStyle("funk.json");
    expect(h2.last("enkerliLibraryLoad")).toEqual({ file: "funk.json" });
    d.receive("enkerliLibraryItem", { file: "funk.json", text: JSON.stringify(item) });
    expect(d.ui.source).toBe("style");
    expect(d.ui.style?.title).toBe("Funk vamp");
    const loop = h2.last("gloriarpSetClip");
    expect(loop.notes.length).toBeGreaterThan(10);
    const take = JSON.parse(h2.last("enkerliLibrarySave").text);   // the style's first take, kept as it came
    expect([take.kind, take.title, take.facets.source]).toEqual(["clip", "Funk vamp take 1", "style"]);
    expect(d.takeName()).toBe("Funk vamp take 2");
    expect(d.summary()).toMatch(/Funk vamp/);
    expect(d.message).toMatch(/Playing the GloriArp style/);
  });

  it("opens a style file as the style to play", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpBars", { bars });
    c.setName("Funk vamp");
    c.exportStyle();
    const d = new Controller(fakeHost());
    d.receive("fileOpened", { name: "funk-vamp.style-model.json", b64: h.last("enkerliSaveFile").b64 });
    expect(d.ui.source).toBe("style");
    expect(d.take).not.toBeNull();
    expect(d.session.model()).toBeNull();                 // a style isn't learned from: it's played
  });

  it("plays drums on channel 10 unless told otherwise", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.setMode("drums");
    c.receive("gloriarpBars", { bars: bars.slice(0, 2).map((b) => ({ ...b, notes: b.notes.map((n) => ({ ...n, pitch: 36 + (n.pitch % 12), ch: 1 })) })) });
    const chans = () => new Set(h.last("gloriarpSetClip").notes.map((n: CapturedNote) => n.ch));
    expect([...chans()]).toEqual([10]);
    c.setUi({ outChannel: 3 });
    expect([...chans()]).toEqual([3]);
  });

  it("starts light, and keeps the chosen theme", () => {
    const h = fakeHost();
    const c = new Controller(h);
    expect(c.ui.theme).toBe("light");
    c.setTheme("dark");
    const again = new Controller(fakeHost());
    again.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(again.ui.theme).toBe("dark");
  });
});

describe.skipIf(!existsSync(WEBUI))("the built page", () => {
  it("starts in a browser-like window and says it's ready", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const posted: string[] = [];
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.__ENKERLI__ = { framework: "test", post: (s: string) => posted.push(s) }; },
    });
    const doc = dom.window.document;
    expect(doc.querySelectorAll("#modes button")).toHaveLength(4);
    expect(posted.map((s) => JSON.parse(s.slice("enkerli ".length)).id)).toContain("uiReady");
    (dom.window as any).__ENKERLI__.receive("gloriarpSession", { settings: { playing: true }, ui: { bars: 8 }, live: null, pending: [], clip: null });
    expect((doc.getElementById("play") as HTMLInputElement).checked).toBe(true);
    expect((doc.getElementById("bars") as HTMLSelectElement).value).toBe("8");
    (doc.querySelector('#modes button[data-mode="drums"]') as HTMLButtonElement).click();
    expect((doc.getElementById("harmony") as HTMLElement).hidden).toBe(true);
    expect((doc.getElementById("sourceStyle") as HTMLInputElement).disabled).toBe(true);   // drums play no style

    // GloriArp's shaping shows for the bars just heard, not for the learned take, nor for drums.
    const shaping = doc.getElementById("shaping") as HTMLElement;
    expect(shaping.hidden).toBe(true);
    (doc.querySelector('#modes button[data-mode="bass"]') as HTMLButtonElement).click();
    expect(shaping.hidden).toBe(true);
    (doc.querySelector('#source input[value="replay"]') as HTMLInputElement).click();
    expect(shaping.hidden).toBe(false);
    expect((doc.getElementById("rhythmRow") as HTMLElement).hidden).toBe(false);
    expect((doc.getElementById("gate") as HTMLSelectElement).options).toHaveLength(5);
    (doc.querySelector('#modes button[data-mode="drums"]') as HTMLButtonElement).click();
    expect(shaping.hidden).toBe(true);

    // Light by default, the suite's tokens, and the theme toggle; dark sticks.
    expect(doc.documentElement.getAttribute("data-theme")).toBe("light");
    expect(readFileSync(WEBUI, "utf8")).toContain("--es-bg-raised");
    // The cluster's theme button became the Display and play panel's colour
    // scheme choice (packages/ui, "ui/display-and-play"); main's committed
    // page predated it, so this only failed once the page was rebuilt.
    expect(doc.getElementById("display-toggle")).not.toBeNull();
    const dark = doc.querySelector('input[name^="es-pref-colorScheme-"][value="dark"]') as HTMLInputElement;
    dark.checked = true;
    dark.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    expect(doc.documentElement.getAttribute("data-theme")).toBe("dark");
    const lastUi = () => posted.map((s) => JSON.parse(s.slice("enkerli ".length))).filter((m) => m.id === "gloriarpUi").pop();
    expect(lastUi().payload.theme).toBe("dark");

    // Dragging a slider while the host plays: redraws (one per transport
    // message) leave it where the hand is, and the change sticks.
    const variation = doc.getElementById("variation") as HTMLInputElement;
    const receive = (dom.window as any).__ENKERLI__.receive;
    variation.dispatchEvent(new dom.window.Event("mousedown"));
    variation.value = "0.8";
    variation.dispatchEvent(new dom.window.Event("input"));
    receive("transport", { playing: true, bar: 3, bpm: 100 });
    expect(variation.value).toBe("0.8");
    variation.dispatchEvent(new dom.window.Event("change"));
    dom.window.dispatchEvent(new dom.window.Event("mouseup"));
    await new Promise((r) => setTimeout(r, 5));
    receive("transport", { playing: true, bar: 4, bpm: 100 });
    expect(variation.value).toBe("0.8");
    const ui = posted.map((s) => JSON.parse(s.slice("enkerli ".length))).filter((m) => m.id === "gloriarpUi").pop();
    expect(ui.payload.variation).toBe(0.8);
    dom.window.close();
  });
});

describe("the second source: the bars just heard, played again over the chords", () => {
  const n = (start: number, pitch: number): CapturedNote => ({ start, len: 0.9, pitch, vel: 90, ch: 1 });
  const C7 = chordTones([48, 52, 55, 58]);
  const F7 = chordTones([53, 57, 60, 63]);
  const heard = [
    { serial: 1, index: 0, num: 4, den: 4, notes: [n(0, 36), n(1, 43), n(2, 36), n(3, 43)], chordNotes: C7 },
    { serial: 2, index: 1, num: 4, den: 4, notes: [n(0, 41), n(1, 48), n(2, 41), n(3, 48)], chordNotes: F7 },
  ];

  it("replays the heard bass line over the typed chords, keeping its rhythm", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: { source: "replay", progression: "D7 | G7", bars: 2, rounds: 1, variation: 0 }, live: null, pending: [], clip: null });
    c.setMode("bass");
    c.receive("gloriarpBars", { bars: heard });
    const loop = h.last("gloriarpSetClip");
    expect(loop.lengthQ).toBe(8);
    expect(loop.notes.map((x: CapturedNote) => x.start)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(loop.notes.slice(0, 4).map((x: CapturedNote) => x.pitch % 12)).toEqual([2, 9, 2, 9]);
    expect(c.summary()).toMatch(/last 2 bar/);
  });

  it("switches between the two sources, and keeps the heard bars in the saved session", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.setMode("bass");
    c.receive("gloriarpBars", { bars: heard });
    const learned = h.last("gloriarpSetClip");
    c.setUi({ source: "replay", progression: "D7 | G7", bars: 2 });
    const replayed = h.last("gloriarpSetClip");
    expect(replayed).not.toEqual(learned);
    expect(h.last("gloriarpLive").heard).toHaveLength(2);

    const h2 = fakeHost();
    const c2 = new Controller(h2);
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: h.last("gloriarpLive"), pending: [], clip: replayed });
    expect(c2.heard).toHaveLength(2);
    expect(c2.take?.bars).toBe(8);   // 2 bars, 4 times round
    expect(h2.sent.some((m) => m.id === "gloriarpSetClip")).toBe(false);   // the plugin already plays it
  });

  it("shapes the replay with GloriArp's pocket, gate, slides and rhythm, as the page sets them", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: { source: "replay", progression: "D7 | G7", bars: 2, rounds: 1, variation: 0 }, live: null, pending: [], clip: null });
    c.setMode("bass");
    c.receive("gloriarpBars", { bars: heard });
    const plain = h.last("gloriarpSetClip");
    expect(plain.notes.some((x: any) => "glide" in x)).toBe(false);   // no slides by default

    c.setUi({ slide: 1 });
    const slid = h.last("gloriarpSetClip");
    expect(slid.notes[0].glide).toBe(0);                     // the first note has nothing to slide from
    expect(slid.notes.some((x: any) => x.glide === 120)).toBe(true);
    expect(slid.notes.every((x: any) => x.glide === 0 || x.glide === 120)).toBe(true);

    c.setUi({ slide: 0, gate: "staccato" });
    const short = h.last("gloriarpSetClip");
    const total = (clip: any) => clip.notes.reduce((a: number, x: any) => a + x.len, 0);
    expect(total(short)).toBeLessThan(total(plain));

    c.setUi({ gate: "as-played", rhythm: "E(3,8)" });
    const three = h.last("gloriarpSetClip");
    // The pattern spans the bars heard once: E(3,8) over 2 bars steps in quarters.
    expect(three.notes.map((x: CapturedNote) => x.start)).toEqual([0, 3, 6]);
    expect(c.message).toBe("");
  });

  it("says when it can't read a rhythm, and plays on with the rhythm heard", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: { source: "replay", progression: "D7 | G7", bars: 2, rounds: 1, variation: 0 }, live: null, pending: [], clip: null });
    c.setMode("bass");
    c.receive("gloriarpBars", { bars: heard });
    const plain = h.last("gloriarpSetClip");
    c.setUi({ rhythm: "x..x..x." });
    expect(c.message).toMatch(/^The rhythm “x\.\.x\.\.x\.” isn't one GloriArp can read/);
    expect(h.last("gloriarpSetClip").notes).toEqual(plain.notes);
    c.setUi({ rhythm: "" });
    expect(c.message).toBe("");
  });

  it("keeps an older session's pocket at half its Variation", () => {
    const c = new Controller(fakeHost());
    c.receive("gloriarpSession", { settings: {}, ui: { source: "replay", variation: 0.6 }, live: null, pending: [], clip: null });
    expect(c.ui.pocket).toBeCloseTo(0.3);
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: {}, ui: { variation: 0.6, pocket: 0, gate: "sideways", slide: 7 }, live: null, pending: [], clip: null });
    expect(c2.ui.pocket).toBe(0);
    expect(c2.ui.gate).toBe("as-played");
    expect(c2.ui.slide).toBe(0);
  });
});

describe("tap to play: one loop per memorized chord, and taps as choices", () => {
  const n = (start: number, pitch: number): CapturedNote => ({ start, len: 0.9, pitch, vel: 90, ch: 1 });
  const C7 = chordTones([48, 52, 55, 58]);
  const heard = [
    { serial: 1, index: 0, num: 4, den: 4, notes: [n(0, 36), n(1.5, 43), n(2, 36), n(3, 43)], chordNotes: C7 },
    { serial: 2, index: 1, num: 4, den: 4, notes: [n(0, 36), n(1.5, 43), n(2, 36), n(3, 43)], chordNotes: C7 },
  ];
  const session = (ui: object = {}, settings: object = {}) => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date("2026-12-12T22:00:00Z");
    c.receive("gloriarpSession", {
      settings, ui: { source: "replay", progression: "C7", bars: 2, rounds: 1, variation: 0, wander: 0, ...ui }, live: null, pending: [], clip: null,
    });
    c.setMode("bass");
    c.receive("gloriarpBars", { bars: heard });
    return { h, c };
  };

  it("sends one clip with a group per chord, all on the same rhythm", () => {
    const { h, c } = session({ memory: ["D7", "G7", "", "C7"] });
    const plain = h.last("gloriarpSetClip");
    expect(plain.notes.every((x: any) => x.group === undefined)).toBe(true);   // not tapping yet
    c.setSettings({ tapping: true });
    const loop = h.last("gloriarpSetClip");
    expect(loop.lengthQ).toBe(8);
    expect(loop.grouped).toBe(true);                                              // the engine lets taps choose
    expect(plain.grouped).toBeUndefined();
    const groups = [...new Set(loop.notes.map((x: any) => x.group))].sort();
    expect(groups).toEqual([0, 1, 3]);                                            // the empty slot has none
    const starts = (g: number) => loop.notes.filter((x: any) => x.group === g).map((x: any) => x.start);
    expect(starts(1)).toEqual(starts(0));
    expect(starts(3)).toEqual(starts(0));
    const roots = (g: number) => new Set(loop.notes.filter((x: any) => x.group === g && x.start % 2 === 0).map((x: any) => x.pitch % 12));
    expect([...roots(0)]).toEqual([2]);    // D
    expect([...roots(1)]).toEqual([7]);    // G
    expect(c.ui.progression).toBe("C7");   // the chords played over are as they were
    c.setSettings({ tapping: false });
    expect(h.last("gloriarpSetClip").notes.every((x: any) => x.group === undefined)).toBe(true);
  });

  it("fills the chords to tap from the chords played over, each once", () => {
    const { c } = session({ progression: "Dm7 G7 | Cmaj7 | Dm7 G7 | A7" });
    c.fillMemory();
    expect(c.ui.memory).toEqual(["Dm7", "G7", "Cmaj7", "A7"]);
    c.setMemory("Bb7, Eb7 | Bb7 F7 C7 G7 D7 A7 E7 B7");
    expect(c.ui.memory).toEqual(["B♭7", "E♭7", "F7", "C7", "G7", "D7", "A7", "E7"]);   // eight at most
  });

  it("taps from the page go to the plugin, and the pad shows at once", () => {
    const { h, c } = session({ memory: ["D7", "G7"] }, { tapping: true });
    c.tap(1);
    expect(h.last("gloriarpTap")).toEqual({ slot: 1 });
    expect(c.transport.slot).toBe(1);
    c.tap(9);
    expect(h.last("gloriarpTap")).toEqual({ slot: 1 });   // out of range: nothing sent
  });

  it("turns taps into choices: held, skipped, came back to, and rests", () => {
    const { h, c } = session({ memory: ["D7", "G7", "C7"], idea: "shuffle" }, { tapping: true });
    c.receive("gloriarpTaps", { taps: [{ slot: 0, q: 0 }, { slot: 1, q: 4 }, { slot: 2, q: 4.5 }, { slot: 0, q: 6 }, { slot: 8, q: 10 }] });
    expect(h.last("gloriarpTapsKept")).toEqual({ count: 5 });
    expect(c.choices.map((x) => [x.kept, x.signal])).toEqual([["D7", "hold"], [null, "skip"], ["C7", "hold"], ["D7", "return"]]);
    expect(c.choices[0]!.offered.map((o) => o.id)).toEqual(["D7", "G7", "C7"]);
    expect(c.choices[0]!.strength).toBeCloseTo(1.5 * 0.6);   // held a bar: half again as strong
    expect(c.choices[0]!.context).toMatchObject({ idea: "shuffle", take: "take 1", phrase: 0 });
    expect(c.choices[2]!.context.phrase).toBeCloseTo(0.563);  // 4.5 of 8 quarter notes into the loop
    expect(c.choices[0]!.app).toBe("gloriarp");
  });

  it("keeps the choices in the library as a local-only choice log, then starts the next take", () => {
    const { h, c } = session({ memory: ["D7", "G7"], idea: "shuffle" }, { tapping: true });
    c.receive("gloriarpTaps", { taps: [{ slot: 0, q: 0 }, { slot: 1, q: 8 }] });
    const item = c.keepChoices()!;
    expect(item.kind).toBe("choice-log");
    expect(item.title).toBe("shuffle, take 1");
    expect(item.facets).toMatchObject({ idea: "shuffle", choices: 2, localOnly: true });
    const saved = h.last("enkerliLibrarySave");
    expect(saved.file).toMatch(/^shuffle-take-1-.*\.json$/);
    const log = JSON.parse(saved.text).payload;
    expect(log.format).toBe("enkerli-choice-log");
    expect(log.choices.map((x: any) => x.kept)).toEqual(["D7", "G7"]);   // the chord still playing counts too
    expect(c.choices).toEqual([]);
    expect(c.tapTake).toBe(2);
    expect(c.keepChoices()).toBeNull();
    expect(c.message).toMatch(/No taps/);
  });

  it("Variation and Wander set by hand become steering choices, kept with the taps", () => {
    const { h, c } = session({ memory: ["D7", "G7"], idea: "shuffle" }, { tapping: true });
    c.setSlider("variation", 0.9);
    c.setSlider("variation", 1);          // moved again: only where it settled counts
    expect(c.ui.variation).toBe(1);
    expect(c.choices).toHaveLength(1);
    expect(c.choices[0]).toMatchObject({ app: "gloriarp", dimension: "rhythm", signal: "slider", kept: "loose", strength: 1.5 });
    expect(c.choices[0]!.offered.map((o) => o.id)).toEqual(["close to what it learned", "loose"]);
    expect(c.choices[0]!.context).toMatchObject({ idea: "shuffle", take: "take 1" });
    c.receive("gloriarpTaps", { taps: [{ slot: 0, q: 0 }] });
    c.setSlider("variation", 0);           // after a tap: a new choice, not a replacement
    c.setSlider("wander", 0.25);
    expect(c.choices.map((x) => x.kept)).toEqual(["loose", "close to what it learned", "in the order learned"]);
    expect(c.choices[2]!.strength).toBeCloseTo(0.75);   // halfway to an end: half as strong
    const item = c.keepChoices()!;
    expect(item.facets).toMatchObject({ dimensions: "chord,rhythm", choices: 4 });   // the tap still playing counts too
    expect(JSON.parse(h.last("enkerliLibrarySave").text).payload.choices).toHaveLength(4);
  });

  it("Pocket and Slides set by hand are steering choices too, each about what it shapes", () => {
    const { c } = session({ memory: ["D7"], idea: "shuffle" }, { tapping: true });
    c.setSlider("pocket", 1);
    c.setSlider("slide", 0);
    expect(c.ui).toMatchObject({ pocket: 1, slide: 0 });
    expect(c.choices.map((x) => [x.dimension, x.kept])).toEqual([["rhythm", "deep in the pocket"], ["expression", "detached"]]);
  });

  it("a slider value out of range is clamped; one that isn't a number is ignored", () => {
    const { c } = session({}, {});
    c.setSlider("wander", 3);
    expect(c.ui.wander).toBe(1);
    c.setSlider("wander", Number.NaN);
    expect(c.ui.wander).toBe(1);
    expect(c.choices).toHaveLength(1);
  });

  it("keeps the chords to tap and the idea with the session", () => {
    const { h, c } = session({}, { tapping: true });
    c.setMemory("D7 G7");
    c.setIdea("shuffle");
    c.setSettings({ tapChannel: 10, tapBase: 48 });
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: h.last("gloriarpSettings"), ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.memory).toEqual(["D7", "G7"]);
    expect(c2.ui.idea).toBe("shuffle");
    expect(c2.settings).toMatchObject({ tapping: true, tapChannel: 10, tapBase: 48 });
    const c3 = new Controller(fakeHost());
    c3.receive("gloriarpSession", { settings: {}, ui: { memory: "D7", idea: 3 }, live: null, pending: [], clip: null });
    expect(c3.ui.memory).toEqual([]);
    expect(c3.ui.idea).toBe("");
  });
});

describe("follow at once: chords on the chord channel steer the groove", () => {
  const n = (start: number, pitch: number): CapturedNote => ({ start, len: 0.9, pitch, vel: 90, ch: 1 });
  const C7 = chordTones([48, 52, 55, 58]);
  const heard = [
    { serial: 1, index: 0, num: 4, den: 4, notes: [n(0, 36), n(1.5, 43), n(2, 36), n(3, 43)], chordNotes: C7 },
    { serial: 2, index: 1, num: 4, den: 4, notes: [n(0, 36), n(1.5, 43), n(2, 36), n(3, 43)], chordNotes: C7 },
  ];
  const session = (ui: object = {}, settings: object = {}) => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", {
      settings: { tapping: true, steer: true, ...settings }, ui: { source: "replay", progression: "C7", bars: 2, rounds: 1, variation: 0, wander: 0, ...ui }, live: null, pending: [], clip: null,
    });
    c.setMode("bass");
    c.receive("gloriarpBars", { bars: heard });
    return { h, c };
  };
  const mask = (...pcs: number[]) => pcsMask(pcs);
  const Dm7 = mask(2, 5, 9, 0), G7 = mask(7, 11, 2, 5), Cmaj7 = mask(0, 4, 7, 11);

  it("sends the plugin each memorized chord's notes with its pad", () => {
    const { h, c } = session({ memory: ["Dm7", "G7", "", "Cmaj7"] });
    expect(chordMask("Dm7")).toBe(Dm7);
    expect(h.last("gloriarpChordMap")).toEqual({ entries: [{ mask: Dm7, slot: 0 }, { mask: G7, slot: 1 }, { mask: Cmaj7, slot: 3 }] });
    c.setMemory("G7 Dm7");
    expect(h.last("gloriarpChordMap").entries).toEqual([{ mask: G7, slot: 0 }, { mask: Dm7, slot: 1 }]);
    c.setSettings({ steer: false });
    expect(h.last("gloriarpSettings")).toMatchObject({ steer: false });
  });

  it("adds a chord it hasn't memorized, makes its loop, and maps it", () => {
    const { h, c } = session({ memory: ["Dm7", "G7"] });
    const clips = () => h.sent.filter((m) => m.id === "gloriarpSetClip").length;
    const before = clips();
    c.receive("gloriarpChordHeard", { mask: Cmaj7, bass: 48 });
    expect(c.ui.memory.slice(0, 2)).toEqual(["Dm7", "G7"]);
    expect(chordMask(c.ui.memory[2]!)).toBe(Cmaj7);
    expect(clips()).toBe(before + 1);
    expect([...new Set(h.last("gloriarpSetClip").notes.map((x: any) => x.group))].sort()).toEqual([0, 1, 2]);
    // The map goes after the clip, so the plugin has the loop to switch to.
    const ids = h.sent.map((m) => m.id);
    expect(ids.lastIndexOf("gloriarpChordMap")).toBeGreaterThan(ids.lastIndexOf("gloriarpSetClip"));
    expect(h.last("gloriarpChordMap").entries).toContainEqual({ mask: Cmaj7, slot: 2 });
    expect(c.message).toMatch(/added it/);
  });

  it("adds a richer chord as its own pad, but with all eight full plays it as the one it holds", () => {
    const Dm9 = mask(2, 5, 9, 0, 4);
    const roomy = session({ memory: ["Dm7", "G7"] });
    roomy.c.receive("gloriarpChordHeard", { mask: Dm9, bass: 38 });
    expect(roomy.c.ui.memory).toEqual(["Dm7", "G7", "D-9"]);
    const { h, c } = session({ memory: ["C7", "Dm7", "E7", "F7", "G7", "A7", "B7", "C∆7"] });
    c.receive("gloriarpChordHeard", { mask: Dm9, bass: 38 });
    expect(c.ui.memory[1]).toBe("Dm7");                       // no pad given up
    expect(c.ui.heardAs).toEqual([{ mask: Dm9, chord: "Dm7" }]);
    expect(h.last("gloriarpChordMap").entries).toContainEqual({ mask: Dm9, slot: 1 });
    expect(c.message).toMatch(/plays as Dm7/);
    // It stays with Dm7 when the pads move.
    c.setMemory("Dm7 G7");
    expect(h.last("gloriarpChordMap").entries).toContainEqual({ mask: Dm9, slot: 0 });
    // And with the session.
    c.setSettings({ steer: true });
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: h.last("gloriarpSettings"), ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.heardAs).toEqual([{ mask: Dm9, chord: "Dm7" }]);
    expect(c2.settings.steer).toBe(true);
  });

  it("with all eight pads full, gives up the one chosen longest ago, never the one playing", () => {
    const { c } = session({ memory: ["C7", "D7", "E7", "F7", "G7", "A7", "B7", "Dm7"] });
    c.receive("gloriarpTaps", { taps: [{ slot: 0, q: 0 }, { slot: 2, q: 1 }, { slot: 3, q: 2 }, { slot: 4, q: 3 }, { slot: 5, q: 4 }, { slot: 6, q: 5 }, { slot: 7, q: 6 }] });
    c.receive("transport", { slot: 1 });    // D7 playing now, and chosen last
    c.receive("gloriarpChordHeard", { mask: Cmaj7, bass: 48 });
    expect(chordMask(c.ui.memory[0]!)).toBe(Cmaj7);              // C7 was chosen longest ago
    expect(c.message).toMatch(/C7's pad/);
    c.receive("transport", { slot: 2 });
    c.receive("gloriarpChordHeard", { mask: mask(1, 5, 8), bass: 49 });   // D♭
    expect(chordMask(c.ui.memory[3]!)).toBe(mask(1, 5, 8));      // F7 next; E7 is playing
  });

  it("does nothing with Follow at once off, for drums, or for a single note", () => {
    const off = session({ memory: ["Dm7"] }, { steer: false });
    off.c.receive("gloriarpChordHeard", { mask: Cmaj7, bass: 48 });
    expect(off.c.ui.memory).toEqual(["Dm7"]);
    const one = session({ memory: ["Dm7"] });
    one.c.receive("gloriarpChordHeard", { mask: mask(0), bass: 48 });
    expect(one.c.ui.memory).toEqual(["Dm7"]);
    expect(one.c.message).toMatch(/couldn't name/);
    const drums = session({ memory: ["Dm7"] });
    drums.c.setMode("drums");
    drums.c.receive("gloriarpChordHeard", { mask: Cmaj7, bass: 48 });
    expect(drums.c.ui.memory).toEqual(["Dm7"]);
  });
});

describe("slides in a saved .mid file", () => {
  it("writes portamento before a note that slides, and turns it off before one that doesn't", () => {
    expect(portamentoOf([{ pitch: 60, start: 0, dur: 100, vel: 90 }])).toEqual([]);
    expect(portamentoOf([
      { pitch: 60, start: 0, dur: 100, vel: 90, glide: 0 },
      { pitch: 62, start: 480, dur: 100, vel: 90, glide: 120 },
    ])).toEqual([
      { tick: 0, controller: 65, value: 0 },
      { tick: 480, controller: 65, value: 127 },
      { tick: 480, controller: 5, value: 8 },
    ]);
  });
});

describe("its own clock, where no host gives a transport", () => {
  it("is off at 120 bpm until the page turns it on, and comes back from the session", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: null, live: null, pending: [], clip: null });
    expect(c.settings).toMatchObject({ clock: false, clockBpm: 120 });
    expect(c.transport).toMatchObject({ host: true, clock: false });
    c.setSettings({ clock: true, clockBpm: 96 });
    expect(h.last("gloriarpSettings")).toMatchObject({ clock: true, clockBpm: 96 });
    c.receive("transport", { playing: true, bar: 2, bpm: 96, host: false, clock: true });
    expect(c.transport).toMatchObject({ host: false, clock: true, bar: 2 });

    const again = new Controller(fakeHost());
    again.receive("gloriarpSession", { settings: h.last("gloriarpSettings"), ui: null, live: null, pending: [], clip: null });
    expect(again.settings).toMatchObject({ clock: true, clockBpm: 96 });
  });

  it("plays forward by default; a direction is sent, kept in the session and checked when it comes back", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: null, live: null, pending: [], clip: null });
    expect(c.settings.direction).toBe("forward");
    c.setSettings({ direction: "pingpong" });
    expect(h.last("gloriarpSettings")).toMatchObject({ direction: "pingpong" });
    c.receive("transport", { playing: true, beat: 3, travel: 5, direction: "pingpong", host: false, clock: true });
    expect(c.transport).toMatchObject({ travel: 5, direction: "pingpong" });

    const again = new Controller(fakeHost());
    again.receive("gloriarpSession", { settings: h.last("gloriarpSettings"), ui: null, live: null, pending: [], clip: null });
    expect(again.settings.direction).toBe("pingpong");
    const odd = new Controller(fakeHost());
    odd.receive("gloriarpSession", { settings: { direction: "sideways" }, ui: null, live: null, pending: [], clip: null });
    expect(odd.settings.direction).toBe("forward");
  });

  it("never hears the port it plays to unless asked; the switch is sent, kept and only offered where the guard is", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: null, live: null, pending: [], clip: null });
    expect(c.settings.listenToOwnPort).toBe(false);
    expect(c.transport.guard).toBe(false);
    c.receive("transport", { playing: false, host: false, guard: true });
    expect(c.transport.guard).toBe(true);
    c.setSettings({ listenToOwnPort: true });
    expect(h.last("gloriarpSettings")).toMatchObject({ listenToOwnPort: true });

    const again = new Controller(fakeHost());
    again.receive("gloriarpSession", { settings: h.last("gloriarpSettings"), ui: null, live: null, pending: [], clip: null });
    expect(again.settings.listenToOwnPort).toBe(true);
    const odd = new Controller(fakeHost());
    odd.receive("gloriarpSession", { settings: { listenToOwnPort: "yes" }, ui: null, live: null, pending: [], clip: null });
    expect(odd.settings.listenToOwnPort).toBe(false);
  });

  it("keeps its own sound: auto unless chosen, one of Clair's or none, and shows what plays now", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: null, live: null, pending: [], clip: null });
    expect(c.settings.sound).toBe("auto");
    expect(c.transport.sound).toBe("off");
    c.receive("transport", { playing: false, host: false, sound: "Clearwater" });
    expect(c.transport.sound).toBe("Clearwater");
    c.setSettings({ sound: "Air Choir" });
    expect(h.last("gloriarpSettings")).toMatchObject({ sound: "Air Choir" });
    const again = new Controller(fakeHost());
    again.receive("gloriarpSession", { settings: h.last("gloriarpSettings"), ui: null, live: null, pending: [], clip: null });
    expect(again.settings.sound).toBe("Air Choir");
    const odd = new Controller(fakeHost());
    odd.receive("gloriarpSession", { settings: { sound: "Tubular Bells" }, ui: null, live: null, pending: [], clip: null });
    expect(odd.settings.sound).toBe("auto");
  });

  it("notes when each report came, for the playhead, and asks for a restart", () => {
    const h = fakeHost();
    const c = new Controller(h);
    let ms = 1000;
    c.clock = () => ms;
    c.receive("transport", { playing: true, beat: 2.5, bpm: 120, host: false, clock: true });
    expect(c.transport).toMatchObject({ beat: 2.5, at: 1000 });
    ms = 1100;
    c.receive("transport", { beat: 2.7 });
    expect(c.transport.at).toBe(1100);
    c.restartClock();
    expect(h.sent.some((m) => m.id === "gloriarpRestartClock")).toBe(true);
  });
});

describe("the suite library's messages", () => {
  it("asks for its own kinds, keeps only GloriArp's items, and lists again after a save", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.start();
    expect(h.last("enkerliLibraryList")).toEqual({ kinds: ["style-model", "clip", "pattern", "progression", "qurve"] });
    c.receive("enkerliLibrary", { dir: "/lib", items: [
      { file: "funk-aaaa1111.json", id: "aaaa1111", kind: "style-model", format: "gloriarp-style-model", title: "Funk", savedAt: "" },
      { file: "take-bbbb2222.json", id: "bbbb2222", kind: "clip", format: "learner-take", title: "Take", savedAt: "" },
      { file: "clip-cccc3333.json", id: "cccc3333", kind: "clip", format: "midicurator-clip", title: "Someone else's clip", savedAt: "" },
    ] });
    expect(c.libraryStyles().map((e) => e.file)).toEqual(["funk-aaaa1111.json"]);
    expect(c.library.map((e) => e.file)).toEqual(["funk-aaaa1111.json", "take-bbbb2222.json"]);
    // The same style kept twice (here and from MIDIcurator) lists once, as the newer copy.
    c.receive("enkerliLibrary", { dir: "/lib", items: [
      { file: "acid-1111.json", id: "1111", kind: "style-model", format: "gloriarp-style-model", title: "acid", savedAt: "2026-12-13T01:00:00Z", facets: { role: "bass", bars: 8 } },
      { file: "acid-2222.json", id: "2222", kind: "style-model", format: "gloriarp-style-model", title: "acid", savedAt: "2026-12-13T02:00:00Z", facets: { role: "bass", bars: 8 } },
    ] });
    expect(c.libraryStyles().map((e) => e.file)).toEqual(["acid-2222.json"]);
    c.receive("enkerliLibrary", { dir: "/lib", items: [
      { file: "funk-aaaa1111.json", id: "aaaa1111", kind: "style-model", format: "gloriarp-style-model", title: "Funk", savedAt: "" },
      { file: "take-bbbb2222.json", id: "bbbb2222", kind: "clip", format: "learner-take", title: "Take", savedAt: "" },
    ] });
    const asked = h.sent.filter((m) => m.id === "enkerliLibraryList").length;
    c.receive("enkerliLibrarySaved", { file: "new-dddd4444.json", ok: true });
    expect(h.sent.filter((m) => m.id === "enkerliLibraryList").length).toBe(asked + 1);
    c.receive("enkerliLibrarySaved", { file: "new-dddd4444.json", ok: false, error: "the library already has it" });
    expect(h.sent.filter((m) => m.id === "enkerliLibraryList").length).toBe(asked + 1);
    expect(c.message).toContain("Couldn't save");
  });
});

describe("the mutating loop source", () => {
  const session = (ui: Record<string, unknown>) => ({ settings: {}, ui: { source: "loop", progression: "Dm7 | G7", bars: 2, rounds: 4, ...ui }, live: null, pending: [], clip: null });

  it("plays at once, with nothing learned, on the Serpe rhythm typed", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({ rhythm: "E(3,8)", rounds: 1 }));
    c.setMode("bass");
    const loop = h.last("gloriarpSetClip");
    expect(loop.lengthQ).toBe(8);
    expect(loop.notes.map((x: CapturedNote) => x.start)).toEqual([0, 1.5, 3, 4, 5.5, 7]);
    expect(c.take?.notes.length).toBe(6);
  });

  it("repeats at Change 0, drifts as Change rises, and keeps Change as a steering choice", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({ change: 0 }));
    c.setMode("melody");
    const still = h.last("gloriarpSetClip").notes.map((x: CapturedNote) => x.pitch);
    const pass = still.length / 4;
    for (let k = 1; k < 4; k++) expect(still.slice(k * pass, (k + 1) * pass)).toEqual(still.slice(0, pass));
    c.setSlider("change", 0.8);
    const moving = h.last("gloriarpSetClip").notes.map((x: CapturedNote) => x.pitch);
    expect(moving.slice(0, pass)).toEqual(still.slice(0, pass));     // the first pass is the same loop
    expect(moving.slice(pass)).not.toEqual(still.slice(pass));
    expect(c.choices.at(-1)).toMatchObject({ dimension: "line", signal: "slider", kept: "new every pass" });
  });

  it("holds the pass playing, records the hold, and lets go", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 20, 23, 30);
    c.receive("gloriarpSession", session({ change: 0.6 }));
    c.setMode("bass");
    const before = h.last("gloriarpSetClip").notes.map((x: CapturedNote) => x.pitch);
    const pass = before.length / 4;
    c.receive("transport", { playing: true, beat: 2 * 8 + 3 });          // the third pass of four
    expect(c.loopPass()).toBe(2);
    c.holdPass();
    expect(c.ui.loopCells).toHaveLength(pass);
    expect(c.choices.at(-1)).toMatchObject({ dimension: "line", signal: "hold" });
    c.setSlider("change", 0);
    const held = h.last("gloriarpSetClip").notes.map((x: CapturedNote) => x.pitch);
    expect(held.slice(0, pass)).toEqual(before.slice(2 * pass, 3 * pass));
    for (let k = 1; k < 4; k++) expect(held.slice(k * pass, (k + 1) * pass)).toEqual(held.slice(0, pass));
    // The hold survives a reload.
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.loopCells).toEqual(c.ui.loopCells);
    c.releasePass();
    expect(c.ui.loopCells).toBeNull();
  });

  it("keeps the loop's settings with the take in the library", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({ change: 0.3, rhythm: "tresillo", keepTakes: false }));
    c.setMode("bass");
    const item = c.keepTake()!;
    expect(item.title).toBe("tresillo loop 1");
    expect(item.facets).toMatchObject({ source: "loop", change: 0.3, rhythm: "tresillo", localOnly: true });
    expect((item.payload as any).change).toBe(0.3);
  });

  it("keeps a melody or bass take as a line too, when Keep is pressed, once", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({ progression: "C | F", change: 0.3, rhythm: "tresillo", keepTakes: false }));
    c.setMode("bass");
    const lines = () => h.sent.filter((m) => m.id === "enkerliLibrarySave").map((m) => JSON.parse(m.payload.text)).filter((s) => s.kind === "phrase");
    const take = c.keepTake()!;
    expect(lines()).toHaveLength(1);
    const line = lines()[0];
    expect(line).toMatchObject({ format: "accompaniment-phrase", title: take.title, app: "gloriarp" });
    expect(line.provenance.derivedFrom).toEqual([{ id: take.id, role: "take" }]);
    expect(line.facets).toMatchObject({ role: "bass", source: "loop", chords: "C | F", localOnly: true });
    expect(line.payload.events.every((e: { chordRelation?: unknown }) => e.chordRelation)).toBe(true);
    c.keepTake();                                          // the same take: neither kept again
    expect(lines()).toHaveLength(1);
    c.receive("enkerliLibrarySaved", { file: h.sent.filter((m) => m.id === "enkerliLibrarySave").at(-1)!.payload.file, ok: true });
    expect(c.message).toBe(`Saved the line “${take.title}” to the suite library.`);
  });

  it("adds a take kept on its own as a line when Keep is pressed", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({ progression: "C | F", change: 0.3, rhythm: "tresillo", keepTakes: true }));
    c.setMode("bass");
    const lines = () => h.sent.filter((m) => m.id === "enkerliLibrarySave").map((m) => JSON.parse(m.payload.text)).filter((s) => s.kind === "phrase");
    expect(lines()).toHaveLength(0);                       // kept as a take on its own, not as a line
    c.keepTake();
    expect(lines()).toHaveLength(1);
    expect(c.message).toMatch(/now as a line too/);
  });

  it("follows chords as functions, so each step moves with the chord", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({ progression: "C | F", rounds: 1, change: 0 }));
    c.setMode("bass");
    const notes = h.last("gloriarpSetClip").notes as CapturedNote[];
    for (const x of notes) expect((x.start < 4 ? [0, 4, 7, 11] : [5, 9, 0, 4])).toContain(x.pitch % 12);
  });

  it("shows Change and Hold on the built page, and plays the loop from them", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const posted: Array<{ id: string; payload: any }> = [];
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      // jsdom has no TextEncoder; WebKit and Chromium do (keeping a take writes a .mid).
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: (s: string) => posted.push(JSON.parse(s.slice("enkerli ".length))) }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "Dm7 | G7", bars: 2, rounds: 4 }, live: null, pending: [], clip: null });
    (doc.querySelector('#modes button[data-mode="bass"]') as HTMLButtonElement).click();
    const loopRow = doc.getElementById("loopRow") as HTMLElement;
    expect(loopRow.hidden).toBe(true);
    (doc.querySelector('#source input[value="loop"]') as HTMLInputElement).click();
    expect(loopRow.hidden).toBe(false);
    expect((doc.getElementById("variationLabel") as HTMLElement).hidden).toBe(true);
    expect((doc.getElementById("rhythmRow") as HTMLElement).hidden).toBe(false);
    expect((doc.getElementById("rhythm") as HTMLInputElement).placeholder).toMatch(/E\(5,8\)/);
    const clip = () => posted.filter((m) => m.id === "gloriarpSetClip").pop()!.payload;
    expect(clip().lengthQ).toBe(32);
    const change = doc.getElementById("change") as HTMLInputElement;
    change.value = "0";
    change.dispatchEvent(new dom.window.Event("change"));
    const pitches = clip().notes.map((n: CapturedNote) => n.pitch);
    expect(pitches.slice(0, 10)).toEqual(pitches.slice(10, 20));
    receive("transport", { playing: true, beat: 9 });
    expect(doc.getElementById("loopNote")!.textContent).toBe("Pass 2 of 4 on E(5,8)");
    (doc.getElementById("holdPass") as HTMLButtonElement).click();
    expect(doc.getElementById("loopNote")!.textContent).toContain("from a held pass");
    expect((doc.getElementById("releasePass") as HTMLButtonElement).disabled).toBe(false);
    dom.window.close();
  });

  it("says a loop needs chords when the mode is drums", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", session({}));
    c.setMode("drums");
    expect(c.take).toBeNull();
    expect(c.message).toMatch(/chord tones/);
  });
});

describe("the scores source: lines from a model trained on public-domain scores", () => {
  const model = JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/score-lines-tiny.json"), "utf8"));
  const item = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", payload: model };
  const entry = { file: "scores-test-abcd1234.json", id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", facets: { lines: 94 } };

  const ready = () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 0, 10);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "Dm7 | G7 | Cmaj7 | A7", bars: 4, rounds: 2, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    return { h, c };
  };

  it("lists the models in the library, opens one, and plays lines over the chords", () => {
    const { h, c } = ready();
    expect(c.libraryScores().map((e) => e.file)).toEqual([entry.file]);
    c.chooseScoreModel(entry.file);
    expect(h.last("enkerliLibraryLoad")).toEqual({ file: entry.file });
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(c.ui.source).toBe("scores");
    expect(c.ui.scoreModel).toEqual({ title: "Scores test", file: entry.file });
    const clip = h.last("gloriarpSetClip");
    expect(clip.lengthQ).toBe(32);
    const p = clip.notes.map((n: CapturedNote) => n.pitch);
    const reps = p.filter((x: number, i: number) => i && x === p[i - 1]).length;
    expect(reps / p.length).toBeLessThan(0.1);
    expect(c.summary()).toContain("Scores test");
  });

  it("records a line moved on from and a line kept, each nameable again by its seed", () => {
    const { h, c } = ready();
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    const first = h.last("gloriarpSetClip");
    c.newTake();
    expect(h.last("gloriarpSetClip")).not.toEqual(first);
    expect(c.choices.at(-1)).toMatchObject({ dimension: "line", signal: "skip", kept: null });
    expect(c.choices.at(-1)!.offered[0]!.id).toMatch(/^scores:Scores test:melody:seed 1:4x2:/);
    const kept = c.keepTake()!;
    expect(kept.facets).toMatchObject({ source: "scores", scoreModel: "Scores test" });
    expect(c.choices.at(-1)).toMatchObject({ signal: "take" });
    expect(c.choices.at(-1)!.offered[0]!.id).toMatch(/seed 2/);
  });

  it("blends from the scores to the folk tunes when the model learned both", () => {
    const { h, c } = ready();
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(c.scoreModelHasFolk()).toBe(true);
    const scores = h.last("gloriarpSetClip");
    c.setUi({ folk: 1 });
    expect(h.last("gloriarpSetClip")).not.toEqual(scores);
    c.newTake();
    expect(c.choices.at(-1)!.offered[0]!.traits).toMatchObject({ folk: 1 });
  });

  it("offers three lines side by side with what each does, and records the one picked", () => {
    const { h, c } = ready();
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(c.lineAnalysis()!.notes).toBeGreaterThan(4);
    c.offerLines();
    expect(c.offers).toHaveLength(3);
    expect(new Set(c.offers.map((o) => o.seed)).size).toBe(3);
    expect(c.offers[0]!.analysis.density).toBeGreaterThan(0);
    const playingBefore = h.last("gloriarpSetClip");
    c.pickOffer(2);
    expect(c.ui.seed).toBe(c.offers[2]!.seed);
    expect(h.last("gloriarpSetClip")).not.toEqual(playingBefore);
    const pick = c.choices.at(-1)!;
    expect(pick).toMatchObject({ dimension: "line", signal: "pick", kept: c.offers[2]!.id });
    expect(pick.offered).toHaveLength(3);
    expect(pick.offered[0]!.traits).toHaveProperty("leapsTurnBack");
    // Offering again brings three new seeds.
    const seeds = c.offers.map((o) => o.seed);
    c.offerLines();
    expect(c.offers.map((o) => o.seed).some((x) => seeds.includes(x))).toBe(false);
  });

  it("morphs between two lines set aside, and keeps them in the session", () => {
    const { h, c } = ready();
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    c.setLine("A");
    c.newTake();
    c.setLine("B");
    expect(c.ui.lineA!.label).toBe("seed 1");
    expect(c.ui.lineB!.label).toBe("seed 2");
    c.offerLines();
    expect(c.offers.map((o) => o.morph)).toEqual([0.25, 0.5, 0.75]);
    c.pickOffer(1);
    expect(c.ui.morphAmount).toBe(0.5);
    expect(c.choices.at(-1)!.kept).toMatch(/morph seed 1 to seed 2 at 0.5/);
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.lineB!.notes.length).toBeGreaterThan(4);
    expect(c2.ui.morphAmount).toBe(0.5);
    c.clearLines();
    expect(c.ui.lineA).toBeNull();
    expect(c.ui.morphAmount).toBeNull();
  });

  it("leans lines toward a qurve drawn in DrawnQurve, kept in the session (shape the line)", () => {
    const { h, c } = ready();
    const rise = Array.from({ length: 256 }, (_, i) => Math.round((i / 255) * 1e4) / 1e4);
    const q = { file: "drawnqurve-qurve-rise.json", id: "qurve-rise", kind: "qurve", format: "drawnqurve-qurve", title: "Rising qurve", savedAt: "" };
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry, q] });
    expect(c.libraryQurves().map((e) => e.file)).toEqual([q.file]);
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    const pass = (r: { line: Array<{ on: number; pitch: number }> }) => {
      const half = r.line.filter((x) => x.on % (16 * 12) < 8 * 12), late = r.line.filter((x) => x.on % (16 * 12) >= 8 * 12);
      const avg = (xs: typeof half) => xs.reduce((t, x) => t + x.pitch, 0) / Math.max(1, xs.length);
      return avg(late) - avg(half);
    };
    c.followQurve(q.file);
    expect(h.last("enkerliLibraryLoad")).toEqual({ file: q.file });
    c.receive("enkerliLibraryItem", { file: q.file, text: JSON.stringify({ envelope: "enkerli-library-item", kind: "qurve", format: "drawnqurve-qurve", title: q.title, payload: { values: rise } }) });
    expect(c.ui.contour?.label).toBe("Rising qurve");
    expect(c.message).toBe("Lines from the scores now lean toward “Rising qurve”, which rises.");
    let gap = 0;
    for (let k = 0; k < 4; k++) { gap += pass(c.playingLine()!); c.newTake(); }
    expect(gap / 4).toBeGreaterThan(2);
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.contour?.values).toHaveLength(256);
    c.dropContour();
    expect(c.ui.contour).toBeNull();
    c.followQurve(q.file);
    c.receive("enkerliLibraryItem", { file: q.file, text: JSON.stringify({ kind: "qurve" }) });
    expect(c.message).toBe("Rising qurve isn't a qurve GloriArp can follow.");
  });

  it("steers with the theory sliders, each a steering choice", () => {
    const { h, c } = ready();
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    const before = h.last("gloriarpSetClip");
    c.setShape("motifs", 1);
    c.setShape("motifs", 0.9);
    expect(c.ui.shape.motifs).toBe(0.9);
    expect(h.last("gloriarpSetClip")).not.toEqual(before);
    expect(c.choices.filter((x) => x.signal === "slider")).toHaveLength(1);
    expect(c.choices.at(-1)).toMatchObject({ dimension: "line", kept: "more: Motifs return" });
  });

  it("asks for its model again when a session comes back", () => {
    const { h, c } = ready();
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    const h2 = fakeHost();
    const c2 = new Controller(h2);
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: h.last("gloriarpSetClip") });
    expect(h2.last("enkerliLibraryLoad")).toEqual({ file: entry.file });
    c2.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(c2.take).not.toBeNull();
  });

  it("shows its model, Busy, Range and Key on the built page", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: () => {} }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "Dm7 | G7" }, live: null, pending: [], clip: null });
    (doc.querySelector('#modes button[data-mode="melody"]') as HTMLButtonElement).click();
    receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    (doc.querySelector('#source input[value="scores"]') as HTMLInputElement).click();
    expect((doc.getElementById("scoresRow") as HTMLElement).hidden).toBe(false);
    expect((doc.getElementById("wanderLabel") as HTMLElement).hidden).toBe(true);
    expect((doc.getElementById("shaping") as HTMLElement).hidden).toBe(true);
    const opts = [...(doc.getElementById("scoreModel") as HTMLSelectElement).options].map((o) => o.textContent);
    expect(opts).toContain("Scores test (94 lines)");
    // Choose the model; the line shows with its piano roll and analysis, and Offer three shows three cards.
    const sel = doc.getElementById("scoreModel") as HTMLSelectElement;
    sel.value = entry.file;
    sel.dispatchEvent(new dom.window.Event("change"));
    receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(doc.querySelector("#lineAnalysis svg.roll")).not.toBeNull();
    expect(doc.querySelector("#lineAnalysis li")!.textContent).toMatch(/notes a beat/);
    (doc.getElementById("offerLines") as HTMLButtonElement).click();
    expect(doc.querySelectorAll("#offers .offer")).toHaveLength(3);
    (doc.querySelector("#offers .offer button") as HTMLButtonElement).click();
    expect(doc.querySelectorAll("#offers .offer.on")).toHaveLength(1);
    dom.window.close();
  });

  it("opens a model from a file, keeps it in the library, and plays it", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | F | G7 | C" }, live: null, pending: [], clip: null });
    c.setMode("bass");
    c.receive("fileOpened", { name: "score-lines.json", b64: toBase64(new TextEncoder().encode(JSON.stringify(model))) });
    expect(h.last("enkerliLibrarySave").file).toMatch(/^tiny-test-model-/);
    expect(c.ui.source).toBe("scores");
    expect(h.last("gloriarpSetClip").notes.every((n: CapturedNote) => n.pitch < 64)).toBe(true);
  });
});

describe("the beats source: whole-kit grooves from a model trained on the Groove MIDI Dataset", () => {
  const model = JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/drum-grooves-tiny.json"), "utf8"));
  const item = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", payload: model };
  const entry = { file: "grooves-test-beef1234.json", id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", facets: { bars: 40 } };

  const ready = () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 0, 10);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | F | G | C", bars: 4, rounds: 2, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("drums");
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    c.chooseDrumModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    return { h, c };
  };

  it("opens a model from the library and plays a kit groove on channel 10", () => {
    const { h, c } = ready();
    expect(c.libraryDrums().map((e) => e.file)).toEqual([entry.file]);
    expect(c.ui.source).toBe("beats");
    expect(c.ui.drumModel).toEqual({ title: "Grooves test", file: entry.file });
    const clip = h.last("gloriarpSetClip");
    expect(clip.lengthQ).toBe(32);
    expect(clip.notes.length).toBeGreaterThan(20);
    expect(clip.notes.every((n: CapturedNote) => n.ch === 10)).toBe(true);
    expect(new Set(clip.notes.map((n: CapturedNote) => n.pitch)).size).toBeGreaterThan(2);
    expect(c.summary()).toContain("Grooves test");
    expect(c.grooveAnalysis().length).toBeGreaterThan(2);
  });

  it("sends the beats on the drum map chosen, with copies in other octaves when asked", () => {
    const { h, c } = ready();
    const pitches = () => new Set<number>(h.last("gloriarpSetClip").notes.map((n: CapturedNote) => n.pitch));
    const gm = pitches();
    expect([...gm].every((p) => [36, 38, 42, 46, 45, 47, 50, 49, 51].includes(p))).toBe(true);
    const count = h.last("gloriarpSetClip").notes.length;
    c.setUi({ drumMap: "pads" });
    expect([...pitches()].every((p) => p >= 36 && p <= 44)).toBe(true);
    expect(h.last("gloriarpSetClip").notes.length).toBe(count); // the same groove, moved
    c.setUi({ drumMap: "gm", drumCopies: 3 });
    expect(pitches().has(24) && pitches().has(48)).toBe(true);
    expect(h.last("gloriarpSetClip").notes.length).toBeGreaterThan(count * 2);
    c.setUi({ drumMap: "custom", drumMapNotes: "36 38", drumCopies: 0 });
    expect(c.drumMapNow().id).toBe("gm");
    expect(c.drumMaps().customOk).toBe(false);
    c.setUi({ drumMapNotes: "60 61 62 63 64 65 66 67 68" });
    expect([...pitches()].every((p) => p >= 60 && p <= 68)).toBe(true);
    expect(h.last("gloriarpUi")).toMatchObject({ drumMap: "custom", drumMapNotes: "60 61 62 63 64 65 66 67 68" });
  });

  it("moves the hits into a pocket: laid back, pushing, swing and looseness, and the pocket words measure it", () => {
    const { h, c } = ready();
    const starts = () => h.last("gloriarpSetClip").notes.map((n: CapturedNote) => n.start) as number[];
    const grid = starts();
    c.setUi({ pocketLay: 1 });
    expect(starts()).not.toEqual(grid);
    c.setGrooveWord("laid back");
    expect(c.wordMeasure("groove")!.value).toBeGreaterThan(0.6);
    c.setUi({ pocketLay: -1 });
    expect(c.wordMeasure("groove")!.value).toBeLessThan(0.4);
    c.setUi({ pocketLay: 0, pocketSwing: 0.67 });
    c.setGrooveWord("swung");
    expect(c.wordMeasure("groove")!.value).toBeGreaterThan(0.6);
    expect(h.last("gloriarpUi")).toMatchObject({ pocketLay: 0, pocketSwing: 0.67, pocketLoose: 0 });
  });

  it("leans different parts, drifts, swings in kinds and levels, accents, and says what it set and what the beats measure", () => {
    const { h, c } = ready();
    const clip = () => h.last("gloriarpSetClip").notes as CapturedNote[];
    c.setUi({ pocketSwing: 0.5, pocketLevel: 8, pocketKind: "layered" });
    expect(c.pocketNow()).toMatchObject({ swing: 0.5, level: 8, kind: "layered", lean: "backbeat", shape: "even" });
    expect(c.pocketWords()).toMatch(/Swing set to triplet swing, 2 to 1 on the eighths, the ride hardest\. The beats measure .* on the eighths/);
    c.receive("transport", { bpm: 200 });
    c.setUi({ pocketTempo: true });
    expect(c.pocketWords()).toMatch(/at 200 BPM/);
    expect(c.pocketWords()).not.toMatch(/triplet/);       // lighter at 200 BPM
    const before = clip().map((n) => n.vel);
    c.setUi({ pocketAccent: 1 });
    expect(clip().map((n) => n.vel)).not.toEqual(before);
    c.setUi({ pocketLay: 1, pocketLean: "kit", pocketShape: "builds", pocketDrift: 0.5 });
    expect(c.pocketWords()).toMatch(/The whole kit laid back, grows over each phrase\./);
    expect(h.last("gloriarpUi")).toMatchObject({ pocketLean: "kit", pocketShape: "builds", pocketDrift: 0.5, pocketKind: "layered", pocketLevel: 8, pocketTempo: true, pocketAccent: 1 });
    // a saved session with nonsense in it comes back to the defaults
    const { c: d } = ready();
    d.receive("gloriarpSession", { ui: { pocketLean: "sideways", pocketShape: 3, pocketKind: "", pocketLevel: 12, pocketTempo: "yes", pocketDrift: 4, pocketAccent: -1 } });
    expect(d.pocketNow()).toMatchObject({ lean: "backbeat", shape: "even", kind: "even", level: 16, tempo: false, drift: 0, accent: 0 });
  });

  it("says when the app's own clock is on but not running, and when Play is off", () => {
    const { c } = ready();
    let now = 1000;
    c.clock = () => now;
    c.receive("transport", { host: false, playing: false, clock: true, beat: -1 });
    c.setSettings({ clock: true });
    expect(c.clockWarning()).toBe("");
    now += 2500;
    expect(c.clockWarning()).toMatch(/no audio stream is open/);
    c.receive("transport", { host: false, playing: true, clock: true, beat: 1 });
    c.setSettings({ playing: false });
    expect(c.clockWarning()).toMatch(/Play is off/);
    c.setSettings({ playing: true });
    expect(c.clockWarning()).toBe("");       // an older plugin that doesn't count says nothing more
    c.receive("transport", { host: true, playing: false });
    expect(c.clockWarning()).toBe("");
  });

  it("says where notes stop when the clock runs and Play is on, from the engine's counts", () => {
    const { c } = ready();
    let now = 1000;
    c.clock = () => now;
    c.setSettings({ clock: true, playing: true });
    const t = (o: object) => c.receive("transport", { host: false, playing: true, clock: true, beat: 1, sent: 0, refused: 0, clipNotes: 8, tapping: false, slot: 0, ...o });
    t({ clipNotes: 0 });
    expect(c.clockWarning()).toMatch(/no take has reached/);
    t({ tapping: true, gated: true, slot: REST_SLOT });
    expect(c.clockWarning()).toMatch(/no chord pad is chosen/);
    t({ tapping: true, gated: false, slot: REST_SLOT, sent: 4 });   // beats aren't grouped: they play whole
    expect(c.clockWarning()).toMatch(/4 notes sent/);
    t({ refused: 3 });
    expect(c.clockWarning()).toMatch(/couldn't pass on 3/);
    t({ sent: 12 });
    expect(c.clockWarning()).toMatch(/12 notes sent .* GloriArp Virtual Out/);
    now += 5000;
    t({ sent: 12 });
    expect(c.clockWarning()).toMatch(/no notes have gone out/);
  });

  it("records grooves moved on from and kept as rhythm choices", () => {
    const { h, c } = ready();
    const first = h.last("gloriarpSetClip");
    c.newTake();
    expect(h.last("gloriarpSetClip")).not.toEqual(first);
    expect(c.choices.at(-1)).toMatchObject({ dimension: "rhythm", signal: "skip", kept: null });
    expect(c.choices.at(-1)!.offered[0]!.id).toMatch(/^beats:Grooves test:funk:seed 1:4x2:/);
    const kept = c.keepTake()!;
    expect(kept.facets).toMatchObject({ source: "beats", drumModel: "Grooves test" });
  });

  it("offers three grooves side by side and records the one picked", () => {
    const { h, c } = ready();
    c.offerGrooves();
    expect(c.drumOffers).toHaveLength(3);
    expect(new Set(c.drumOffers.map((o) => o.seed)).size).toBe(3);
    const before = h.last("gloriarpSetClip");
    c.pickGroove(1);
    expect(c.ui.seed).toBe(c.drumOffers[1]!.seed);
    expect(h.last("gloriarpSetClip")).not.toEqual(before);
    expect(c.choices.at(-1)).toMatchObject({ dimension: "rhythm", signal: "pick", kept: c.drumOffers[1]!.id });
    expect(c.choices.at(-1)!.offered[0]!.traits).toHaveProperty("backbeat");
  });

  it("plays over a progression ProgGenie kept in the library (one progression everywhere)", () => {
    const { h, c } = ready();
    const prog = { file: "prog-rain.json", id: "g1", kind: "progression", format: "proggenie-progression", title: "Rainy turnaround", savedAt: "",
      facets: { key: "C major", chords: "Cmaj7 | Am7 | Dm7 | G7" } };
    const bare = { file: "prog-bare.json", id: "g2", kind: "progression", format: "proggenie-progression", title: "No chords", savedAt: "" };
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry, prog, bare] });
    expect(c.libraryProgressions().map((e) => e.file)).toEqual([prog.file]);
    c.setUi({ follow: true });
    c.playOverProgression(prog.file);
    expect(c.ui.follow).toBe(false);
    expect(c.ui.progression).toBe(prettyChordText("Cmaj7 | Am7 | Dm7 | G7"));
    expect(h.last("gloriarpUi")).toMatchObject({ progression: c.ui.progression });
    expect(c.message).toBe("Playing over Rainy turnaround (C major), from ProgGenie.");
    c.playOverProgression("nope.json");
    expect(c.ui.progression).toBe(prettyChordText("Cmaj7 | Am7 | Dm7 | G7"));
  });

  it("holds a kit piece to Serpe's pattern from the library, and the model plays the rest (full beats)", () => {
    const { h, c } = ready();
    const pat = { file: "serpe-tresillo.json", id: "p1", kind: "pattern", format: "upi", title: "tresillo (10010010)", savedAt: "" };
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry, pat] });
    expect(c.serpePatterns().map((e) => e.file)).toEqual([pat.file]);
    c.holdPattern(pat.file);
    expect(h.last("enkerliLibraryLoad")).toEqual({ file: pat.file });
    c.receive("enkerliLibraryItem", { file: pat.file, text: JSON.stringify({ envelope: "enkerli-library-item", kind: "pattern", format: "upi", title: pat.title, payload: { upi: "10010010" } }) });
    expect(c.ui).toMatchObject({ holdVoice: "kick", holdUpi: "10010010" });
    expect(c.message).toMatch(/Holding the kick/);
    const kicks = (h.last("gloriarpSetClip").notes as CapturedNote[]).filter((n) => n.pitch === 36).map((n) => Math.round(n.start * 4));
    // the tresillo, twice a bar (eight sixteenths, cycling), over 4 bars × 2 rounds, give or take the drummers' timing
    expect(kicks.length).toBe(6 * 4 * 2);
    expect(kicks.slice(0, 6)).toEqual([0, 3, 6, 8, 11, 14]);
    expect(h.sent.filter((m) => m.id === "gloriarpSetClip").length).toBeGreaterThan(1);
  });

  it("keeps a beats take as a groove too, when Keep is pressed, with the held piece marked", () => {
    const { h, c } = ready();
    c.setUi({ holdVoice: "snare", holdUpi: "0000100000001000" }, { isNew: true });
    const take = c.keepTake()!;
    const grooves = h.sent.filter((m) => m.id === "enkerliLibrarySave").map((m) => JSON.parse(m.payload.text)).filter((x) => x.format === "mtilt-groove");
    expect(grooves).toHaveLength(1);
    expect(grooves[0]).toMatchObject({ kind: "pattern", title: take.title });
    expect(grooves[0].facets).toMatchObject({ groove: true, held: "snare" });
    expect(grooves[0].provenance.derivedFrom).toEqual([{ id: take.id, role: "take" }]);
    const snare = grooves[0].payload.lanes.find((l: { name: string }) => l.name === "snare");
    expect(snare.heldUpi).toBe("0000100000001000");
    c.keepTake();
    expect(h.sent.filter((m) => m.id === "enkerliLibrarySave").map((m) => JSON.parse(m.payload.text)).filter((x) => x.format === "mtilt-groove")).toHaveLength(1);
  });

  it("says when a pattern can't be held, and plays the model's own groove", () => {
    const { h, c } = ready();
    c.setUi({ holdVoice: "kick", holdUpi: "not a pattern" }, { isNew: true });
    expect(c.message).toMatch(/couldn't be read as a pattern/);
    expect(h.last("gloriarpSetClip").notes.length).toBeGreaterThan(0);
  });

  it("puts every hit on the grid when Feel is all the way down", () => {
    const { h, c } = ready();
    c.setUi({ feel: 0 });
    const notes = h.last("gloriarpSetClip").notes as CapturedNote[];
    expect(notes.every((n) => Math.abs(n.start * 4 - Math.round(n.start * 4)) < 1e-6)).toBe(true);
  });

  it("plays nothing outside drums mode, and asks for its model again when a session comes back", () => {
    const { h, c } = ready();
    const h2 = fakeHost();
    const c2 = new Controller(h2);
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: h.last("gloriarpSetClip") });
    expect(h2.last("enkerliLibraryLoad")).toEqual({ file: entry.file });
    c.setMode("melody");
    expect(c.playingGroove()).toBeNull();
  });

  it("shows the beats controls, a drum grid and three cards on the built page", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: () => {} }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "C | F" }, live: null, pending: [], clip: null });
    (doc.querySelector('#modes button[data-mode="melody"]') as HTMLButtonElement).click();
    expect((doc.querySelector('#source input[value="beats"]') as HTMLInputElement).disabled).toBe(true);
    (doc.querySelector('#modes button[data-mode="drums"]') as HTMLButtonElement).click();
    receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    (doc.querySelector('#source input[value="beats"]') as HTMLInputElement).click();
    expect((doc.getElementById("beatsBox") as HTMLElement).hidden).toBe(false);
    const sel = doc.getElementById("drumModel") as HTMLSelectElement;
    sel.value = entry.file;
    sel.dispatchEvent(new dom.window.Event("change"));
    receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(doc.querySelector("#grooveView svg.roll")).not.toBeNull();
    expect([...(doc.getElementById("drumStyle") as HTMLSelectElement).options].length).toBeGreaterThan(3);
    (doc.getElementById("offerGrooves") as HTMLButtonElement).click();
    expect(doc.querySelectorAll("#grooveOffers .offer")).toHaveLength(3);
    (doc.querySelector("#grooveOffers .offer button") as HTMLButtonElement).click();
    expect(doc.querySelectorAll("#grooveOffers .offer.on")).toHaveLength(1);
    dom.window.close();
  });
});

describe("a word on the score lines: say it, compare, and steer from less to all in", () => {
  const model = JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/score-lines-tiny.json"), "utf8"));
  const item = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", payload: model };
  const entry = { file: "scores-test-abcd1234.json", id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", facets: { lines: 94 } };
  const ready = () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 10, 10);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    return { h, c };
  };
  const height = (c: Controller) => { const l = c.playingLine()!.line; return l.reduce((a, n) => a + n.pitch, 0) / l.length; };

  it("records what is said of the line playing as word choices, and keeps the line", () => {
    const { h, c } = ready();
    expect(c.wordLabel()).toBe("cheesy");
    c.sayOfLine(0.67);
    const said = c.ui.wordAnswers.at(-1)!;
    expect(said).toMatchObject({ signal: "word", word: "cheesy", amount: 0.67, dimension: "line" });
    expect(c.ui.wordLines[said.offered[0]!.id]!.line.length).toBeGreaterThan(4);
    c.wordWorks("great");
    expect(c.ui.wordAnswers.at(-1)).toMatchObject({ signal: "like", word: "cheesy" });
    expect(h.last("gloriarpUi").wordAnswers).toHaveLength(2);
    // Not enough to steer on yet.
    c.steerWord(1);
    expect(c.ui.wordSteer).toBeNull();
    expect(c.message).toMatch(/two answers/);
  });

  it("learns from picks among three and amounts, then steers along the word", () => {
    const { h, c } = ready();
    // A listener for the test only: here "cheesy" means high lines. It proves the plumbing, not a meaning.
    for (let k = 0; k < 6; k++) {
      c.offerLines();
      const hs = c.offers.map((o) => o.result.line.reduce((a, n) => a + n.pitch, 0) / o.result.line.length);
      c.wordPick(hs.indexOf(Math.max(...hs)), true);
      c.wordPick(hs.indexOf(Math.min(...hs)), false);
    }
    expect(c.ui.wordAnswers.filter((x) => x.signal === "word")).toHaveLength(24);
    const st = c.wordStatus();
    expect(st.held!.of).toBeGreaterThan(10);
    expect(st.held!.right / st.held!.of).toBeGreaterThan(0.6);
    c.steerWord(0);
    const low = height(c);
    expect(c.steered).toMatchObject({ word: "cheesy", of: 10, rank: 0 });
    c.steerWord(1);
    expect(c.steered!.of).toBe(20);
    expect(height(c)).toBeGreaterThan(low);
    expect(h.last("gloriarpSetClip").notes.length).toBeGreaterThan(4);
    c.newTake();
    expect(c.choices.at(-1)!.offered[0]!.id).toMatch(/:cheesy at 1$/);
    c.steerWord(null);
    expect(c.steered).toBeNull();
  });

  it("keeps each word's answers apart, and brings them back with the session", () => {
    const { h, c } = ready();
    c.sayOfLine(1);
    c.setWord("Décousu");
    expect(c.ui.word).toBe("meandering");
    c.sayOfLine(-1);
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.wordAnswers.map((x) => x.word)).toEqual(["cheesy", "meandering"]);
  });

  it("shows the word box with its buttons named for the word on the built page", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: () => {} }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7" }, live: null, pending: [], clip: null });
    (doc.querySelector('#modes button[data-mode="melody"]') as HTMLButtonElement).click();
    receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    (doc.querySelector('#source input[value="scores"]') as HTMLInputElement).click();
    const sel = doc.getElementById("scoreModel") as HTMLSelectElement;
    sel.value = entry.file;
    sel.dispatchEvent(new dom.window.Event("change"));
    receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(doc.getElementById("wordNot")!.textContent).toBe("not cheesy");
    expect(doc.getElementById("worksGreat")!.textContent).toBe("So cheesy it's good");
    expect((doc.getElementById("wordSteerOn") as HTMLInputElement).disabled).toBe(true);
    (doc.getElementById("wordVery") as HTMLButtonElement).click();
    expect(doc.getElementById("wordNote")!.textContent).toMatch(/1 answer so far/);
    (doc.getElementById("offerLines") as HTMLButtonElement).click();
    expect(doc.querySelectorAll("#offers .offer .wordPick")).toHaveLength(6);
    (doc.querySelector("#offers .offer .wordPick") as HTMLButtonElement).click();
    expect((doc.getElementById("wordSteerOn") as HTMLInputElement).disabled).toBe(false);
    dom.window.close();
  });
});

describe("meandering: leaving and not coming back", () => {
  const model = JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/score-lines-tiny.json"), "utf8"));
  const item = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", payload: model };
  const entry = { file: "scores-test-abcd1234.json", id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", facets: { lines: 94 } };

  it("starts from the hint it was given, which can be changed, and still learns from the answers", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    c.chooseScoreModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(c.wordHints()).toEqual([]);
    c.setWord("meandering");
    expect(c.wordHints()).toEqual(["returns"]);
    expect(c.wordStatus().hint).toBe("leaving and not coming back");
    for (let k = 0; k < 4; k++) {
      c.offerLines();
      const ends = c.offers.map((o) => Math.abs(o.result.line.at(-1)!.pitch - o.result.line[0]!.pitch));
      c.wordPick(ends.indexOf(Math.max(...ends)), true);
    }
    const st = c.wordStatus();
    expect(st.answers).toBe(8);
    expect(st.held!.of).toBeGreaterThan(4);
    c.setWordHint("");
    expect(c.wordHints()).toEqual([]);
    expect(h.last("gloriarpUi").wordHints).toEqual({ meandering: [] });
    c.setWord("cheesy");
    expect(c.wordHints()).toEqual([]);
  });
});

describe("words for grooves on the beats", () => {
  const model = JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/drum-grooves-tiny.json"), "utf8"));
  const item = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", payload: model };
  const entry = { file: "grooves-test-beef1234.json", id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", facets: { bars: 40 } };
  const ready = () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 11, 0);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | F | G | C", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("drums");
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    c.chooseDrumModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    return { h, c };
  };

  it("says a groove word, keeps it apart from line words, and steers once it has answers", () => {
    const { h, c } = ready();
    expect(c.grooveWordLabel()).toBe("laid back");
    expect(c.grooveTerms()).toContain("pushing");
    c.sayOfGroove(0.67);
    expect(c.ui.wordAnswers.at(-1)).toMatchObject({ signal: "word", word: "laid back", amount: 0.67, dimension: "rhythm" });
    // One answer is too few to learn from, so steering starts from the measure of laid back (kick and snare behind the beat).
    c.steerGrooveWord(1);
    expect(c.grooveSteered).toMatchObject({ word: "laid back", carried: "measure" });
    c.steerGrooveWord(null);
    // A listener for the test: laid back means a late snare. Plumbing only.
    for (let k = 0; k < 5; k++) {
      c.offerGrooves();
      const late = c.drumOffers.map((o) => { const s = o.result.hits.filter((x) => x.voice === 1); return s.reduce((a, x) => a + x.off, 0) / Math.max(1, s.length); });
      c.grooveWordPick(late.indexOf(Math.max(...late)), true);
    }
    c.setGrooveWordHint("feel");
    expect(c.grooveWordHints()).toEqual(["feel"]);
    expect(c.wordHints()).toEqual([]); // the line word's hints are its own
    const st = c.grooveWordStatus();
    expect(st.answers).toBe(11);
    expect(st.hint).toBe("feel: timing and loudness");
    c.steerGrooveWord(1);
    expect(c.grooveSteered).toMatchObject({ word: "laid back", of: 20 });
    expect(h.last("gloriarpSetClip").notes.every((n: CapturedNote) => n.ch === 10)).toBe(true);
    c.newTake();
    expect(c.choices.at(-1)!.offered[0]!.id).toMatch(/:laid back at 1$/);
    // The line word sees none of these.
    c.setMode("melody");
    expect(c.wordStatus().answers).toBe(0);
  });

  it("shows the groove word box on the built page", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: () => {} }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "C | F" }, live: null, pending: [], clip: null });
    (doc.querySelector('#modes button[data-mode="drums"]') as HTMLButtonElement).click();
    receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    (doc.querySelector('#source input[value="beats"]') as HTMLInputElement).click();
    const sel = doc.getElementById("drumModel") as HTMLSelectElement;
    sel.value = entry.file;
    sel.dispatchEvent(new dom.window.Event("change"));
    receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    expect(doc.getElementById("gwNot")!.textContent).toBe("not laid back");
    expect([...doc.querySelectorAll("#drumMap option")].map((o) => (o as HTMLOptionElement).value)).toEqual(["gm", "pads", "suite", "custom"]);
    expect(doc.querySelectorAll("#drumCopies option")).toHaveLength(5);
    expect(doc.getElementById("drumMapNotesLabel")!.hidden).toBe(true);
    expect([...doc.querySelectorAll("#grooveWordList option")].map((o) => (o as HTMLOptionElement).value)).toContain("stiff");
    (doc.getElementById("gwVery") as HTMLButtonElement).click();
    expect(doc.getElementById("grooveWordNote")!.textContent).toMatch(/1 answer so far/);
    (doc.getElementById("offerGrooves") as HTMLButtonElement).click();
    expect(doc.querySelectorAll("#grooveOffers .offer .wordPick")).toHaveLength(6);
    dom.window.close();
  });
});

describe("the band: drums, bass and keys that plan each bar together (docs/BAND.md)", () => {
  const lesson = readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/band-lesson.mid"));
  const motifs = readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/band-lesson-profile.motifs.json"), "utf8");
  const ready = () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 12, 0);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "Dm7 | G7 | Cmaj7 | Em7 A7", bars: 4, rounds: 2, keepTakes: false }, live: null, pending: [], clip: null });
    c.setUi({ source: "band" });
    return { h, c };
  };

  it("plays the three parts over Play over, on channels 10, 2 and 3, in any mode", () => {
    const { h, c } = ready();
    const clip = h.last("gloriarpSetClip");
    expect(clip.lengthQ).toBe(32);
    expect(new Set(clip.notes.map((n: CapturedNote) => n.ch))).toEqual(new Set([2, 3, 10]));
    expect(c.bandPlans()).toHaveLength(8);
    expect(c.summary()).toMatch(/^The band, Funk: Drums lead/);
    c.setMode("drums");
    expect(new Set(h.last("gloriarpSetClip").notes.map((n: CapturedNote) => n.ch))).toEqual(new Set([2, 3, 10]));
  });

  it("follows the leader more as Follow rises, and a silent part still shapes the plan", () => {
    const { h, c } = ready();
    c.setUi({ bandFollow: 0 });
    const loose = c.bandPlans().reduce((n, p) => n + p.locked.withBass, 0);
    c.setUi({ bandFollow: 1 });
    const tight = c.bandPlans().reduce((n, p) => n + p.locked.withBass, 0);
    expect(tight).toBeGreaterThan(loose);
    const plans = c.bandPlans();
    c.setUi({ bandParts: ["kit", "keys"] });
    expect(c.bandPlans()).toEqual(plans);
    expect(h.last("gloriarpSetClip").notes.some((n: CapturedNote) => n.ch === 2)).toBe(false);
  });

  it("learns a part from a MIDI file with Teach the band, and plays it with My style", () => {
    const { h, c } = ready();
    c.setUi({ bandTeachRole: "bass", bandTeachChannel: 2, bandFollow: 0, progression: "G7" }, { retake: false });
    c.teachBandDialog();
    expect(h.last("enkerliOpenFile")).toEqual({ patterns: "*.mid *.midi" });
    c.receive("fileOpened", { name: "Lesson.mid", b64: toBase64(new Uint8Array(lesson)) });
    expect(c.message).toMatch(/the bass learned 4 bar\(s\) of Funk from Lesson\.mid \(channel 2\)/);
    expect(c.ui.bandProfile?.title).toBe("My band profile");
    const bass = h.last("gloriarpSetClip").notes.filter((n: CapturedNote) => n.ch === 2 && n.start < 4);
    expect(bass.map((n: CapturedNote) => n.start)).toEqual([0, 0.75, 1.5, 2.5, 3.5]);
    expect(c.bandPlans()[0]!.sources.bass).toBe("mine");
    c.setUi({ bandMine: 0 });
    expect(c.bandPlans().every((p) => p.sources.bass === "built-in")).toBe(true);
    // the next MIDI file opened goes back to the mode's model
    c.receive("fileOpened", { name: "Lesson.mid", b64: toBase64(new Uint8Array(lesson)) });
    expect(c.message).toMatch(/^Learned Lesson\.mid/);
  });

  it("opens Motifs Band's profile, keeps it in the library local-only, and loads it back", () => {
    const { h, c } = ready();
    c.receive("fileOpened", { name: "Lesson-profile.json", b64: toBase64(new TextEncoder().encode(motifs)) });
    expect(c.ui.bandProfile?.title).toBe("Lesson-profile");
    c.keepBandProfile();
    const saved = h.last("enkerliLibrarySave");
    const item = JSON.parse(saved.text);
    expect(item).toMatchObject({ kind: "style-model", format: "band-rhythm-profile", facets: { localOnly: true } });
    expect(c.libraryBandProfiles().map((e) => e.file)).toEqual([saved.file]);
    c.forgetBandProfile();
    expect(c.ui.bandProfile).toBeNull();
    c.chooseBandProfile(saved.file);
    c.receive("enkerliLibraryItem", { file: saved.file, text: saved.text });
    expect(c.ui.bandProfile?.title).toBe("Lesson-profile");
    // and it comes back with the session
    const c2 = new Controller(fakeHost());
    c2.receive("gloriarpSession", { settings: {}, ui: h.last("gloriarpUi"), live: null, pending: [], clip: null });
    expect(c2.ui.bandProfile?.profile).toEqual(c.ui.bandProfile?.profile);
  });

  it("keeps a band take with its channels and how it was played", () => {
    const { c } = ready();
    const kept = c.keepTake()!;
    expect(kept.facets).toMatchObject({ source: "band", bandStyle: "Funk", leader: "kit" });
    const notes = (kept.payload as any).notes as Array<{ channel: number }>;
    expect(new Set(notes.map((n) => n.channel))).toEqual(new Set([1, 2, 9]));
    expect(c.takeName()).toMatch(/^Band Funk band take/);
  });

  it("can take its drums from the groove model chosen for the beats", () => {
    const model = JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/drum-grooves-tiny.json"), "utf8"));
    const item = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", payload: model };
    const entry = { file: "grooves-test-beef1234.json", id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "" };
    const { c } = ready();
    c.receive("enkerliLibrary", { dir: "/lib", items: [entry] });
    c.chooseDrumModel(entry.file);
    c.receive("enkerliLibraryItem", { file: entry.file, text: JSON.stringify(item) });
    c.setUi({ source: "band", bandModelDrums: true });
    expect(c.bandPlans().every((p) => p.sources.kit === "model")).toBe(true);
    expect(c.summary()).toContain("Drums from “Grooves test”");
  });

  it("shows the band's controls and the first bar's plan on the built page", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const posted: any[] = [];
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: (s: string) => posted.push(JSON.parse(s.slice("enkerli ".length))) }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "Dm7 | G7" }, live: null, pending: [], clip: null });
    (doc.querySelector('#modes button[data-mode="drums"]') as HTMLButtonElement).click();
    expect((doc.getElementById("bandBox") as HTMLElement).hidden).toBe(true);
    (doc.querySelector('#source input[value="band"]') as HTMLInputElement).click();
    expect((doc.getElementById("bandBox") as HTMLElement).hidden).toBe(false);
    expect((doc.getElementById("harmony") as HTMLElement).hidden).toBe(false);   // the band needs chords, even in drums mode
    expect(doc.getElementById("bandPlan")!.textContent).toMatch(/^Bar 1 as planned: Dm7 → G7\nKick/);
    const leader = doc.getElementById("bandLeader") as HTMLSelectElement;
    leader.value = "bass";
    leader.dispatchEvent(new dom.window.Event("change"));
    expect(doc.getElementById("summary")!.textContent).toMatch(/Bass lead/);
    const clip = posted.filter((m) => m.id === "gloriarpSetClip").pop()!.payload;
    expect(new Set(clip.notes.map((n: CapturedNote) => n.ch))).toEqual(new Set([2, 3, 10]));
    expect((doc.getElementById("bandMine") as HTMLInputElement).disabled).toBe(true);   // nothing taught yet
  });
});

describe("shared axes: a word carried from grooves to lines", () => {
  const read = (f: string) => JSON.parse(readFileSync(join(__dirname, "../../../packages/learner/src/fixtures", f), "utf8"));
  const drums = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", payload: read("drum-grooves-tiny.json") };
  const drumEntry = { file: "grooves-test-beef1234.json", id: "beef1234", kind: "style-model", format: "drum-groove-model", title: "Grooves test", savedAt: "", facets: { bars: 40 } };
  const scores = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", payload: read("score-lines-tiny.json") };
  const scoreEntry = { file: "scores-test-abcd1234.json", id: "abcd1234", kind: "style-model", format: "score-line-model", title: "Scores test", savedAt: "", facets: { lines: 94 } };

  it("places a groove word on the axes, then guesses with it for lines until answers there take over", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 12, 0);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("drums");
    c.receive("enkerliLibrary", { dir: "/lib", items: [drumEntry, scoreEntry] });
    c.chooseDrumModel(drumEntry.file);
    c.receive("enkerliLibraryItem", { file: drumEntry.file, text: JSON.stringify(drums) });
    c.setGrooveWord("bright");
    // A listener for the test: "bright" grooves have the most hats and cymbals. Plumbing only.
    const high = (o: { result: { hits: Array<{ voice: number }> } }) => o.result.hits.filter((x) => [2, 3, 6, 7, 8].includes(x.voice)).length / Math.max(1, o.result.hits.length);
    for (let k = 0; k < 5; k++) {
      c.offerGrooves();
      const hs = c.drumOffers.map(high);
      c.grooveWordPick(hs.indexOf(Math.max(...hs)), true);
      c.grooveWordPick(hs.indexOf(Math.min(...hs)), false);
    }
    expect(c.axesWords("groove").here[0]).toBe("bright");
    expect(c.axesNow("groove")).not.toBeNull();

    c.setMode("melody");
    c.chooseScoreModel(scoreEntry.file);
    c.receive("enkerliLibraryItem", { file: scoreEntry.file, text: JSON.stringify(scores) });
    c.setWord("bright");
    const ax = c.axesWords("line");
    expect(ax.here).toEqual([]);
    expect(ax.carried[0]).toBe("bright");
    expect(c.chordsOnAxes().length).toBeGreaterThanOrEqual(0);
    // No answers about lines, yet it steers: the guess from grooves.
    c.steerWord(0);
    expect(c.steered).toMatchObject({ word: "bright", carried: "grooves", rank: 0 });
    const low = c.axesNow("line")!.bright;
    c.steerWord(1);
    expect(c.steered).toMatchObject({ carried: "grooves", of: 20, rank: 19 });
    expect(c.axesNow("line")!.bright).toBeGreaterThan(low);
  });

  it("plays with tastes: steers sweet and bitter from studies of sound and taste, before any answer", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 12, 30);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [drumEntry, scoreEntry] });
    c.chooseScoreModel(scoreEntry.file);
    c.receive("enkerliLibraryItem", { file: scoreEntry.file, text: JSON.stringify(scores) });
    expect(c.tastes().map((t) => t.id)).toEqual(["sweet", "sour", "bitter", "salty", "umami", "crunchy", "creamy", "sticky"]);
    c.tryTaste("line", "sweet");
    expect(c.ui.word).toBe("sweet");
    expect(c.steered).toMatchObject({ word: "sweet", carried: "studies", at: 0.8 });
    expect(c.axesWords("line")).toMatchObject({ from: "studies", here: [] });
    expect(c.axesWords("line").carried).toContain("bright");
    const sweet = c.axesNow("line")!;
    c.tryTaste("line", "bitter");
    const bitter = c.axesNow("line")!;
    expect(sweet.bright - sweet.rough).toBeGreaterThan(bitter.bright - bitter.rough);
    c.newTake();
    expect(c.choices.at(-1)!.offered[0]!.id).toMatch(/:bitter at 0.8$/);
    // Grooves too.
    c.setMode("drums");
    c.chooseDrumModel(drumEntry.file);
    c.receive("enkerliLibraryItem", { file: drumEntry.file, text: JSON.stringify(drums) });
    c.tryTaste("groove", "crunchy");
    expect(c.grooveSteered).toMatchObject({ word: "crunchy", carried: "studies" });
  });

  it("shows the taste buttons on the built page", async () => {
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: () => {} }; },
    });
    const doc = dom.window.document;
    expect([...doc.querySelectorAll("#tasteLines button")].map((b) => b.textContent)).toContain("umami");
    expect(doc.querySelectorAll("#tasteGrooves button")).toHaveLength(8);
    dom.window.close();
  });

  it("learns from the whole lexicon: a term starts from its place there, then from what its relatives learned", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 15, 0);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [scoreEntry] });
    c.chooseScoreModel(scoreEntry.file);
    c.receive("enkerliLibraryItem", { file: scoreEntry.file, text: JSON.stringify(scores) });
    expect(c.lineTerms()).toContain("modal interchange");
    c.setWord("froid");
    expect(c.ui.word).toBe("cold");
    expect(c.axesWords("line")).toMatchObject({ from: "lexicon", here: [] });
    c.steerWord(1);
    expect(c.steered).toMatchObject({ word: "cold", carried: "lexicon" });
    // A listener for the test: "warm" lines are the lowest. Plumbing only.
    c.setWord("warm");
    const height = (o: { result: { line: Array<{ pitch: number }> } }) => o.result.line.reduce((a, n) => a + n.pitch, 0) / o.result.line.length;
    for (let k = 0; k < 5; k++) {
      c.offerLines();
      const hs = c.offers.map(height);
      c.wordPick(hs.indexOf(Math.min(...hs)), true);
      c.wordPick(hs.indexOf(Math.max(...hs)), false);
    }
    expect(c.axesWords("line").here.length).toBeGreaterThan(0);
    c.setWord("cold");
    expect(c.axesWords("line")).toMatchObject({ from: "related", via: ["not warm"] });
    const book = c.book();
    expect(book.length).toBeGreaterThan(150);
    expect(book.find((e) => e.id === "modal interchange")).toMatchObject({ kind: "technical", fr: "emprunt modal" });
    expect(book.find((e) => e.id === "cinematic")!.sources.length).toBe(3);
    expect(book.find((e) => e.id === "pad")!.kind).toBe("functional");
    const warm = book.find((e) => e.id === "warm")!;
    expect(warm.defs.length).toBeGreaterThanOrEqual(3);
    expect(warm.defStatus).toBe("Sources differ");
    expect(warm.defs.some((x) => x.by === "Wikipedia, Tube sound")).toBe(true);
  });

  it("measures technical terms, steers by the measure, and says how far answers agree with it", () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 16, 0);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Fm | G7 | C", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [scoreEntry, drumEntry] });
    c.chooseScoreModel(scoreEntry.file);
    c.receive("enkerliLibraryItem", { file: scoreEntry.file, text: JSON.stringify(scores) });
    c.setWord("modal interchange");
    expect(c.wordMeasure("line")).toMatchObject({ of: "chords", value: 0.5, says: "1 of 4 chords borrowed from the parallel minor", agree: null });
    c.setWord("disjoint");
    expect(c.ui.word).toBe("leapy");
    const leaps = () => c.wordMeasure("line")!.value;
    c.steerWord(0);
    expect(c.steered).toMatchObject({ word: "leapy", carried: "measure", rank: 0 });
    const low = leaps();
    c.steerWord(1);
    expect(leaps()).toBeGreaterThanOrEqual(low);
    c.steerWord(null);
    // Answers that follow the measure agree with it.
    for (let k = 0; k < 4; k++) {
      c.offerLines();
      const ls = c.offers.map((o) => o.result.line.reduce((n, x, i, a) => n + (i && Math.abs(x.pitch - a[i - 1]!.pitch) >= 3 ? 1 : 0), 0) / o.result.line.length);
      c.wordPick(ls.indexOf(Math.max(...ls)), true);
      c.wordPick(ls.indexOf(Math.min(...ls)), false);
    }
    expect(c.wordMeasure("line")!.agree!.r).toBeGreaterThan(0.5);
    // Grooves too.
    c.setMode("drums");
    c.chooseDrumModel(drumEntry.file);
    c.receive("enkerliLibraryItem", { file: drumEntry.file, text: JSON.stringify(drums) });
    c.setGrooveWord("loose");
    expect(c.wordMeasure("groove")!.says).toMatch(/timing spread/);
    c.steerGrooveWord(1);
    expect(c.grooveSteered).toMatchObject({ word: "loose", carried: "measure" });
  });

  it("keeps a word book: what was said, where it sits on the axes, and a word to pick from it", async () => {
    const h = fakeHost();
    const c = new Controller(h);
    c.now = () => new Date(2026, 11, 21, 13, 0);
    c.receive("gloriarpSession", { settings: {}, ui: { progression: "C | Am | F | G7", bars: 4, rounds: 1, keepTakes: false }, live: null, pending: [], clip: null });
    c.setMode("melody");
    c.receive("enkerliLibrary", { dir: "/lib", items: [scoreEntry] });
    c.chooseScoreModel(scoreEntry.file);
    c.receive("enkerliLibraryItem", { file: scoreEntry.file, text: JSON.stringify(scores) });
    c.sayOfLine(1);
    c.newTake();
    c.sayOfLine(-1);
    const book = c.book();
    expect(book[0]).toMatchObject({ id: "cheesy", fr: "quétaine", answers: 2 });
    expect(book[0]!.range.allIn).toHaveLength(1);
    expect(book.find((e) => e.id === "sour")).toMatchObject({ answers: 0, guessed: true });
    expect(book.find((e) => e.id === "sour")!.lines).toContain("bright");
    c.useWord("line", "warm");
    expect(c.wordLabel()).toBe("warm");
    // The page draws it when open.
    // @ts-ignore: jsdom ships no types here; the test only needs JSDOM.
    const { JSDOM } = await import("jsdom");
    const posts: any[] = [];
    const dom = new JSDOM(readFileSync(WEBUI, "utf8"), {
      runScripts: "dangerously",
      beforeParse(w: any) { w.TextEncoder = TextEncoder; w.__ENKERLI__ = { framework: "test", post: (m: string) => posts.push(JSON.parse(m.slice("enkerli ".length))) }; },
    });
    const doc = dom.window.document;
    const receive = (dom.window as any).__ENKERLI__.receive;
    receive("gloriarpSession", { settings: {}, ui: { progression: "C | F", wordAnswers: c.ui.wordAnswers, wordLines: c.ui.wordLines }, live: null, pending: [], clip: null });
    const box = doc.getElementById("bookBox") as HTMLDetailsElement;
    box.open = true;
    box.dispatchEvent(new dom.window.Event("toggle"));
    expect(doc.querySelector("#bookList .bookEntry strong")!.textContent).toBe("cheesy (quétaine)");
    expect(doc.querySelector("#bookList .bookEntry p")!.textContent).toMatch(/2 answers: 2 about lines\. Range so far: 1 not at all, 1 all in\./);
    (doc.querySelector('#bookList button[data-word="in the pocket"]') as HTMLButtonElement).click();
    expect(posts.filter((m) => m.id === "gloriarpUi").at(-1)!.payload.word).toBe("in the pocket");
    dom.window.close();
  });
});
