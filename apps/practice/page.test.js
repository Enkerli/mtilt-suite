// @vitest-environment jsdom
// Practice's page as a musicker meets it in a browser: in the suite's frame, with what it hears, plays and keeps
// time by in its status row; open a MIDI file, and the panel starts from it; a file that isn't MIDI, or has no
// notes, says so; with takes (the plugin), choosing one starts from it; a line another piece sent starts it too.
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { lineSmf, smfBytes } from "../../docs/excerpts/take-library.mjs";
import { stash, receive as receiveHandoff } from "../../packages/ui/handoff.js";

const repo = join(import.meta.dirname, "../..");
const html = readFileSync(join(import.meta.dirname, "index.html"), "utf8");
const body = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
const $ = (id) => document.getElementById(id);
const until = async (f, ms = 3000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("timed out"); await new Promise((r) => setTimeout(r, 10)); } };

// A MIDI file of one bar: D, F, A, C over the quarter notes, at 90 BPM.
const midi = smfBytes(lineSmf([62, 65, 69, 72].map((note, i) => ({ onset: i * 480, duration: 440, note, velocity: 90 })), { tpb: 480, bpm: 90, name: "Arpeggio" }));

let startPage;
beforeAll(async () => {
  HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } }); };
  for (const f of ["chords.js", "player.js"]) (0, eval)(readFileSync(join(repo, "docs/excerpts", f), "utf8"));
  ({ startPage } = await import("./page.mjs"));
});
beforeEach(() => { document.body.innerHTML = body; });

const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

