// SPDX-License-Identifier: CC0-1.0
// Fieldwork in a browser: the page (page.mjs) with the voice in an AudioWorklet (worklet.js), downloads, and
// probes through WebMIDI and an audio input. The plugin and app use the same page (plugins/fieldwork-dpf).
import { startPage } from "./page.mjs";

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
});
