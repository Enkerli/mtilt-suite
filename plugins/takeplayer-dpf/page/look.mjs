// The Take Player's page in the suite's frame (packages/ui): Play and the take's name in the head, what the host
// hears in the status row, and what just happened in the foot, the page's one live line. The player itself is the
// excerpts page's (docs/excerpts/player.js) and keeps its fields and its keys; this file puts the suite's controls
// over them each time a take is mounted.
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { createTransport } from "../../../packages/ui/components/transport.js";
import { sliderField, stripField, toggleField } from "../../../packages/ui/components/form-fields.js";
import { initialPlayState } from "../../../packages/ui/playback.js";

const $ = (id) => document.getElementById(id);
const clockWords = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Passes what the page writes in `node` on to the foot, and leaves the node itself quiet and out of sight. One that
 *  belongs to a closed part of the page (Details, Line up the MIDI) stays where it is, and speaks only when open. */
export function passOn(node, say) {
  const part = node.closest("details");
  node.removeAttribute("role");
  node.removeAttribute("aria-live");
  if (!part) { node.classList.add("es-sr-only"); node.setAttribute("aria-hidden", "true"); }
  let last = node.textContent;
  new MutationObserver(() => {
    if (node.textContent === last) return;
    last = node.textContent;
    if (last && (!part || part.open)) say(last);
  }).observe(node, { childList: true, characterData: true, subtree: true });
}

/** The player reads its colours again when the system turns light or dark. Display and play can turn the page too:
 *  the same news then goes to the queries the player listens to, so its lanes follow. */
function followTheme() {
  const asked = [], real = window.matchMedia.bind(window);
  window.matchMedia = (q) => { const m = real(q); if (/prefers-color-scheme/.test(q)) { asked.push(m); if (asked.length > 20) asked.shift(); } return m; };
  new MutationObserver(() => { for (const m of asked) m.dispatchEvent(new Event("change")); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}

export function dressPage() {
  followTheme();
  const frame = mountPluginFrame({ app: "takeplayer", shell: true, idle: "Choose a take to play it." });
  const slot = document.createElement("div");
  let play = null;   // the mounted player's own button, which knows what a press means
  const transport = createTransport(slot, { directions: ["forward"], clock: null, state: initialPlayState(),
    unavailable: "Choose a take first", onToggle: () => { if (play && !play.disabled) play.click(); else frame.say("Choose a take first."); } });
  frame.slot.append(slot, $("tp-toggle"));

  toggleField($("host-on"));
  toggleField($("host-tempo"));
  stripField($("lib-sort"));
  for (const id of ["lib-status", "mg-status", "cur-said", "share-out", "add-out"]) passOn($(id), frame.say);

  // Each take mounts a player of its own: its position and tempo on sliders, its switches as pills.
  function dressPlayer(root) {
    play = root.querySelector(".vp-play");
    const audio = play && root.querySelector("audio");
    const state = () => transport.update({ state: initialPlayState({ playing: !!play && play.getAttribute("aria-label") === "Pause" }), unavailable: !play ? "Choose a take first" : play.disabled ? "Reading the take" : null });
    if (play) new MutationObserver(state).observe(play, { attributes: true, childList: true });
    state();
    const title = root.querySelector(".vp-title");
    if (title) {
      const name = () => frame.setCurrent({ label: title.textContent });
      new MutationObserver(name).observe(title, { childList: true, characterData: true, subtree: true });
      name();
    }
    const seek = root.querySelector(".vp-seek");
    if (seek) sliderField(seek, { label: "Position", step: 0.01, default: 0, format: clockWords, className: "vp-seek-slider" });
    const bpm = root.querySelector("input.vp-bpm");
    if (bpm) sliderField(bpm, { label: "Tempo of the MIDI", step: 0.01, curve: "exp", format: (v) => `${+v.toFixed(2)} BPM`, className: "vp-bpm-slider" });
    for (const box of root.querySelectorAll("label.vp-check > input[type=checkbox]")) toggleField(box);
    for (const n of root.querySelectorAll("[role=status], [aria-live]")) if (!n.closest(".es-slider, .es-toggle, .es-transport")) passOn(n, frame.say);
    return audio;
  }
  const player = $("player");
  // The player's own keys (arrows move through the take) stay out of the suite's sliders and strips.
  player.addEventListener("keydown", (e) => { if (e.target.closest?.("[role=slider], .es-slider, .es-seg")) e.stopPropagation(); });
  new MutationObserver(() => { const p = player.querySelector(".vp-play"); if (p !== play) dressPlayer(player); }).observe(player, { childList: true });
  if (player.querySelector(".vp-play")) dressPlayer(player);
  return frame;
}
