import { describe, it, expect } from "vitest";
import { createTimeline } from "./timeline.js";

/** A clock moved by hand. */
function hand() {
  let clock = 0; const timers = [];
  const time = createTimeline({ now: () => clock, schedule: (fn, ms) => { const t = { fn, at: clock + ms }; timers.push(t); return t; }, clear: (t) => { t.off = true; } });
  const to = (at) => { for (;;) { const t = timers.filter((x) => !x.off && x.at <= at).sort((x, y) => x.at - y.at)[0]; if (!t) break; t.off = true; clock = t.at; t.fn(); } clock = at; };
  return { time, to, get clock() { return clock; } };
}

describe("timeline", () => {
  it("holds what is to come, and takes it up where it was", () => {
    const h = hand(), heard = [];
    for (const at of [100, 200, 300]) h.time.at(at, () => heard.push([at, h.clock]));
    h.to(150); h.time.hold(); h.to(1000);
    expect(heard).toEqual([[100, 100]]);
    expect(h.time.now()).toBe(150); // the music's own time stands still
    h.time.resume(); h.to(2000);
    expect(heard).toEqual([[100, 100], [200, 1050], [300, 1150]]);
  });
  it("keeps what is added while held, and forgets all when cleared", () => {
    const h = hand(), heard = [];
    h.time.hold(); h.time.at(10, () => heard.push("a")); h.to(500);
    expect(heard).toEqual([]);
    h.time.resume(); h.to(520);
    expect(heard).toEqual(["a"]);
    h.time.at(h.time.now() + 5, () => heard.push("b")); h.time.clear(); h.to(1000);
    expect(heard).toEqual(["a"]);
    expect(h.time.held).toBe(false);
  });
});
