// SPDX-License-Identifier: CC0-1.0
// Practise in a browser: the page (page.mjs) with a file input for MIDI files. Notes come in through Web MIDI
// where the browser has it (Brave, Chrome, Edge; the panel asks), or from the computer keyboard; a practice kept
// as a take is a download. The plugin and the app use the same page (plugins/practise-dpf).
import { startPage } from "./page.mjs";

const input = document.getElementById("from-input");
startPage({
  openMidi: () => new Promise((ok) => {
    input.value = "";
    input.onchange = async () => { const f = input.files?.[0]; ok(f ? { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) } : null); };
    input.click();
  }),
});
