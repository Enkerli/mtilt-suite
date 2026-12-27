// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// A study handed over on the site opens in place of the sample study, and says where it came from.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stash } from "../../../packages/ui/handoff.js";

const root = join(import.meta.dirname, "../../..");
const sample = JSON.parse(readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8"));
let page = null;

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/fieldwork/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  const mine = { ...structuredClone(sample), name: "Choir from Menagerie", route: "private" };
  const r = stash("fieldwork", { from: "menagerie", kind: "fieldwork-study", name: mine.name, filename: "choir.study.json", mime: "application/json", text: JSON.stringify(mine) });
  window.location.hash = `#handoff=${r.id}`;
  const { startPage } = await import("../../../apps/fieldwork/page.mjs");
  page = startPage({ makeVoice: async () => ({ post() {} }), voiceNeedsContext: false, sampleStudy: async () => structuredClone(sample), save() {}, canProbe: false, lab: { worker: () => ({ postMessage() {}, terminate() {} }) } });
  await page.ready;
});

describe("a study handed to Fieldwork on the site", () => {
  it("opens instead of the sample, with where it came from", () => {
    expect(page.study().name).toBe("Choir from Menagerie");
    expect(document.querySelector(".mtf-arrival").textContent).toMatch(/^From Menagerie: Choir from Menagerie · a study/);
    expect(document.getElementById("sourceRoute").textContent).toBe("private");
    expect(document.getElementById("studyPick").options.length).toBe(1);
    expect(document.getElementById("hearPhrase").disabled).toBe(false);
  });
  it("without a lab voice, says results can't be heard here", () => {
    expect(document.getElementById("labHearing").textContent).toMatch(/can't be heard/);
  });
});
