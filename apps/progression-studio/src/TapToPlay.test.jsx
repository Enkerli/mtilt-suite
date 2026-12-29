// @vitest-environment happy-dom
// Tap to play, rendered: the panel in happy-dom with a fake MIDI output and a
// fake plugin bridge. Checks what a tap sends, how the pads refill, and what
// "Use these chords" and "Save these choices" hand back.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, beforeEach } from "vitest";
import table from "@enkerli/proggen/data/transitions.json";
import TapToPlay from "./TapToPlay.jsx";
import { voicingsToClip } from "./exportMidi.js";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const openers = ["Imaj7", "IIm7", "V7", "VIm7", "IVmaj7", "IIIm7", "I6", "VI7"];
const key = { tonic: "C", mode: "major" };

function fakeMidi() {
  const log = [];
  return {
    log,
    midiActive: () => true,
    sendNoteOn: (pitch, velocity, channel) => log.push(["on", pitch, channel]),
    sendNoteOff: (pitch, channel) => log.push(["off", pitch, channel]),
  };
}
function fakeBridge() {
  const log = [];
  return { log, setClip: (notes, len, opts) => log.push({ notes, len, opts }), clearClip: () => log.push("clear") };
}

const pads = () => [...document.querySelectorAll('[aria-label="Chords on offer"] button')];
const rest = () => document.querySelector(".pg-rest");
const press = async (el) => { await act(async () => { el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); }); };
const byText = (text) => [...document.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith(text));

async function mount(props) {
  document.body.innerHTML = '<div id="root"></div>';
  const root = createRoot(document.getElementById("root"));
  const got = { used: null, kept: null };
  await act(async () => {
    root.render(<TapToPlay tapping onTapping={() => {}} table={table.major} keyObj={key} tonicPc={0}
      curation={null} openers={openers} bpm={120} channelMode="chordChannel" voicingsToClip={voicingsToClip}
      onUse={(t) => { got.used = t; }} onKeep={(i) => { got.kept = i; }} {...props} />);
  });
  return { root, got };
}

describe("ProgGenie's tap to play panel", () => {
  beforeEach(() => { document.body.innerHTML = ""; });

  it("sounds a tapped chord on the chord channel, holds it until the next tap, and refills the pads", async () => {
    const midi = fakeMidi();
    const { root } = await mount({ inPlugin: false, bridge: fakeBridge(), midiOut: midi });
    expect(pads()).toHaveLength(8);
    expect(pads()[0].textContent).toContain("Cmaj7");

    await press(pads()[1]); // IIm7 → Dm7
    const ons = midi.log.filter((e) => e[0] === "on");
    expect(ons.length).toBeGreaterThanOrEqual(4);
    expect(ons.every((e) => e[2] === 16)).toBe(true);
    expect(ons.map((e) => e[1])).toContain(38); // D2 in the bass
    // Now the pads offer what follows ii, led by V.
    expect(pads()[0].textContent).toContain("G7");

    midi.log.length = 0;
    await press(pads()[0]); // V7
    const offs = midi.log.filter((e) => e[0] === "off").map((e) => e[1]);
    expect(offs).toContain(38); // the ii let go before the V sounds
    expect(midi.log.findIndex((e) => e[0] === "on")).toBeGreaterThan(midi.log.findIndex((e) => e[0] === "off"));

    midi.log.length = 0;
    await press(rest()); // Rest
    expect(midi.log.every((e) => e[0] === "off")).toBe(true);
    expect(document.body.textContent).toContain("Tapped: Dm7 · G7");
    await act(async () => root.unmount());
  });

  it("in the plugin, a tap becomes a looping one-bar clip with its chord message, and a rest clears it", async () => {
    const bridge = fakeBridge();
    const { root } = await mount({ inPlugin: true, bridge, midiOut: fakeMidi() });
    await press(pads()[2]); // V7
    expect(bridge.log[0].len).toBe(4);
    expect(bridge.log[0].opts.loop).toBe(true);
    // the chord's message rides with the clip (the suite folder has it: GloriArp follows it on any track)
    expect(bridge.log[0].opts.suite.cues.length).toBeGreaterThan(0);
    expect(bridge.log[0].opts.suite.cues.every((c) => c.q === 0)).toBe(true);
    expect(bridge.log[0].notes.every((n) => n.channel === 16 && n.startBeat === 0 && n.lengthBeats === 4)).toBe(true);
    await press(rest());
    expect(bridge.log[1]).toBe("clear");
    await act(async () => root.unmount());
  });

  it("taps from the number keys anywhere on the page while open, and rests on 0", async () => {
    const midi = fakeMidi();
    const { root } = await mount({ inPlugin: false, bridge: fakeBridge(), midiOut: midi });
    expect(pads()[1].getAttribute("aria-label")).toBe("Dm7, IIm7, key 2");
    const key = async (k) => act(async () => { for (const t of ["keydown", "keyup"]) document.body.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true, cancelable: true })); });
    await key("2"); await key("1"); await key("0");
    expect(document.body.textContent).toContain("Tapped: Dm7 · G7");
    expect(midi.log.at(-1)[0]).toBe("off");
    expect(byText("Save these choices").textContent).toContain("(3)");
    await act(async () => root.unmount());
  });

  it("hands the taps back as bar notation and as a local choice log", async () => {
    const { root, got } = await mount({ inPlugin: false, bridge: fakeBridge(), midiOut: fakeMidi() });
    await press(pads()[1]); // IIm7
    await press(pads()[0]); // V7
    await act(async () => { byText("Use these chords").dispatchEvent(new MouseEvent("click", { bubbles: true })); });
    // Taps this close together are held a half bar each; the last gets a bar.
    expect(got.used).toBe("IIm7 V7 | V7");

    await act(async () => { byText("Save these choices").dispatchEvent(new MouseEvent("click", { bubbles: true })); });
    expect(got.kept.kind).toBe("choice-log");
    expect(got.kept.payload.choices.map((c) => c.kept)).toEqual(["IIm7", "V7"]);
    expect(got.kept.payload.choices[1].offered[0].id).toBe("V7");
    expect(byText("Save these choices").textContent).toContain("(0)"); // a new take starts
    await act(async () => root.unmount());
  });
});
