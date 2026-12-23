// @vitest-environment happy-dom
// Trace's page as a musicker meets it: pick a test line, see what it heard, save the curve.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const saved = [];
let page;
beforeAll(async () => {
  const html = readFileSync(join(import.meta.dirname, "index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  const { startPage } = await import("./page.mjs");
  page = startPage({ save: (name, data, type) => saved.push({ name, data, type }) });
});

const $ = (id) => document.getElementById(id);
const until = async (f, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("timed out"); await new Promise((r) => setTimeout(r, 20)); } };

describe("Trace's page", () => {
  it("lists the test lines and sets the range from the preset", () => {
    expect($("demo").options.length).toBeGreaterThan(5);
    $("preset").value = "bass"; $("preset").dispatchEvent(new Event("change"));
    expect($("fmin").value).toBe("28");
    expect($("fmax").value).toBe("600");
  });
  it("traces a test line and says what it heard", async () => {
    $("demo").value = "voice"; $("demo").dispatchEvent(new Event("change"));
    await until(() => /^Traced/.test($("status").textContent));
    expect($("preset").value).toBe("voice");
    expect($("lineSection").hidden).toBe(false);
    expect($("words").textContent).toMatch(/3 phrases/);
    expect($("words").textContent).toMatch(/Vibrato/);
    expect(page.curve.hz.some((f) => f > 0)).toBe(true);
  }, 30000);
  it("saves the curve in four forms", () => {
    for (const id of ["saveCsv", "saveJson", "saveMidi", "saveSvg"]) $(id).click();
    expect(saved.map((s) => s.name)).toEqual(["voice.trace.csv", "voice.trace.json", "voice.trace.mid", "voice.trace.svg"]);
    expect(saved[0].data.startsWith("t,hz,midi")).toBe(true);
    expect(saved[2].data[0]).toBe(0x4d);
  });
  it("shows a curve kept with a project, without its audio", () => {
    const json = saved[1].data;
    page.showCurve(json, "kept");
    expect($("status").textContent).toMatch(/kept with the project/);
  });
});
