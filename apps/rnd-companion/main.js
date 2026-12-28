/**
 * RND Companion — the WebUI.
 *
 * One UI codebase, three environments (CONVENTIONS F7): inside the JUCE plugin
 * over the __JUCE__ bridge, in a Chromium tab over Web MIDI, and in any other
 * browser as a read-only shell. The native side owns the ports and the seed
 * library either way; this is the view.
 *
 * It exists because the plugin's UI was a second, hand-maintained
 * implementation of the suite's design system — a LookAndFeel approximating
 * components.css by eye. Every design pass cost a round of geometry and colour
 * bugs that a stylesheet would simply not have had. Here the shipping classes
 * ARE the styling.
 */
import fontsCss from "@enkerli/ui/fonts.css";
// tokens.css DEFINES the --es-* variables; components.css only USES them.
// Without the first, every var() in the second is undefined and the whole
// declaration drops -- which renders as a completely unstyled page.
import tokensCss from "@enkerli/ui/tokens.css";
import componentsCss from "@enkerli/ui/components.css";
import { mountPluginFrame } from "@enkerli/ui/plugin-frame";
import { createSegmented } from "@enkerli/ui/segmented";
import { createSlider } from "@enkerli/ui/slider";
import { initTheme, resolvedTheme } from "@enkerli/ui/theme";
import { toast } from "@enkerli/ui/toast";
import { formatSeed, parseSeed, rootName, scaleName, NUM_SCALES, NUM_ROOTS, MAX_TRACKS } from "@enkerli/rnd";
import { libraryItemToSeed } from "@enkerli/rnd/library";

import { createRndBridge } from "./bridge.js";

// A seed's rating as the page says it. The stored values stay "keep", "pass" and "unrated" (the seed
// library's format); the word for "keep" is "Like", since Keep means only making a take (docs/KEEP.md).
const RATING_WORD = { keep: "Like", pass: "Pass", unrated: "New" };
import shellCss from "./rnd-companion.css";

const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k === "html") n.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
    else if (v != null) n.setAttribute(k, v);
  }
  for (const kid of kids) if (kid != null) n.append(kid);
  return n;
};

function injectStyles() {
  // fonts.css first: its @font-face rules must exist before anything uses
  // the --es-font-* stacks. Injected as text so the WebView needs no network.
  for (const css of [fontsCss, tokensCss, componentsCss, shellCss]) {
    document.head.append(el("style", { text: css }));
  }
}

