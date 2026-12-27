// SPDX-License-Identifier: CC0-1.0
// For the one-file pages (the plugins' and apps' WebUIs, and the site pages built the same way): puts the suite's
// stylesheets a page links from packages/ui into the page, so it needs no file beside it.
//
//   html = inlineStyles(html);   // every <link rel="stylesheet" href="../../packages/ui/…">, in place
//
// It also drops what a page loads only when it is opened from a checkout: anything between the comments
// "from a checkout only" and "/from a checkout only" (the width readout, packages/ui/audit.js).
//
// fonts.css comes with its fonts as data, about 100 KB: Inter Tight for words and JetBrains Mono for numbers, the two
// the suite uses. Each is one variable font, so one copy serves every weight.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ui = join(import.meta.dirname, "..");

export function fontsAsData() {
  const css = readFileSync(join(ui, "fonts.css"), "utf8"), faces = new Map();
  for (const [, body] of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const family = body.match(/font-family:\s*'([^']+)'/)[1], weight = Number(body.match(/font-weight:\s*(\d+)/)[1]);
    if (!["Inter Tight", "JetBrains Mono"].includes(family)) continue;
    const data = readFileSync(join(ui, body.match(/url\('\.\/([^']+)'\)/)[1])).toString("base64");
    const f = faces.get(family) ?? { data, low: weight, high: weight, range: body.match(/unicode-range:\s*([^;]+)/)[1] };
    if (f.data !== data) throw new Error(`${family} is no longer one variable font: give each weight its own @font-face here`);
    faces.set(family, { ...f, low: Math.min(f.low, weight), high: Math.max(f.high, weight) });
  }
  return [...faces].map(([family, f]) => `@font-face{font-family:'${family}';font-style:normal;font-weight:${f.low} ${f.high};font-display:swap;`
    + `src:url(data:font/woff2;base64,${f.data}) format('woff2');unicode-range:${f.range}}`).join("\n");
}

export const forPublishing = (html) => html.replace(/<!-- from a checkout only[\s\S]*?<!-- \/from a checkout only -->\n?/g, "");

export function inlineStyles(html) {
  const out = forPublishing(html).replace(/<link rel="stylesheet" href="(?:\.\.\/)+packages\/ui\/([^"]+\.css)"\s*\/?>/g, (_, file) => {
    const css = file === "fonts.css" ? fontsAsData() : readFileSync(join(ui, file), "utf8");
    return `<style>\n${css.replaceAll("</style", "<\\/style")}\n</style>`;
  });
  if (!out.includes("--es-fg:")) throw new Error("the page links no tokens.css");
  return out;
}
