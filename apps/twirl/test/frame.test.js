// Twirl in the suite's frame: the sheet between the head and the foot, the suite's sliders and strips over Twirl's own
// fields, one Play in both places, and one live region.
import { describe, it, expect, afterAll } from "vitest";
import { launch, openTwirl, drawStroke, loopPoint } from "./harness.js";

const browser = await launch();
afterAll(() => browser?.close());

describe.skipIf(!browser)("Twirl · in the suite's frame", () => {
  it("draws where the pointer is, though the sheet starts below the head", async () => {
    const { page, context, errors } = await openTwirl(browser);
    const n = await page.evaluate(() => { state.morph = false; return loops.length; });
    await drawStroke(page, { x: 260, y: 420, w: 360, h: 0, ms: 300 });
    const y = await page.evaluate(() => { const lp = loops.at(-1), p = lp.pts[3]; return place(lp, p.x, p.y, sheet.clientWidth, sheet.clientHeight)[1]; });
    expect(await page.evaluate(() => loops.length)).toBe(n + 1);
    expect(Math.abs(y - 420)).toBeLessThan(3);
    const [px, py] = await loopPoint(page, n, 4);
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y).id, [px, py])).toBe("sheet");
    expect(errors).toEqual([]);
    await context.close();
  });

  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
    it(`nothing scrolls, and the head's buttons are all on the screen, at ${viewport.width}×${viewport.height}`, async () => {
      const { page, context } = await openTwirl(browser, { viewport, hasTouch: viewport.width < 1000 });
      await page.evaluate(() => setLevel(3));
      const r = await page.evaluate(() => {
        const s = sheet.getBoundingClientRect(), head = shell.head.getBoundingClientRect(), foot = shell.foot.getBoundingClientRect(), de = document.documentElement;
        return { gap: Math.round(Math.max(Math.abs(s.top - head.bottom), Math.abs(s.bottom - foot.top), Math.abs(foot.bottom - innerHeight))), scroll: [de.scrollWidth - innerWidth, de.scrollHeight - innerHeight],
          off: [...shell.head.querySelectorAll("button")].filter((b) => b.offsetParent && (b.getBoundingClientRect().right > innerWidth || b.getBoundingClientRect().left < 0)).map((b) => b.id || b.textContent) };
      });
      expect(r).toEqual({ gap: 0, scroll: [0, 0], off: [] });
      await context.close();
    });
  }

  it("a slider moves its field and what it sets; a strip its menu; the page setting a field moves the control", async () => {
    const { page, context, errors } = await openTwirl(browser);
    await page.evaluate(() => { setLevel(3); setDrawer(true); });
    const before = await page.evaluate(() => { selected = loops[0]; return [state.swing, loops[0].tx]; });
    await page.evaluate(() => facing($("swing")).querySelector("[role=slider]").focus());
    await page.keyboard.press("ArrowRight");
    expect(await page.evaluate(() => state.swing)).toBeCloseTo(before[0] + 0.05);
    expect(await page.evaluate(() => loops[0].tx)).toBe(before[1]);                                  // the arrows are the slider's, not the loop's
    await page.evaluate(() => facing($("density")).querySelectorAll("input")[2].click());
    expect(await page.evaluate(() => [state.density, $("density").value])).toEqual(["dense", "dense"]);
    expect(await page.evaluate(() => { setTempo(120); return facing($("bpm")).querySelector("[role=slider]").getAttribute("aria-valuetext"); })).toContain("120");
    expect(await page.evaluate(() => fromUnit(control("swing"), 0.52))).toBeCloseTo(0.25);           // a host's knob still moves in the field's steps
    expect(errors).toEqual([]);
    await context.close();
  });

  it("Tab stops once on a strip, at its choice", async () => {
    const { page, context } = await openTwirl(browser);
    const n = await page.evaluate(() => { setLevel(3); setDrawer(true); return focusables($("strip")).filter((e) => facing($("tuning")).contains(e)).length; });
    expect(n).toBe(1);
    await context.close();
  });

  it("MIDI learn takes a touch on the suite's slider for its control", async () => {
    const { page, context } = await openTwirl(browser);
    await page.evaluate(() => { setLevel(3); setDrawer(true); setLearning(true); facing($("swing")).querySelector(".es-slider-track").click(); });
    expect(await page.evaluate(() => [CONTROLS[learnPick].id, facing($("swing")).classList.contains("learnpick")])).toEqual(["swing", true]);
    await context.close();
  });

  it("a replay has the same Play and Pause: pausing holds the take where it is", async () => {
    const { page, context, errors } = await openTwirl(browser);
    await page.evaluate(() => { ensureAudio(); toggleRecording(); dropToy("ring", [300, 300]); });
    await page.waitForTimeout(1200);
    await page.evaluate(() => toggleRecording());
    await page.waitForFunction(() => loadFlows().length > 0);
    await page.evaluate(() => { closeShelf(); startReplay(loadFlows()[0]); });
    await page.waitForFunction(() => replay && ctx.state === "running" && nowBeat() > replay.b0);
    const names = () => page.evaluate(() => [$("power"), $("replayPlay").querySelector("button")].map((b) => b.getAttribute("aria-label")));
    await page.waitForFunction(() => $("power").getAttribute("aria-label") === "Pause");
    expect(await names()).toEqual(["Pause", "Pause"]);
    await page.evaluate(() => $("replayPlay").querySelector("button").click());
    await page.waitForFunction(() => $("power").getAttribute("aria-label") === "Play");
    expect(await names()).toEqual(["Play", "Play"]);
    const held = await page.evaluate(() => nowBeat() - replay.b0);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => nowBeat() - replay.b0)).toBeCloseTo(held, 1);
    expect(errors).toEqual([]);
    await context.close();
  });

  it("keeps light or dark with its own settings, whichever way it was chosen", async () => {
    const { page, context } = await openTwirl(browser);
    await page.waitForFunction(() => $("langSel").value === "en");
    await page.evaluate(() => TwirlUI.setTheme("dark"));
    await page.waitForFunction(() => store.get("twirl:theme") === "dark");
    await page.evaluate(() => { localStorage.removeItem("enkerli.prefs.v1"); localStorage.removeItem("enkerli.theme"); });   // a web view that forgot
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
    await context.close();
  });

  it("the foot's line is the only live region for messages, and a shown message with an Undo undoes from the toast", async () => {
    const { page, context } = await openTwirl(browser);
    const n = await page.evaluate(() => { setMsgsLoud(true); undoLoop(); return loops.length; });
    expect(await page.evaluate(() => [$("srStatus").closest("footer").id, $("toast").getAttribute("role"), $("toast").getAttribute("aria-live")])).toEqual(["foot", null, null]);
    await page.click("#toast .undo");
    expect(await page.evaluate(() => loops.length)).toBe(n + 1);
    await context.close();
  });
});