function mount(host, bridge) {
  injectStyles();
  initTheme();
  // The suite's frame: the name, the seed that plays, MIDI and Library in its head, and the one live line in its foot.
  const frame = mountPluginFrame({ app: "rnd-companion", shell: bridge.kind === "juce",
    idle: "Send a seed, or turn the RND's seed knob: every seed it plays is kept in the library here." });

  const state = {
    status: {},          // seed, tempoBpm, root, scaleIndex, patchMode, engines
    items: [],           // library items, envelope form
    ports: { inputs: [], outputs: [], connected: false },
    transport: "direct",
    selected: null,
    checked: new Set(),   // multi-select
    muted: new Set(),     // track indices silenced for the audition seed
    query: "",
    facet: null,          // {key, value} — one facet at a time keeps it legible
    filters: { unrated: true, keep: true, pass: true },
    // In a plugin build the bundle stamps itself through esbuild --inject
    // (write-build-tag.cmake); the webapp substitutes __BUILD_ID__ into the
    // page with sed. The plugin embeds the SOURCE index.html, so its data-build
    // is still the placeholder -- take the injected tag first.
    // The native half comes from the editor's user script, which BridgedWebView
    // injects before the page loads. It used to start null and wait for a
    // "build" bridge event that no editor has ever sent, so the header chip
    // silently showed the UI tag alone -- a stamp that says nothing about the
    // binary, in the one place you look to find out what binary you are running.
    build: { ui: globalThis.__BUILD_TAG__
                 ?? (host.dataset.build?.includes("__BUILD_ID__") ? "dev" : host.dataset.build)
                 ?? "dev",
             native: globalThis.__CPP_BUILD_TAG__ ?? null },
    mixTouched: false,
  };

  // ── Device panel ─────────────────────────────────────────────────────────
  const seedBig = el("div", { class: "rc-seed es-num" , text: "No seed yet" });
  const seedDetail = el("div", { class: "rc-detail" });
  const seedInput = el("input", { class: "es-control rc-seedinput", type: "text",
    "aria-label": "Seed", placeholder: "0x00000000 or a decimal number" });

  const sendSeed = () => {
    const value = parseSeed(seedInput.value);
    if (value === null) { log(`"${seedInput.value}" is not a seed`); return; }
    bridge.send("sendSeed", { seed: value });
  };

  /** A card of the page, under its own heading. */
  const card = (title, cls, ...kids) => el("section", { class: `es-card ${cls}`, "aria-label": title }, el("h2", { text: title }), ...kids);
  const button = (text, onclick, more = {}) => el("button", { type: "button", class: "es-btn", text, onclick, ...more });

  const routeHost = el("div");
  const route = createSegmented(routeHost, { label: "Reach the RND by", showLabel: true, value: "direct",
    options: [{ value: "direct", label: "Its MIDI port" }, { value: "host", label: "The host's MIDI" }, { value: "both", label: "Both" }],
    onChange: (transport) => bridge.send("setTransport", { transport }) });

  const devicePanel = card("The RND", "rc-device",
    seedBig,
    seedDetail,
    el("div", { class: "es-row" },
      el("label", { class: "es-field rc-seedfield" }, "Seed", seedInput),
      button("Send", sendSeed, { class: "es-btn es-primary" }),
      button("Random", () => bridge.send("sendSeed", { seed: Math.floor(Math.random() * 0x100000000) }))),
    el("div", { class: "es-row" },
      ...(bridge.kind === "webmidi" ? [button("Find the RND", () => bridge.send("findDevice"))] : []),
      button("Read the RND", () => bridge.send("readDevice"), { "aria-describedby": "rc-read" }),
      ...(bridge.kind === "juce" ? [button("Capture", () => bridge.send("capture"))] : [])),
    el("p", { class: "es-note", id: "rc-read" }, "Reading silences the RND for a moment. Seeds arrive on their own when you turn its knob."),
    ...(bridge.kind === "juce" ? [routeHost] : []));

  // ── Keep ─────────────────────────────────────────────────────────────────
  // The companion remembers the last ten minutes of what the RND played (its
  // tracks arrive as notes, one channel each) and the last five minutes of its
  // sound (its USB audio input), so a passage can be kept after
  // it was heard: no record button to remember to press first. Keep writes a
  // take in the suite's format (LIBRARY_SPEC §8) that the Take Player opens.
  const keepResult = el("p", { class: "es-note", text:
    "Keep saves what the RND played since its seed last changed: a take with a track per voice, the RND's own sound (from its audio input, when it is plugged in) and the seed beside it." });
  const keepSay = (words) => { keepResult.textContent = words; frame.say(words); };
  const keepPanel = card("Takes", "rc-keep",
    el("div", { class: "es-row" },
      button("Keep", () => {
        if (bridge.kind !== "juce") { keepSay("Keep needs the plugin or the app: a browser tab doesn't remember the notes."); return; }
        keepSay("Keeping…");
        bridge.send("keepTake");
      }, { class: "es-btn es-primary", title: "Keep what the RND played since its seed last changed" })),
    keepResult);

  // ── Live ─────────────────────────────────────────────────────────────────
  const scaleSelect = el("select", { class: "es-control",
    onchange: () => bridge.send("sendScale", { index: Number(scaleSelect.value) }) },
    el("option", { value: "", text: "As the seed has it" }),
    ...Array.from({ length: NUM_SCALES }, (_, i) => el("option", { value: String(i), text: scaleName(i) })));

  const rootSelect = el("select", { class: "es-control es-num",
    onchange: () => bridge.send("sendRoot", { pitchClass: Number(rootSelect.value) }) },
    el("option", { value: "", text: "As the seed has it" }),
    ...Array.from({ length: NUM_ROOTS }, (_, i) => el("option", { value: String(i), text: rootName(i) })));

  // Volume and reverb only go out: the RND never says where they are. Until one is moved it reads as not sent, so a
  // default never passes for a reading of the hardware.
  const mix = (label, initial, event) => {
    const host = el("div", { class: "rc-mix" });
    let sent = false;
    const slider = createSlider(host, { label, min: 0, max: 127, step: 1, value: initial, default: initial,
      format: (v) => `${Math.round(v)}${sent ? "" : " (not sent)"}`, parse: (text) => parseFloat(text),
      onChange: (v) => { if (!sent) { sent = true; slider.update({ value: v }); } bridge.send(event, { value: Math.round(v) }); } });
    return host;
  };

  const live = card("Live", "rc-live",
    el("div", { class: "es-row" },
      el("label", { class: "es-field" }, "Scale", scaleSelect),
      el("label", { class: "es-field" }, "Root", rootSelect)),
    el("p", { class: "es-note" }, "A scale or a root you choose here stays locked in the RND and changes what a seed plays, until you turn the RND off and on."),
    el("div", { class: "rc-mixes" }, mix("Volume", 100, "sendVolume"), mix("Reverb", 40, "sendReverb")),
    el("p", { class: "es-note" }, "Volume and reverb only go out: the RND never reports them."));

  // ── Track audition ───────────────────────────────────────────────────────
  // The RND gives every track its own volume, so one voice of a seed can be
  // heard alone. That matters for curation: a seed is often worth keeping for
  // one of its four voices, and "which ones" is part of what you learned.
  const trackRow = el("ul", { class: "es-list" });
  const trackPanel = card("Tracks", "rc-audition",
    trackRow,
    el("p", { class: "es-note" }, "Mute or solo a track to hear it alone. What you leave muted is remembered with the seed."));

  function auditionSeed() {
    // Track state belongs to whichever seed you are listening to: the selected
    // library entry if there is one, otherwise whatever the device is playing.
    return state.selected ?? state.status.seed ?? null;
  }

  function trackCount() {
    const item = state.items.find((i) => libraryItemToSeed(i)?.seed === auditionSeed());
    return item?.payload?.captured?.engines?.length || state.status.engines?.length || 0;
  }

  // count is overridable because the engine list is empty in the moment right
  // after a seed is sent — the device has not described the new patch yet.
  // Restoring volumes then would only reach track 1 and leave the rest silent,
  // so callers in that position pass MAX_TRACKS.
  function pushMutes(count = trackCount()) {
    const seed = auditionSeed();
    bridge.send("setTrackMutes", {
      ...(seed != null ? { seed } : {}),
      muted: [...state.muted].sort((a, b) => a - b),
      trackCount: Math.max(1, count),
    });
  }

  function renderTracks() {
    const count = trackCount();
    const seed = auditionSeed();
    const item = state.items.find((i) => libraryItemToSeed(i)?.seed === seed);
    const names = item?.payload?.captured?.engines ?? state.status.engines ?? [];

    if (!count) {
      trackRow.replaceChildren(el("li", { class: "es-note", text: "No tracks known yet. Send a seed, or read the RND." }));
      return;
    }

    const soloed = count > 1 && state.muted.size === count - 1;

    trackRow.replaceChildren(...Array.from({ length: count }, (_, i) => {
      const muted = state.muted.has(i);
      const only = !muted && soloed;

      const name = names[i] ?? `Track ${i + 1}`;
      // the pressed button is replaced by its successor, so the focus goes to that one
      const act = (which, text, on, change) => button(text, () => {
        change(); pushMutes(); renderTracks(); renderLibrary();
        trackRow.querySelector(`[data-act="${which}${i}"]`)?.focus();
      }, { class: "es-btn es-small", "aria-pressed": String(on), "aria-label": `${which === "mute" ? "Mute" : "Solo"} ${name}`, "data-act": `${which}${i}` });
      return el("li", { class: `es-list-row rc-track${muted ? " is-muted" : ""}` },
        el("span", { class: "es-num", text: String(i + 1) }),
        el("span", { class: "rc-track-name", text: name }),
        ...(muted ? [el("span", { class: "es-chip", text: "muted" })] : []),
        act("mute", "Mute", muted, () => { if (muted) state.muted.delete(i); else state.muted.add(i); }),
        // Solo is mute-the-others; pressing it again lets everyone back in.
        act("solo", "Solo", only, () => {
          state.muted = only ? new Set() : new Set(Array.from({ length: count }, (_, k) => k).filter((k) => k !== i));
        }));
    }));
  }

  // ── Library ──────────────────────────────────────────────────────────────
  const libraryCount = el("p", { class: "es-note es-num" });
  const searchInput = el("input", { class: "es-control rc-search", type: "search",
    placeholder: "Seed, scale, root, engine or note",
    oninput: () => { state.query = searchInput.value.trim().toLowerCase(); renderLibrary(); } });

  const facetRow = el("div", { class: "es-row rc-facets", role: "group", "aria-label": "Show" });
  // One tab stop: the up and down arrows move the chosen seed, Enter sends it, Space ticks it.
  const libraryList = el("div", { class: "rc-list es-well", role: "listbox", "aria-multiselectable": "true",
    tabindex: "0", "aria-label": "Seed library", onkeydown: (e) => libraryKey(e) });

  const noteInput = el("input", { class: "es-control", type: "text",
    onchange: () => state.selected != null
      && bridge.send("setNote", { seed: state.selected, note: noteInput.value }) });

  const bulkBar = el("div", { class: "es-row rc-bulk", hidden: "" });

  // Acting on the checked set when there is one, and on the focused row
  // otherwise, is what makes one set of buttons serve both.
  const targets = () => (state.checked.size ? [...state.checked]
                        : state.selected != null ? [state.selected] : []);

  const bulkAct = (fn) => () => { for (const seed of targets()) fn(seed); };

  /** Remove the ticked seeds, or the chosen one, at once: a toast brings them back. */
  const removeSeeds = () => {
    const gone = targets().map((seed) => state.items.find((i) => libraryItemToSeed(i)?.seed === seed)).filter(Boolean).map(libraryItemToSeed);
    if (!gone.length) { frame.say("Choose a seed first."); return; }
    for (const { seed } of gone) { state.checked.delete(seed); bridge.send("remove", { seed }); }
    if (gone.some(({ seed }) => seed === state.selected)) state.selected = null;
    if (bridge.kind !== "juce") return; // the bridge says a browser tab has no library to change
    toast(`Removed ${gone.length === 1 ? formatSeed(gone[0].seed) : `${gone.length} seeds`}`, {
      // the C++ keeps no copy, so what the page can hand back is all that returns
      undo: () => {
        for (const { seed, note, rating } of gone) bridge.send("restore", { seed, note: note ?? "", rating });
        frame.say("Back in the library, with its note and rating. Send the seed to read its scale and engines again.");
      } });
  };

  const rate = (word, rating) => button(word, bulkAct((seed) => bridge.send("rate", { seed, rating })));
  const libraryPanel = card("Library", "rc-library",
    el("label", { class: "es-field" }, "Search", searchInput),
    facetRow,
    libraryCount,
    bulkBar,
    libraryList,
    el("div", { class: "es-row" },
      button("Send", () => { if (state.selected != null) bridge.send("sendSeed", { seed: state.selected }); else frame.say("Choose a seed first."); }, { class: "es-btn es-primary" }),
      // "Like", not "Keep": Keep is only ever the take (docs/KEEP.md). The stored rating stays "keep".
      rate("Like", "keep"), rate("Pass", "pass"), rate("Clear the rating", "unrated"),
      button("Remove", removeSeeds)),
    el("label", { class: "es-field rc-note" }, "Note on this seed", noteInput),
    el("div", { class: "es-row" },
      button("Export the library…", () => bridge.send("exportLibrary"), { class: "es-btn es-small" }),
      button("Import a library…", () => bridge.send("importLibrary"), { class: "es-btn es-small" })));

  // What happened, newest first. The foot says each line once; this keeps the session's list.
  const logView = el("pre", { class: "rc-log es-num" });
  const logPanel = el("details", { class: "es-section" }, el("summary", { text: "What happened" }), el("div", { class: "es-section-body" }, logView));

  host.replaceChildren(
    el("div", { class: "rc-columns" },
      el("div", { class: "rc-col" }, devicePanel, trackPanel, live, keepPanel),
      libraryPanel),
    logPanel);

  // ── The frame's head: MIDI · Library · build ──────────────────────────────
  const toggleLibrary = () => {
    libraryPanel.hidden = !libraryPanel.hidden;
    host.classList.toggle("rc-alone", libraryPanel.hidden);
    if (!libraryPanel.hidden) searchInput.focus();
  };
  const renderCluster = () => {
    frame.cluster?.update({
      midi: {
        sysex: true,
        inputs: state.ports.inputs,
        outputs: state.ports.outputs,
        selectedInId: state.ports.selectedIn || null,
        selectedOutId: state.ports.selectedOut || null,
        // With a noneOption the shared endpoint() reports "Connected" only when
        // something really is selected, and its <select> gets an option whose
        // value is "" -- so an unselected picker shows "Not connected" instead
        // of rendering blank with selectedIndex -1.
        noneOption: "Not connected",
        onSelectIn: (id) => bridge.send("openInput", { id }),
        onSelectOut: (id) => bridge.send("openOutput", { id }),
        // "Native", not "Plugin": the standalone runs on the same JUCE bridge
        // and was being badged PLUGIN in its own window. What the badge is
        // really distinguishing is who owns the ports -- us, rather than the
        // browser's Web MIDI -- and that is true of both builds.
        badge: bridge.kind === "juce" ? "Native" : undefined,
      },
      library: { count: state.items.length, onToggle: toggleLibrary },
      build: state.build.native ? `${state.build.ui} / ${state.build.native}` : state.build.ui,
    });
  };

  // ── Rendering ────────────────────────────────────────────────────────────
  function log(line) {
    logView.textContent = `${new Date().toLocaleTimeString()}  ${line}\n` + logView.textContent;
    frame.say(line);
  }

  function renderStatus() {
    const s = state.status;
    seedBig.textContent = s.seed != null ? formatSeed(s.seed) : "No seed yet";

    frame.setCurrent({ label: s.seed != null ? formatSeed(s.seed) : "", detail: s.root != null && s.scaleIndex != null ? `${rootName(s.root)} ${scaleName(s.scaleIndex)}` : "" });
    const lines = [];
    if (s.root != null && s.scaleIndex != null) lines.push(`${rootName(s.root)} ${scaleName(s.scaleIndex)}`);
    if (s.tempoBpm != null) lines.push(`${s.tempoBpm} BPM, as it says`);
    if (s.patchMode != null) lines.push(`Patch mode ${s.patchMode}`);
    if (s.engines?.length) lines.push("Engines " + s.engines.map((e, i) => `${i + 1}: ${e}`).join("  "));

    seedDetail.replaceChildren(
      ...(lines.length ? lines : ["Nothing heard from it yet. Read the RND, or turn the RND's seed knob."])
        .map((t) => el("div", { text: t })));

    if (s.scaleIndex != null) scaleSelect.value = String(s.scaleIndex);
    if (s.root != null) rootSelect.value = String(s.root);
    if (s.seed != null) seedInput.value = formatSeed(s.seed);
  }

  function describe(item, seed) {
    const c = item.payload?.captured;
    return {
      short: c ? `${rootName(c.rootWhenCaptured)} ${scaleName(c.scaleIndex)}` : "no status captured",
      full: c
        ? `${rootName(c.rootWhenCaptured)} ${scaleName(c.scaleIndex)}, ${c.tempoBpm} BPM` +
          (c.engines?.length ? `, ${c.engines.join(", ")}` : "")
        : "no status captured",
      engines: c?.engines ?? [],
      muted: seed.status ? [] : (item.payload?.mutedTracks ?? []),
    };
  }

  /// Everything a person might reasonably type: the seed, the scale and root
  /// names, an engine, their own note. Facets carry the readable names for
  /// exactly this reason.
  function matches(item, seed, text) {
    if (!text) return true;
    const f = item.facets ?? {};
    return [formatSeed(seed.seed), f.scale, f.rootName, f.engines, seed.note,
            String(f.tempoBpm ?? "")]
      .filter(Boolean).join(" ").toLowerCase().includes(text);
  }

  function visibleItems() {
    return state.items
      .map((item) => ({ item, seed: libraryItemToSeed(item) }))
      .filter(({ item, seed }) => {
        if (!seed) return false;
        if (!state.filters[seed.rating]) return false;
        if (!matches(item, seed, state.query)) return false;
        if (state.facet && String(item.facets?.[state.facet.key]) !== String(state.facet.value)) return false;
        return true;
      });
  }

  function renderFacets() {
    const counts = new Map();   // "key\u0000value" -> n
    const bump = (key, value) => {
      if (value == null || value === "") return;
      const id = `${key}\u0000${value}`;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    };

    for (const item of state.items) {
      bump("scale", item.facets?.scale);
      bump("rootName", item.facets?.rootName);
      if (item.facets?.partial) bump("partial", true);
    }

    const chips = [...counts.entries()]
      .map(([id, n]) => { const [key, value] = id.split("\u0000"); return { key, value, n }; })
      .sort((a, b) => b.n - a.n || a.value.localeCompare(b.value))
      .slice(0, 6);

    const chip = (key, label, on, onclick, title) =>
      button(label, () => { onclick(); facetRow.querySelector(`[data-chip="${CSS.escape(key)}"]`)?.focus(); },
        { class: "es-btn es-small", "aria-pressed": String(on), title, "data-chip": key });

    facetRow.replaceChildren(
      // Rating filters first: they are the question asked most often.
      ...["keep", "unrated", "pass"].map((rating) =>
        chip(rating, RATING_WORD[rating],
             state.filters[rating],
             () => { state.filters[rating] = !state.filters[rating]; renderLibrary(); },
             `Show ${RATING_WORD[rating].toLowerCase()} seeds`)),
      ...chips.map(({ key, value, n }) => {
        const on = state.facet?.key === key && String(state.facet.value) === String(value);
        const label = key === "partial" ? `Some tracks muted ${n}` : `${value} ${n}`;
        return chip(`${key}:${value}`, label, on,
          () => { state.facet = on ? null : { key, value }; renderLibrary(); },
          key === "partial" ? "Only seeds with tracks muted" : `Only seeds in ${value}`);
      }));
  }

  function renderLibrary() {
    const rows = visibleItems();
    libraryCount.textContent = `${rows.length}${rows.length !== state.items.length ? ` of ${state.items.length}` : ""} seed${state.items.length === 1 ? "" : "s"}`;
    renderFacets();

    libraryList.replaceChildren(...(rows.length ? [] : [el("p", { class: "es-empty", text: state.items.length ? "No seed matches. Try another word, or show more ratings." : "Seeds the RND plays while this is open are listed here." })]), ...rows.map(({ item, seed }) => {
      const d = describe(item, seed);
      const isSelected = state.selected === seed.seed;
      const isChecked = state.checked.has(seed.seed);
      const muted = item.payload?.mutedTracks ?? [];

      const box = el("input", { type: "checkbox", class: "rc-check", tabindex: "-1",
        "aria-label": `Tick ${formatSeed(seed.seed)}`,
        ...(isChecked ? { checked: "" } : {}),
        onclick: (e) => {
          e.stopPropagation();
          if (state.checked.has(seed.seed)) state.checked.delete(seed.seed);
          else state.checked.add(seed.seed);
          renderLibrary();
        } });

      // The rating as a word at the row's start, filled for a liked one only. At a glance, across a full list: which did I like.
      const ratingChip = el("span", { class: `rc-rating ${seed.rating === "keep" ? "es-badge rc-liked" : ""}`,
        text: RATING_WORD[seed.rating] ?? "New" });

      return el("div", {
        class: `rc-item rc-${seed.rating}${isSelected ? " is-selected" : ""}${isChecked ? " is-checked" : ""}`,
        role: "option", id: `rc-seed-${seed.seed}`,
        "aria-selected": String(isSelected),
        "aria-label": `${formatSeed(seed.seed)}, ${RATING_WORD[seed.rating] ?? "New"}${isChecked ? ", ticked" : ""}, ${d.full}` +
                      (muted.length ? `, ${muted.length} track${muted.length === 1 ? "" : "s"} muted` : "") +
                      (seed.note ? `, note: ${seed.note}` : ""),
        title: d.full + (seed.note ? `\n${seed.note}` : ""),
        onclick: () => choose({ item, seed }),
        ondblclick: () => bridge.send("sendSeed", { seed: seed.seed }),
      },
        el("label", { class: "rc-tick", onclick: (e) => e.stopPropagation() }, box),
        ratingChip,
        el("span", { class: "rc-item-seed es-num", text: formatSeed(seed.seed) }),
        el("span", { class: "rc-item-desc", text: d.short }),
        el("span", { class: "rc-item-engines", text: d.engines.join(" · ") }),
        muted.length
          ? el("span", { class: "rc-item-partial", title: `${d.engines.length - muted.length} of ${d.engines.length} tracks sound`,
                         text: `${d.engines.length - muted.length}/${d.engines.length}` })
          : null);
    }));

    if (state.selected != null && rows.some(({ seed }) => seed.seed === state.selected)) libraryList.setAttribute("aria-activedescendant", `rc-seed-${state.selected}`);
    else libraryList.removeAttribute("aria-activedescendant");
    bulkBar.hidden = state.checked.size === 0;
    bulkBar.replaceChildren(
      el("span", { text: `${state.checked.size} ticked` }),
      el("button", { class: "es-btn es-small", text: "Untick all",
        onclick: () => { state.checked.clear(); renderLibrary(); } }),
      el("button", { class: "es-btn es-small", text: "Tick all shown",
        onclick: () => { for (const { seed } of visibleItems()) state.checked.add(seed.seed); renderLibrary(); } }));

    frame.cluster?.update({ library: { count: state.items.length, onToggle: toggleLibrary } });
  }

  function choose({ item, seed }) {
    state.selected = seed.seed;
    state.muted = new Set(item.payload?.mutedTracks ?? []);
    noteInput.value = seed.note ?? "";
    renderLibrary();
    renderTracks();
  }
  function libraryKey(e) {
    const rows = visibleItems(), at = rows.findIndex(({ seed }) => seed.seed === state.selected), last = rows.length - 1;
    const to = { ArrowDown: Math.min(last, at + 1), ArrowUp: Math.max(0, at - 1), Home: 0, End: last }[e.key];
    if (last < 0) return;
    if (to !== undefined) {
      choose(rows[to]);
      libraryList.children[to]?.scrollIntoView({ block: "nearest" });
    } else if (at >= 0 && e.key === "Enter") bridge.send("sendSeed", { seed: state.selected });
    else if (at >= 0 && e.key === " ") {
      if (state.checked.has(state.selected)) state.checked.delete(state.selected); else state.checked.add(state.selected);
      renderLibrary();
    } else return;
    e.preventDefault();
  }

  // ── Native → UI ──────────────────────────────────────────────────────────
  bridge.on("status", (s) => {
    const previousSeed = state.status.seed;
    state.status = s ?? {};

    // The device has moved to a different seed, so that is what you are
    // listening to now. state.selected used to survive this: it is set by
    // clicking a library row and nothing ever cleared it, so auditionSeed()
    // went on naming the old entry and the Tracks panel kept showing its
    // engines while the hardware played something else.
    //
    // Worse, the mute set survived too. Mute all four, send a new seed, and
    // the device stayed silent with nothing on screen saying why — the volumes
    // are hardware state and a new seed does not reset them.
    if (state.status.seed != null && state.status.seed !== previousSeed) {
      const entry = state.items.find((i) => libraryItemToSeed(i)?.seed === state.status.seed);
      const remembered = entry?.payload?.mutedTracks ?? [];
      const changed = remembered.length !== state.muted.size
                      || remembered.some((t) => !state.muted.has(t));

      state.selected = null;
      state.muted = new Set(remembered);
      noteInput.value = entry?.payload?.note ?? "";

      // Only when it differs, so the device's own repeated status broadcast
      // does not turn into a stream of volume messages.
      if (changed) pushMutes(MAX_TRACKS);
      renderLibrary();
    }

    renderStatus();
    renderTracks();
  });
  bridge.on("library", (payload) => { state.items = payload?.items ?? []; renderLibrary(); });
  bridge.on("log", (payload) => log(typeof payload === "string" ? payload : payload?.text ?? ""));
  bridge.on("ports", (p) => { state.ports = p ?? { inputs: [], outputs: [] }; renderPorts(); });
  bridge.on("takeKept", (k) => {
    if (!k?.ok) { keepSay(`Nothing kept: ${k?.error || "no answer"}`); return; }
    const secs = Math.round(k.seconds ?? 0);
    const bits = [`Kept "${k.name}"`, `${secs} s`, `${k.notes} note${k.notes === 1 ? "" : "s"}`,
                  `${k.tracks} track${k.tracks === 1 ? "" : "s"}`,
                  // the RND's own sound, from its audio input (an older plugin sends no answer on it: say nothing)
                  ...(k.audio === true ? ["with the RND's sound"] : k.audio === false ? ["notes only (the RND's audio input isn't open)"] : [])];
    keepSay(bits.join(", ") + (k.libraryItem ? ". It is in the suite library." : `. Not in the library: ${k.libraryError}.`));
  });
  bridge.on("transport", (p) => { route.update({ value: p?.transport ?? "direct" }); });
  // An editor may publish the stamp explicitly; falling back to the injected
  // value means an event carrying no native field cannot blank out what the
  // user script already told us.
  bridge.on("build", (p) => {
    state.build.native = p?.native ?? globalThis.__CPP_BUILD_TAG__ ?? null;
    renderCluster();
  });

  function renderPorts() {
    const on = Boolean(state.ports.connected);
    frame.setStatus({ output: { text: on ? `${state.ports.outputName ?? "The RND"}, connected` : "The RND isn't connected", on } });
    renderCluster();
  }

  renderCluster();
  renderStatus();
  renderLibrary();
  renderTracks();
  renderPorts();

  bridge.send("uiReady", { theme: resolvedTheme() });
  return { state, log };
}

const host = document.getElementById("app");
if (host) mount(host, createRndBridge());
