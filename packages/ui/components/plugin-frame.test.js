// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect, beforeEach } from "vitest";
import { execFileSync } from "node:child_process";
import { mountPluginFrame, FRAME_PIECES } from "./plugin-frame.js";
import { ICONS } from "./frame-assets.js";

describe("the plugin frame", () => {
  beforeEach(() => { document.head.innerHTML = ""; document.body.innerHTML = "<h1>Old title</h1><section id='s'>page</section><script></script>"; });

  it("is current with the stylesheet and the icons it carries", () => {
    expect(() => execFileSync("node", ["packages/ui/tools/make-frame-assets.mjs", "--check"], { stdio: "pipe" })).not.toThrow();
  });

  it("carries an icon for every piece it frames", () => {
    for (const p of Object.values(FRAME_PIECES)) expect(ICONS[p.icon], p.name).toMatch(/^<svg/);
  });

  it("wraps the page: one h1 (the piece's name), the page in the body, scripts left alone", () => {
    const f = mountPluginFrame({ app: "trace", shell: false });
    expect(document.querySelectorAll("h1").length).toBe(2);
    expect(document.querySelector(".mtf-head h1").textContent).toBe("Trace");
    const old = f.body.querySelector("h1");
    expect(old.getAttribute("aria-level")).toBe("2");
    expect(f.body.querySelector("#s")).not.toBeNull();
    expect(document.body.lastElementChild.tagName).toBe("SCRIPT");
    expect(document.querySelector(".mtf-head .k").textContent).toBe("Pitch tracker · Study");
    expect(document.getElementById("mtf-styles")).not.toBeNull();
  });

  it("names the current thing, shows it changed, and reports only what it observes", () => {
    const f = mountPluginFrame({ app: "menagerie", shell: true });
    f.setCurrent({ label: "Clearwater", detail: "FM", changed: true });
    expect(f.head.querySelector(".mtf-dot").hidden).toBe(false);
    f.setStatus({ input: { text: "Host MIDI", on: true }, output: "Host 1–2", clock: null });
    const items = [...f.status.querySelectorAll(".it")].map((n) => n.textContent);
    expect(items).toEqual(["InputHost MIDI", "OutputHost 1–2"]);
    expect(f.root.dataset.context).toBe("shell");
  });

  it("shows an input meter beside Input, in words as well as a bar, kept when the status changes", () => {
    const f = mountPluginFrame({ app: "trace", shell: true });
    f.setStatus({ input: "The track", output: "Passes audio through", clock: "Host" });
    f.setLevel({ peak: -12.4, rms: -21 });
    const items = () => [...f.status.querySelectorAll(".it")].map((n) => n.textContent);
    expect(items()).toEqual(["InputThe track", "Level−12 dB", "OutputPasses audio through", "ClockHost"]);
    const m = f.status.querySelector("[role=meter]");
    expect(m.getAttribute("aria-label")).toBe("Input level");
    expect(m.getAttribute("aria-valuenow")).toBe("-12");
    expect(m.getAttribute("aria-valuetext")).toBe("peak −12 dB");
    expect(m.querySelector(".pk").style.left).toBe(`${((60 - 12.4) / 60) * 100}%`);
    expect(m.querySelector(".rms").style.width).toBe(`${(39 / 60) * 100}%`);
    f.setStatus({ input: "The track · recording", output: "Passes audio through" });
    expect(items()[1]).toBe("Level−12 dB");
    f.setLevel({ peak: 0, rms: -3 });
    expect(m.textContent).toBe("Level0 dB, clip");
    expect(m.classList.contains("clip")).toBe(true);
    f.setLevel({ peak: -100, rms: -100 });
    expect(m.getAttribute("aria-valuetext")).toBe("silent");
    expect(m.getAttribute("aria-valuenow")).toBe("-60");
    f.setLevel(null);
    expect(f.status.querySelector("[role=meter]")).toBe(null);
  });

  it("confirms with the thing and its destination, and offers the next action", () => {
    const f = mountPluginFrame({ app: "fieldwork", shell: false });
    let opened = 0;
    f.confirm("Saved Air Choir study · in this browser", [{ label: "Open in Menagerie", run: () => opened++ }]);
    expect(f.foot.querySelector(".mtf-msg").textContent).toBe("Saved Air Choir study · in this browser");
    f.foot.querySelector(".mtf-actions button").click();
    expect(opened).toBe(1);
  });

  it("lists Continue with… entries, disabled with a reason when they can't run", async () => {
    const f = mountPluginFrame({ app: "trace", shell: false });
    let ran = 0;
    f.setContinue([
      { label: "Play this line in Menagerie", run: () => { ran++; return { text: "Opened a copy" }; } },
      { label: "Practice these bars", unavailable: () => "Trace a line first" },
    ]);
    const btn = f.head.querySelector(".mtf-cont > button");
    btn.click();
    const items = [...f.head.querySelectorAll(".mtf-menu button")];
    expect(items.map((b) => b.disabled)).toEqual([false, true]);
    expect(items[1].textContent).toContain("Trace a line first");
    items[0].click();
    await Promise.resolve();
    expect(ran).toBe(1);
  });
});
