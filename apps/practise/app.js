// SPDX-License-Identifier: CC0-1.0
// Practise in a browser: the page (page.mjs) with a file input for MIDI files. Notes come in through Web MIDI
// where the browser has it (Brave, Chrome, Edge; the panel asks), or from the computer keyboard; a practice kept
// as a take is a download. The band plays the relay's last bar, as in the plugin. The plugin and the app use
// the same page (plugins/practise-dpf). The band is the learner's TypeScript, so this file runs from the built
// page (node apps/practise/build.mjs, then dist/index.html), not straight from the repository.
import { startPage } from "./page.mjs";
import { bandBar } from "../../plugins/practise-dpf/page/practice-band.mjs";

const input = document.getElementById("from-input");
startPage({
  band: bandBar,
  openMidi: () => new Promise((ok) => {
    input.value = "";
    input.onchange = async () => { const f = input.files?.[0]; ok(f ? { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) } : null); };
    input.click();
  }),
});
