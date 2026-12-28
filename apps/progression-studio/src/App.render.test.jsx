// @vitest-environment happy-dom
/**
 * The whole page, drawn: catches render-time crashes (a hook reading what is declared below it) that tests of the
 * pure parts never reach. An iPad found the last one.
 */
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "./App.jsx";
import { mountFrame } from "./frame.js";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
beforeEach(async () => {
  localStorage.clear();
  document.body.innerHTML = '<div id="root"></div>';
  mountFrame();
  root = createRoot(document.getElementById("root"));
  await act(async () => root.render(<App />));
});
afterEach(async () => { await act(async () => root.unmount()); });

const button = (words) => [...document.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith(words));
const click = (el) => act(async () => { el.click(); });
const strip = (name) => document.querySelector(`[role=radiogroup][aria-label="${name}"], fieldset[aria-label="${name}"]`)
  ?? [...document.querySelectorAll(".pg-strip")].find((s) => s.textContent.startsWith(name));

describe("ProgGenie's page", () => {
  it("stands in the suite's frame, with its settings, its chords and its notes", () => {
    const text = document.body.textContent;
    for (const words of ["ProgGenie", "Make a progression", "New take", "More like this", "Save patch", "Your profile", "Send to MIDIcurator", "Channels", "Depth", "Tap to play"]) expect(text).toContain(words);
    expect(document.querySelectorAll("main")).toHaveLength(1);
    expect(document.querySelectorAll("h1")).toHaveLength(1);
  });

  it("names every note's part in its chord", () => {
    expect(document.body.textContent).toContain("What each note does");
    expect(document.body.textContent).toContain("chord tone");
  });

  it("follows a strip and says what is open in the frame's head", async () => {
    const minor = [...strip("Mode").querySelectorAll("label")].find((l) => l.textContent.trim() === "Minor").querySelector("input");
    await click(minor);
    expect(document.querySelector(".mtf-head").textContent).toContain("C minor");
  });

  it("opens the library from the frame, and keeps a progression in it", async () => {
    await click(button("Save to library"));
    await click(button("Library"));
    expect(document.querySelector(".pg-library").textContent).toContain("Untitled progression");
  });
});
