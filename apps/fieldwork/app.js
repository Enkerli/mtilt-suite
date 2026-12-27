// SPDX-License-Identifier: CC0-1.0
// Fieldwork in a browser: the page (page.mjs) with the voice in an AudioWorklet (worklet.js), downloads, and
// probes through WebMIDI and an audio input. The Sound lab (lab.mjs) matches in a module Worker (work.js) and plays
// Menagerie's engines in the same worklet file. The plugin and app use the same page (plugins/fieldwork-dpf).
import { startPage } from "./page.mjs";

// Sounds kept in this browser go where Menagerie's page keeps its own (its "Yours" list), so a sound made in the
// Sound lab is there when Menagerie opens on this site. The plugin and app keep them in the suite library instead.
const KEPT = "menagerie.kept";
function keepInBrowser(item) {
  try {
    const all = JSON.parse(localStorage.getItem(KEPT) ?? "[]");
    all.unshift(item);
    localStorage.setItem(KEPT, JSON.stringify(all.slice(0, 200)));
    return { ok: true, where: "this browser's library (Menagerie's Yours)" };
  } catch (e) { return { ok: false, error: /quota/i.test(String(e)) ? "this browser's storage is full" : e.message }; }
}

let worklet = null;
const addWorklet = (ac) => (worklet ??= ac.audioWorklet.addModule(new URL("./worklet.js", import.meta.url)));

startPage({
  async makeVoice(ac) {
    await addWorklet(ac);
    const node = new AudioWorkletNode(ac, "fieldwork-voice", { outputChannelCount: [2] });
    node.connect(ac.destination);
    return { post: (m) => node.port.postMessage(m) };
  },
  async sampleStudy() {
    return (await fetch(new URL("../../packages/fieldwork/examples/vsco-solo-violin.study.json", import.meta.url))).json();
  },
  save(name, data, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  canProbe: true,
  lab: {
    worker: () => new Worker(new URL("./work.js", import.meta.url), { type: "module" }),
    async makeVoice(ac) {
      await addWorklet(ac);
      const node = new AudioWorkletNode(ac, "fieldwork-lab-voice", { outputChannelCount: [2] });
      node.connect(ac.destination);
      return { post: (m) => node.port.postMessage(m) };
    },
    keepPreset: async (item) => keepInBrowser(item),
  },
});
