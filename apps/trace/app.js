// SPDX-License-Identifier: CC0-1.0
// Trace in a browser: the page (page.mjs), with downloads. The plugin and app use the same page (plugins/trace-dpf).
import { startPage } from "./page.mjs";

startPage({
  save(name, data, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
});
