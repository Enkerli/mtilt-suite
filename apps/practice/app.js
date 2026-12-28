// SPDX-License-Identifier: CC0-1.0
// Practice in a browser: the page (page.mjs) with a file input for MIDI files. Notes come in through Web MIDI
// where the browser has it (Brave, Chrome, Edge; the panel asks), or from the computer keyboard; a practice kept
// as a take is a download. The band plays the relay's last bar, as in the plugin. The plugin and the app use
// the same page (plugins/practice-dpf). The band is the learner's TypeScript, which a browser can't read: opened
// straight from the repository the page works without it (the relay plays its own bar 4), and the built page
// (node apps/practice/build.mjs, then dist/index.html) has it.
import { startPage } from "./page.mjs";

const input = document.getElementById("from-input");
import("../../plugins/practice-dpf/page/practice-band.mjs").catch(() => ({})).then(({ bandBar = null }) => startPage({
  band: bandBar,
  openMidi: () => new Promise((ok) => {
    input.value = "";
    input.onchange = async () => { const f = input.files?.[0]; ok(f ? { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) } : null); };
    input.click();
  }),
}));
