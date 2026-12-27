// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Trace's page in the plugin, as the shell sees it (core/TraceCore.hpp): it says hello, takes back the track the
// plug-in still holds, shows where sound and time come from as a plugin does, and Continue with… saves files.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bytesToB64, b64ToBytes } from "./shell.mjs";

const root = join(import.meta.dirname, "../../..");
const sent = [];
const wire = () => sent.map((s) => JSON.parse(s.slice(8)));
const $ = (id) => document.getElementById(id);
const until = async (f, ms = 30000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("timed out"); await new Promise((r) => setTimeout(r, 20)); } };
const statusRow = () => [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);

// two seconds of a sung-like line: 220 Hz, then 330 Hz, with a breath between
const sr = 16000, x = new Float32Array(sr * 2);
for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = t < 0.9 ? 0.4 * Math.sin(2 * Math.PI * 220 * t) : t < 1.1 ? 0 : 0.4 * Math.sin(2 * Math.PI * 330 * t); }

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/trace/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = {
    post: (s) => {
      sent.push(s);
      const { id } = JSON.parse(s.slice(8));
      if (id === "traceSendTake") {
        const b = new Uint8Array(x.buffer);
        setTimeout(() => window.__ENKERLI__.receive("traceTake", { sampleRate: sr, frames: x.length, index: 0, count: 1, b64: bytesToB64(b) }), 0);
      }
    },
  };
  await import("./main.mjs");
});

describe("Trace's page in the plugin", () => {
  it("is framed as a plugin, and says hello to the shell", () => {
    expect(document.querySelector(".mtf").dataset.context).toBe("shell");
    expect(wire()[0].id).toBe("traceHello");
    expect($("capture").textContent).toBe("Record the track");
    expect($("captureBox").hidden).toBe(false);
    expect($("chooseSound").hidden).toBe(false);
    expect(statusRow()).toEqual(["InputThe track · press Record the track", "OutputPasses audio through", "ClockHost"]);
  });
  it("shows the input level the plug-in measures beside Input", () => {
    window.__ENKERLI__.receive("traceLevel", { peak: -18.2, rms: -26 });
    expect(statusRow()).toEqual(["InputThe track · press Record the track", "Level−18 dB", "OutputPasses audio through", "ClockHost"]);
    expect(document.querySelector(".mtf-status [role=meter]").getAttribute("aria-valuetext")).toBe("peak −18 dB");
    window.__ENKERLI__.receive("traceLevel", { peak: -100, rms: -100 });
    expect(statusRow()[1]).toBe("Levelsilent");
  });
  it("takes back the track the plug-in holds, says how long it is, and traces it", async () => {
    window.__ENKERLI__.receive("traceSession", { curve: "", takeSeconds: 2 });
    expect(statusRow()[0]).toBe("InputThe track · 2.0 s recorded");
    await until(() => /^Traced The track/.test($("status").textContent));
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("The track");
    expect(document.querySelector(".mtf-cur-detail").textContent).toMatch(/^2\.0 s · 2 phrases$/);
    expect(wire().some((m) => m.id === "traceRemember")).toBe(true);
  }, 40000);
  it("Continue with… keeps an MPE MIDI copy in the suite library for Menagerie (decision 16)", async () => {
    document.querySelector(".mtf-cont > button").click();
    const items = [...document.querySelectorAll(".mtf-menu button")];
    expect(items.map((b) => b.firstChild.textContent)).toEqual(["Keep for Menagerie", "Keep for Practice"]);
    items[0].click();
    await until(() => wire().some((m) => m.id === "enkerliLibrarySave"));
    const save = wire().find((m) => m.id === "enkerliLibrarySave").payload;
    const item = JSON.parse(save.text);
    expect(item).toMatchObject({ format: "mtilt-handoff", app: "trace", facets: { handoffTo: "menagerie", carries: "midi", localOnly: true } });
    expect(item.payload.filename).toBe("track.mid");
    expect(String.fromCharCode(...b64ToBytes(item.payload.b64).slice(0, 4))).toBe("MThd");
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: save.file, ok: true });
    await until(() => /^Kept/.test(document.querySelector(".mtf-msg").textContent));
    expect(document.querySelector(".mtf-msg").textContent).toBe("Kept The track in the library for Menagerie · Menagerie offers it when it next opens");
  });
  it("exports through save dialogs, and says so", () => {
    expect($("saveCsv").textContent).toBe("Export CSV…");
    $("saveCsv").click();
    expect(wire().at(-1)).toMatchObject({ id: "enkerliSaveFile", payload: { name: "track.trace.csv" } });
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/^track\.trace\.csv · CSV, sampled values \(whole line, 2\.0 s\) · choose where to keep it in the save dialog$/);
  });
  it("keeps what Play sounds with the host's project, and opens on what the project kept", () => {
    const kept = () => JSON.parse(wire().filter((m) => m.id === "traceRemember").at(-1).payload.state);
    expect(kept().hear).toBe("both");
    $("what").querySelector('[data-what="trace"]').click();
    expect(kept().hear).toBe("trace");
    expect(kept().curve).toBeTruthy();
    window.__ENKERLI__.receive("traceSession", { curve: JSON.stringify({ hear: "sound" }), takeSeconds: 0 });
    expect($("what").querySelector('[aria-checked="true"]').dataset.what).toBe("sound");
  });
});
