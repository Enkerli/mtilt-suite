// SPDX-License-Identifier: CC0-1.0
// Learn once, play locally: Together.html, one offline page holding both models, with arrangement rules and
// MIDI export. No server, network, microphone or MIDI access needed. The page itself is the kit's own
// player.html.in (CC0); only the models change.
import { readFileSync } from "node:fs";

const TEMPLATE = new URL("./player.html.in", import.meta.url);

/** Together.html for a groove and a voice. */
export function playerHtml(groove, voice, template = readFileSync(TEMPLATE, "utf8")) {
  if (!template.includes("/*MODELS*/null")) throw new Error("The player template has no place for the models.");
  const text = JSON.stringify([groove, voice]).replace(/</g, "\\u003c");
  return template.replace("/*MODELS*/null", text);
}
