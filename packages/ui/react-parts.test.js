// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { reactParts } from "./react-parts.js";
import { createSlider } from "./components/slider.js";
import { createSegmented } from "./components/segmented.js";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const part = reactParts(React);

describe("the suite's parts in React", () => {
  let host, root;
  const show = (el) => act(async () => root.render(el));
  beforeEach(() => { document.body.replaceChildren(); host = document.body.appendChild(document.createElement("div")); root = createRoot(host); });

  it("makes the part once, sends only what changed, and calls the latest function", async () => {
    const updates = [], made = vi.fn();
    const spy = (h, o) => { made(); const s = createSlider(h, o); return { get value() { return s.value; }, update(n) { updates.push(n); s.update(n); }, destroy: () => s.destroy() }; };
    const Slider = part(spy), first = vi.fn(), second = vi.fn();
    await show(React.createElement(Slider, { label: "Pocket", min: 0, max: 10, step: 1, value: 3, onChange: first }));
    await show(React.createElement(Slider, { label: "Pocket", min: 0, max: 10, step: 1, value: 5, onChange: second }));
    expect(made).toHaveBeenCalledTimes(1);
    expect(updates).toEqual([{ value: 5 }]);
    const track = host.querySelector("[role=slider]");
    expect(track.getAttribute("aria-valuenow")).toBe("5");
    track.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(6);
  });

  it("puts the page's value back when the page did not take the part's", async () => {
    const Slider = part(createSlider), el = () => React.createElement(Slider, { label: "Notes", min: 0, max: 10, step: 1, value: 3, onChange() {} });
    await show(el());
    host.querySelector("[role=slider]").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await show(el());
    expect(host.querySelector("[role=slider]").getAttribute("aria-valuenow")).toBe("3");
  });

  it("survives strict mode, hands over the handle, and leaves nothing behind", async () => {
    const Strip = part(createSegmented), handle = { current: null };
    await show(React.createElement(React.StrictMode, null, React.createElement(Strip, { label: "Gate", options: ["Short", "Long"], value: "Long", handle, hostProps: { className: "here" } })));
    expect(host.querySelectorAll(".here input").length).toBe(2);
    expect(handle.current.value).toBe("Long");
    await show(null);
    expect(handle.current).toBe(null);
    expect(host.innerHTML).toBe("");
  });
});
