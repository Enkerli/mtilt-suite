// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Menagerie's page on the site (apps/menagerie/page.mjs, no shell): the frame's status in the browser's words, and
// what arrives from another piece through packages/ui/handoff.js. Each arrival is a fresh page (one per load).
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stash } from "../../../packages/ui/handoff.js";

const root = join(import.meta.dirname, "../../..");
const html = readFileSync(join(root, "apps/menagerie/index.html"), "utf8");
const studyText = readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8");
let posted = [];

/** A small MIDI file: three notes. */
function smf() {
  const ev = [0x00, 0x90, 60, 100, 0x60, 0x80, 60, 0, 0x00, 0x90, 64, 100, 0x60, 0x80, 64, 0, 0x00, 0x90, 67, 100, 0x60, 0x80, 67, 0, 0x00, 0xff, 0x2f, 0x00];
  const len = ev.length;
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 0x4d, 0x54, 0x72, 0x6b, (len >> 24) & 255, (len >> 16) & 255, (len >> 8) & 255, len & 255, ...ev]);
}

async function freshPage(item) {
  vi.resetModules();
  localStorage.clear();
  document.head.innerHTML = "";
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  delete window.__ENKERLI__; delete window.__ENKERLI_SHELL__;
  history.replaceState(null, "", "/apps/menagerie/");
  if (item) {
    const r = stash("menagerie", item, { base: location.href });
    expect(r.ok).toBe(true);
    location.hash = `#handoff=${r.id}`;
  }
  posted = [];
  const { startPage } = await import("../../../apps/menagerie/page.mjs");
  const page = startPage({ connect: async () => ({ post: (m) => posted.push(m) }), worker: () => ({ postMessage() {}, terminate() {} }) });
  await new Promise((r) => setTimeout(r, 30));
  return page;
}
const arrival = () => document.querySelector(".mtf-arrival p")?.textContent ?? "";
const arrivalButtons = () => [...document.querySelectorAll(".mtf-arrival button")];

describe("Menagerie on the site", () => {
  beforeEach(() => { globalThis.open = vi.fn(() => ({})); });

  it("says what it can observe: the computer's keys, Web MIDI as the browser offers it, this browser's audio", async () => {
    await freshPage(null);
    expect(document.querySelector(".mtf").dataset.context).toBe("site");
    const status = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(status[0]).toMatch(/^InputComputer keys · /);
    expect(status[1]).toBe("OutputThis browser's audio");
    expect(status.some((s) => s.startsWith("Clock"))).toBe(false);
    expect(document.getElementById("midi-chip")).not.toBeNull();
    expect(document.querySelector('link[rel="icon"]').href).toMatch(/^data:image\/svg\+xml/);
  });

  it("opens a copy of this sound in Fieldwork's sound lab, the original staying here", async () => {
    await freshPage(null);
    document.getElementById("toLab").click();
    expect(globalThis.open).toHaveBeenCalledTimes(1);
    const url = globalThis.open.mock.calls[0][0];
    expect(url).toMatch(/\/apps\/fieldwork\/#handoff=/);
    const id = url.split("#handoff=")[1], rec = JSON.parse(localStorage.getItem(`mtilt:handoff:${id}`));
    expect(rec).toMatchObject({ to: "fieldwork", from: "menagerie", kind: "menagerie-preset", name: "Clair: Clearwater" });
    expect(JSON.parse(rec.text).engine).toBe("clair");
    await new Promise((r) => setTimeout(r, 0));
    expect(document.querySelector(".mtf-msg").textContent).toBe("Opened a copy of Clair: Clearwater in Fieldwork · the original stays here");
  });

  it("takes a MIDI line from Trace as the take to hear the sound with", async () => {
    await freshPage({ from: "trace", kind: "midi", name: "sax line", detail: "0.58–1.15 s, MPE MIDI", filename: "sax.mid", mime: "audio/midi", bytes: smf() });
    expect(arrival()).toBe("From Trace: sax line · 0.58–1.15 s, MPE MIDI · a MIDI take, ready to play through Clair: Clearwater. Change the sound and play it again to compare.");
    expect(document.getElementById("take").selectedOptions[0].textContent).toMatch(/^sax line/);
    expect(arrivalButtons().map((b) => b.textContent)).toEqual(["Play the take", "Close"]);
    expect(location.hash).toBe("");
  });

  it("takes a sound from Fieldwork's sound lab, with Undo back to the sound before", async () => {
    const preset = { format: "menagerie-preset", name: "Bred bell 3", engine: "fm", params: { r2: 3.5 }, level: 0, id: "bred3", route: "open", sources: [] };
    await freshPage({ from: "fieldwork", kind: "menagerie-preset", name: "Bred bell 3", filename: "bred-bell-3.preset.json", mime: "application/json", text: JSON.stringify(preset) });
    expect(document.getElementById("soundName").textContent).toBe("Bred bell 3");
    expect(arrival()).toBe("From Fieldwork: Bred bell 3 · a sound. Clair: Clearwater is one Undo away.");
    arrivalButtons()[0].click();
    expect(document.getElementById("soundName").textContent).toBe("Clair: Clearwater");
  });

  it("plays a Fieldwork study as a study sound", async () => {
    await freshPage({ from: "fieldwork", kind: "fieldwork-study", name: "Clair, Air Choir", filename: "air-choir.study.json", mime: "application/json", text: studyText });
    expect(document.getElementById("soundName").textContent).toBe("Clair, Air Choir");
    expect(document.getElementById("soundFamily").textContent).toBe("Experiment from Fieldwork");
    expect(document.getElementById("soundMeta").textContent).toMatch(/Fieldwork study · studied · open route/);
    expect(arrival()).toMatch(/a Fieldwork study, playing as a study sound/);
  });

  it("says plainly when a study can't play, offers Fieldwork, and keeps the sound", async () => {
    const empty = JSON.stringify({ format: "fieldwork-study", name: "Nothing yet", zones: [] });
    await freshPage({ from: "fieldwork", kind: "fieldwork-study", name: "Nothing yet", filename: "nothing.study.json", mime: "application/json", text: empty });
    expect(document.getElementById("soundName").textContent).toBe("Clair: Clearwater");
    expect(arrival()).toBe("From Fieldwork: Nothing yet · a Fieldwork study, but the study has no notes to play from. The sound is still Clair: Clearwater.");
    arrivalButtons().find((b) => b.textContent === "Open it in Fieldwork").click();
    expect(globalThis.open.mock.calls[0][0]).toMatch(/\/apps\/fieldwork\/#handoff=/);
  });
});
