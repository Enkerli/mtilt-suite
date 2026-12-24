// @vitest-environment jsdom
// The page in the plugin, as the shell sees it (core/PractiseCore.hpp): it asks for the session first, opens
// the panel on what the project kept, keeps a change with the project, hears notes coming in, lists the
// library's takes and opens one through the takes folders, and keeps a practice as a take.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const sent = [];
const wire = () => sent.map((s) => JSON.parse(s.slice(8)));
const $ = (id) => document.getElementById(id);
const until = async (f, ms = 3000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("timed out"); await new Promise((r) => setTimeout(r, 10)); } };
const samples = join(root, "docs/excerpts/samples");
const items = readdirSync(join(samples, "Library/items")).map((file) => ({ file, text: readFileSync(join(samples, "Library/items", file), "utf8") }));
const twirlMid = readFileSync(join(samples, "Takes/Twirl/2026-12-13 18-30-00 Two rings/take.mid"));

beforeAll(async () => {
  HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } }); };
  for (const f of ["chords.js", "player.js"]) (0, eval)(readFileSync(join(root, "docs/excerpts", f), "utf8"));
  const html = readFileSync(join(root, "apps/practise/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  localStorage.clear();
  // The shell: answers what the page asks, as PractiseCore would.
  window.__ENKERLI__ = {
    post: (s) => {
      sent.push(s);
      const { id, payload: p } = JSON.parse(s.slice(8));
      const answer = (aid, a) => setTimeout(() => window.__ENKERLI__.receive(aid, a), 0);
      if (id === "enkerliLibraryList") answer("enkerliLibrary", { items: (p.formats || []).includes("score-line-model") ? [] : items.map((i) => ({ file: i.file })) });
      if (id === "enkerliLibraryLoad") answer("enkerliLibraryItem", { file: p.file, text: items.find((i) => i.file === p.file)?.text });
      if (id === "enkerliTakesList") answer("enkerliTakes", { folders: [{ name: "2026-12-13 18-30-00 Two rings", path: "/T/Twirl/2026-12-13 18-30-00 Two rings", files: ["take.json", "take.mid"] }] });
      if (id === "enkerliTakeRead") answer("enkerliTakeFile", { path: p.path, file: p.file, b64: twirlMid.toString("base64") });
    },
  };
  await import("./main.mjs");
});

describe("Practise's page in the plugin", () => {
  it("asks for the session before it shows the panel", () => {
    expect(wire().map((m) => m.id)).toEqual(["practiseHello"]);
    expect($("pr-start")).toBe(null);
  });

  it("opens on what the project kept, and keeps a change with the project", async () => {
    window.__ENKERLI__.receive("practiseSession", { store: { "tp-practice": JSON.stringify({ bpm: 97, mode: "exchange" }) } });
    await until(() => $("pr-start"));
    expect($("pr-bpm").value).toBe("97");
    expect($("pr-exchange").checked).toBe(true);
    $("pr-bpm").value = "101"; $("pr-bpm").dispatchEvent(new Event("input")); $("pr-bpm").dispatchEvent(new Event("change"));
    await until(() => wire().some((m) => m.id === "practiseRemember"));
    const kept = wire().filter((m) => m.id === "practiseRemember").at(-1);
    expect(kept.payload.key).toBe("tp-practice");
    expect(JSON.parse(kept.payload.value).bpm).toBe(101);
  });

  it("lists the library's takes with notes, and opens one from its folder", async () => {
    $("from-look").click();
    await until(() => !$("from-list").hidden);
    const rows = [...$("from-list").querySelectorAll("button")];
    const twirl = rows.find((b) => b.textContent.includes("Two rings"));
    expect(twirl).toBeTruthy();
    twirl.click();
    await until(() => $("from-say").textContent.startsWith("Practising from"));
    expect(wire().find((m) => m.id === "enkerliTakeRead").payload).toEqual({ path: "/T/Twirl/2026-12-13 18-30-00 Two rings", file: "take.mid" });
    expect($("pr-source").value).toBe("take");
  });

  it("offers the shell's MIDI file dialog", () => {
    expect($("from-file").hidden).toBe(false);
    $("from-file").click();
    expect(wire().at(-1)).toEqual({ id: "enkerliOpenFile", payload: { patterns: "*.mid;*.midi" } });
  });
});