describe("Practice's page", () => {
  it("starts from a MIDI file the musicker opens", async () => {
    const page = startPage({ store: store(), openMidi: async () => ({ name: "/Users/x/Arpeggio.mid", bytes: midi }) });
    expect($("from-look").hidden).toBe(true);   // no takes in a browser
    $("from-file").click();
    await until(() => $("from-say").textContent.includes("Arpeggio"));
    expect($("from-say").textContent).toBe("Practising from Arpeggio: the whole of it (1 bar), at 90 BPM.");
    expect(document.querySelector(".mtf-msg").textContent).toBe("Practising from Arpeggio: the whole of it (1 bar), at 90 BPM.");
    const { line, settings } = page.practice.state();
    expect(settings.source).toBe("take");
    expect(line.notes.map((n) => n.pitch)).toEqual([62, 65, 69, 72]);
    expect($("pr-source").selectedOptions[0].textContent).toBe("The MIDI file or take I opened");
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("Arpeggio");
    expect(document.querySelector(".mtf-cur-detail").textContent).toBe("1 bar · 90 BPM · Play along");   // the take's one bar, no empty ones after it
  });

  it("says when a file isn't MIDI, and keeps the line it had", async () => {
    const page = startPage({ store: store(), openMidi: async () => ({ name: "notes.txt", bytes: new TextEncoder().encode("hello") }) });
    const before = page.practice.state().line;
    $("from-file").click();
    await until(() => $("from-say").textContent.length > 0);
    expect($("from-say").textContent).toBe("notes.txt couldn't be read: that isn't a MIDI file.");
    expect(page.practice.state().line).toBe(before);
  });

  it("lists takes where there is a shell, and starts from the one chosen", async () => {
    const page = startPage({ store: store(), takes: async () => [
      { label: "Twirl, Two rings", detail: "Twirl, 12 s", load: async () => midi },
      { label: "Gone", detail: "", load: async () => { throw new Error("its folder isn't in the takes folders"); } },
    ] });
    expect($("from-look").hidden).toBe(false);
    expect($("from-file").hidden).toBe(true);   // no MIDI file dialog offered without one
    $("from-look").click();
    await until(() => !$("from-list").hidden);
    const rows = $("from-list").querySelectorAll("button");
    expect([...rows].map((b) => b.querySelector("b").textContent)).toEqual(["Twirl, Two rings", "Gone"]);
    rows[1].click();
    await until(() => $("from-say").textContent.startsWith("Gone couldn't"));
    rows[0].click();
    await until(() => $("from-say").textContent.startsWith("Practising from"));
    expect(rows[0].getAttribute("aria-current")).toBe("true");
    expect(page.practice.state().line.notes.length).toBe(4);
  });

  it("says when there are no takes yet", async () => {
    startPage({ store: store(), takes: async () => [] });
    $("from-look").click();
    await until(() => $("from-say").textContent.startsWith("No takes"));
    expect($("from-list").hidden).toBe(true);
  });

  it("sits in the frame, with Start from beside the starters and the status row's input, output and clock", () => {
    startPage({ store: store(), openMidi: async () => null, receive: null });
    expect(document.querySelector(".mtf h1").textContent).toBe("Practice");
    expect(document.querySelector(".mtf[data-app=practice][data-context=site]")).toBeTruthy();
    expect($("pr-from").contains($("from-file"))).toBe(true);        // the MIDI file with the starters and Write a call
    expect($("pr-from").contains($("pr-write"))).toBe(true);
    const status = document.querySelector(".mtf-status").textContent;
    expect(status).toMatch(/Input\s*Listening for Web MIDI/);
    expect(status).toMatch(/Output\s*This browser/);
    expect(status).toMatch(/Clock\s*Own tempo · 84 BPM/);
    $("pr-use-keys").click();
    expect(document.querySelector(".mtf-status").textContent).toMatch(/Input\s*Computer keys/);
    expect(document.querySelector(".mtf-cont").hidden).toBe(false);   // Continue with… (greyed until something is played)
  });

  it("starts from a line another piece sent, says where it came from, and offers Play", async () => {
    const mem = new Map();
    const st = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), key: (i) => [...mem.keys()][i], get length() { return mem.size; } };
    const r = stash("practice", { from: "trace", kind: "midi", name: "sax line", filename: "sax line.mid", mime: "audio/midi", bytes: midi }, { store: st, base: "https://x.test/apps/trace/" });
    const loc = { hash: `#handoff=${r.id}`, pathname: "/apps/practice/", search: "" };
    const page = startPage({ store: store(), receive: (app) => receiveHandoff(app, { store: st, loc, history: null }) });
    await page.ready;
    const box = document.querySelector(".mtf-arrival");
    expect(box.querySelector("p").textContent).toBe("From Trace: sax line · 1 bar at 90 BPM");
    expect([...box.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Play", "Close"]);
    expect(page.practice.state().line.notes.map((n) => n.pitch)).toEqual([62, 65, 69, 72]);
    expect(mem.size).toBe(0);                                          // taken once
  });

  it("takes a longer line from another piece at its first bars, and Choose other bars goes to the From bar field", async () => {
    // ten bars, one note each, rising from C4
    const long = smfBytes(lineSmf(Array.from({ length: 10 }, (_, i) => ({ onset: i * 1920, duration: 440, note: 60 + i, velocity: 90 })), { tpb: 480, bpm: 90, name: "Long" }));
    const page = startPage({ store: store(), receive: () => ({ from: "trace", fromName: "Trace", kind: "midi", name: "long line", file: { arrayBuffer: async () => long.buffer.slice(long.byteOffset, long.byteOffset + long.byteLength) } }) });
    await page.ready;
    const box = document.querySelector(".mtf-arrival");
    expect(box.querySelector("p").textContent).toBe("From Trace: long line · 4 bars at 90 BPM (bars 1–4 of 10)");
    [...box.querySelectorAll("button")].find((b) => b.textContent === "Choose other bars").click();
    expect(document.activeElement).toBe($("pr-from-bar").parentElement.querySelector("[role=slider]"));
    expect($("pr-line-set").open).toBe(true);
    $("pr-from-bar").value = "9"; $("pr-from-bar").dispatchEvent(new Event("change"));
    expect(page.practice.state().line.notes.map((n) => n.pitch)).toEqual([68, 69]);
    expect(page.practice.state().line.bars).toBe(2);
  });

  it("names what it can't read, offers the piece that can, and changes nothing", async () => {
    const page = startPage({ store: store(), receive: () => ({ from: "fieldwork", fromName: "Fieldwork", kind: "fieldwork-study", name: "Air choir", file: { arrayBuffer: async () => new ArrayBuffer(0) } }) });
    const before = page.practice.state().line;
    await page.ready;
    const box = document.querySelector(".mtf-arrival");
    expect(box.querySelector("p").textContent).toBe("From Fieldwork: Air choir is a Fieldwork study, which Practice can't play along with. Nothing here changed.");
    expect(box.querySelector("button").textContent).toBe("Open it in Fieldwork");
    expect(page.practice.state().line).toBe(before);
  });
});
