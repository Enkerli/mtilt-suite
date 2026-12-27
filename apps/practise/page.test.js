// @vitest-environment jsdom
// Practise's page as a musicker meets it in a browser: open a MIDI file, and the panel starts from it; a file
// that isn't MIDI, or has no notes, says so; with takes (the plugin), choosing one starts from it.
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { lineSmf, smfBytes } from "../../docs/excerpts/take-library.mjs";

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

describe("Practise's page", () => {
  it("starts from a MIDI file the musicker opens", async () => {
    const page = startPage({ store: store(), openMidi: async () => ({ name: "/Users/x/Arpeggio.mid", bytes: midi }) });
    expect($("from-look").hidden).toBe(true);   // no takes in a browser
    $("from-file").click();
    await until(() => $("from-say").textContent.includes("Arpeggio"));
    expect($("from-say").textContent).toBe("Practising from Arpeggio: its first four bars, at 90 BPM.");
    const { line, settings } = page.practice.state();
    expect(settings.source).toBe("take");
    expect(line.notes.map((n) => n.pitch)).toEqual([62, 65, 69, 72]);
    expect($("pr-source").selectedOptions[0].textContent).toBe("The MIDI file or take I opened (above)");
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
});
