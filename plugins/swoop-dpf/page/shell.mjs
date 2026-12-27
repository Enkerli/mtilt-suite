// SPDX-License-Identifier: CC0-1.0
// Swoop's page, its side of the shell: the page's sound messages (Menagerie's worklet vocabulary, one set per part)
// and its MPE out, in the shell's words (core/SwoopCore.hpp). The asking and answering is Menagerie's shell's.
// Free of the DOM, so it is tested in Node (shell.test.mjs).
import { createShell, workletMessages, b64ToBytes, bytesToB64 } from "../../menagerie-dpf/page/shell.mjs";

export { createShell, b64ToBytes, bytesToB64 };

/** A part's worklet message ({ preset }, { midi }, { stop }…) as swoopSound messages for that part's sound. */
export function soundMessages(part, m) {
  return workletMessages(m).map(([id, payload]) => ["swoopSound", { part, id, payload }]);
}
/** A message for the plugin's MIDI output. */
export const outMessage = (bytes) => ["swoopOut", { bytes: Array.from(bytes) }];
