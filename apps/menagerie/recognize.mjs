// SPDX-License-Identifier: CC0-1.0
// What a file or a handoff is, before it changes anything: Menagerie opens its own sound files and Fieldwork
// studies, and says plainly what anything else is (the UX audit's P1: a Fieldwork study opened as a sound left
// Clearwater playing with no word). Free of the DOM, so it is tested in Node (plugins/menagerie-dpf/page/).
import { sniffKind } from "../../packages/ui/handoff.js";
import { makePreset, unwrapPreset } from "../../packages/menagerie/src/preset.js";
import { studyPreset } from "../../packages/menagerie/src/sounds.js";

/** Plain words for the formats the suite writes, for "it reads as …". */
const FORMAT_WORDS = {
  "fieldwork-study": "a Fieldwork study",
  "menagerie-preset": "a Menagerie sound",
  "consort-arrangement": "a Consort arrangement",
  "vane-preset": "a Vane preset",
  "enkerli-take": "a take",
  json: "a JSON file Menagerie doesn't know",
  unknown: "not a sound file (no JSON in it)",
};
export const wordsFor = (kind) => FORMAT_WORDS[kind] ?? `a "${kind}" file`;

/**
 * Read a file's text as Menagerie would open it.
 * @returns {{ ok: true, kind: "menagerie-preset" | "fieldwork-study", preset: object, name: string }
 *          | { ok: false, kind: string, what: string, why?: string }}
 *   ok false: nothing should change; `what` says what the file is, `why` why it can't play (a study that won't).
 */
export function recognize(text) {
  const kind = sniffKind(text);
  if (kind === "menagerie-preset") {
    let p = null;
    try { p = unwrapPreset(JSON.parse(text)); } catch { p = null; }
    if (!p) return { ok: false, kind, what: "a Menagerie sound", why: "its settings are missing or damaged" };
    try { return { ok: true, kind, preset: makePreset(p), name: p.name ?? "sound" }; }
    catch (e) { return { ok: false, kind, what: "a Menagerie sound", why: e.message }; }
  }
  if (kind === "fieldwork-study") {
    try {
      const preset = studyPreset(JSON.parse(text));
      return { ok: true, kind, preset, name: preset.name };
    } catch (e) { return { ok: false, kind, what: "a Fieldwork study", why: e.message }; }
  }
  return { ok: false, kind, what: wordsFor(kind) };
}

/** One sentence for a file that can't play: what it is, that the sound didn't change, and what Menagerie opens. */
export function refusal(fileName, r, soundName) {
  const why = r.why ? `, but ${r.why}` : "";
  return `${fileName} is ${r.what}${why}. The sound is still ${soundName}. Menagerie opens its own sound files (.preset.json) and Fieldwork studies.`;
}
