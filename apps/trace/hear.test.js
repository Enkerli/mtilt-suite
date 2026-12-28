// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Trace's Play opens on what the musicker chose to hear last (the recording, the trace or both), kept in this
// browser; a new choice is kept for next time.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

let page;
beforeAll(async () => {
  localStorage.setItem("trace.hear", "trace"); // the last visit chose Trace
  const html = readFileSync(join(import.meta.dirname, "index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  const { startPage } = await import("./page.mjs");
  page = startPage({ save: () => {} });
});

const $ = (id) => document.getElementById(id);
const until = async (f, ms = 30000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("timed out"); await new Promise((r) => setTimeout(r, 20)); } };
const checked = () => $("what").value;
const choose = (words) => [...$("what").parentElement.querySelectorAll("label")].find((l) => l.textContent === words).querySelector("input").click();
const press = () => document.querySelector("#transport .es-transport-btn.es-active").click();

describe("what Play sounds, remembered", () => {
  it("opens on the choice made last time", () => {
    expect(page.hear).toBe("trace");
    expect(checked()).toBe("trace");
  });
  it("plays it", async () => {
    $("demo").value = "voice"; $("demo").dispatchEvent(new Event("change"));
    await until(() => /^Traced/.test($("status").textContent));
    press();
    expect(page.lastPlay.which).toBe("trace");
  }, 40000);
  it("keeps a new choice for next time", () => {
    choose("Recording");
    expect(localStorage.getItem("trace.hear")).toBe("sound");
    press();
    expect(page.lastPlay.which).toBe("sound");
    choose("Both");
    expect(localStorage.getItem("trace.hear")).toBe("both");
    expect(checked()).toBe("both");
  });
  it("ignores a stored value it doesn't know, and the host's word isn't kept in the browser", () => {
    page.setHear("loud");
    expect(page.hear).toBe("both");
    page.setHear("trace");
    expect(checked()).toBe("trace");
    expect(localStorage.getItem("trace.hear")).toBe("both");
  });
});
