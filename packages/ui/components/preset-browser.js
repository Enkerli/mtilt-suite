/**
 * PresetBrowser: the suite's one way to choose a sound (docs/LIBRARY_SPEC.md §13).
 *
 * It joins the library browser's finding (incremental search with
 * suggestions, facets with counts, chips) with Vane's way of choosing by
 * playing: move through the list and each preset loads as it is reached, so
 * you keep playing while you browse; step through a set with a key, a pedal
 * or a program change; hold B to hear the preset you had before.
 *
 *   createPresetBrowser(host, { presets, ...options }) → handle
 *
 * Presets are views as @enkerli/library's presetView/presetViews make them:
 *   { id, presetId?, title, piece, tags, rating 0..5, favourite, facets, savedAt?, versions? }
 *
 * The browser never writes the library itself. It says what the musicker did
 * through callbacks (onChoose, onRate, onFavourite, onTags, onSet…), and the
 * piece writes change records or loads the preset its own way. So the same
 * browser works in a web page, a plugin's page, a standalone and the iPad.
 *
 * Anatomy
 *   search (combobox with suggestions) · sort · Filters (facets with counts) · chips
 *   sets (All presets, each set, New set) · Favourites and Recent (when nothing is filtered)
 *   the list (one tab stop, arrows inside, each option named with its facts)
 *   Now playing: the chosen preset's facts, favourite, rating, its words with
 *   what they mean (from the lexicon, through describeTerm), its place in a set
 *
 * Keyboard (in the list)
 *   ↑ ↓ Home End  move, and play what is reached (loadOnMove, on by default); in groups (groupBy), the moves
 *                 cross from one group into the next
 *   Enter         keep this one and close (onDone)
 *   B (held)      hear the preset you had before; let go to come back
 *   a letter      goes to the search box with that letter
 *
 * Colours come from the suite tokens (components.css, .pb), so each piece
 * keeps its look and the suite's text size and motion settings follow.
 */
import { facetCounts, filtered, fold, groupsOf, isFiltering, labelOf, stepFrom, suggestions, valuesOf } from "./preset-browser-model.js";

export { fold } from "./preset-browser-model.js";

/** The facets a preset browser offers when a piece names none (@enkerli/library PRESET_FACETS, plus tags). */
export const DEFAULT_PRESET_FACETS = [
  { key: "piece", label: "Piece" },
  { key: "playedBy", label: "Played by", values: ["breath", "touch", "keys", "voice", "audio"] },
  { key: "voices", label: "Voices", values: ["mono", "poly"] },
  { key: "engine", label: "Engine" },
  { key: "role", label: "Role", values: ["bass", "lead", "pad", "keys", "texture", "percussion", "effect"] },
  { key: "controller", label: "Controller" },
  { key: "tuning", label: "Tuning" },
  { key: "route", label: "Route", values: ["open", "private"] },
  { key: "made", label: "Made by" },
  { key: "tags", label: "Words" },
];

const SORTS = [
  { value: "name", label: "Name" },
  { value: "recent", label: "Newest" },
  { value: "rating", label: "Rating" },
];

const RATING_MAX = 5;
let uid = 0;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** The title with the first match of each searched word marked. */
function marked(text, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return esc(text);
  const f = fold(text);
  // fold keeps one character per character for the letters a title uses, so positions line up.
  const marks = [];
  for (const w of words) { const i = f.indexOf(w); if (i >= 0) marks.push([i, i + w.length]); }
  if (!marks.length || f.length !== text.length) return esc(text);
  marks.sort((a, b) => a[0] - b[0]);
  let out = "", at = 0;
  for (const [a, b] of marks) { if (a < at) continue; out += esc(text.slice(at, a)) + "<mark>" + esc(text.slice(a, b)) + "</mark>"; at = b; }
  return out + esc(text.slice(at));
}

export function createPresetBrowser(host, options = {}) {
  const opts = { ...options };
  const id = "pb" + ++uid;
  const facets = (opts.facets ?? DEFAULT_PRESET_FACETS).slice();
  const describeTerm = opts.describeTerm ?? null;
  const loadOnMove = opts.loadOnMove !== false;
  const factKeys = opts.factKeys ?? ["engine", "playedBy", "voices", "tuning", "controller"];
  let presets = (opts.presets ?? []).slice();
  let sets = (opts.sets ?? []).slice();
  let recent = (opts.recent ?? []).slice();
  const state = {
    q: "", sel: {}, favOnly: false, minRating: 0, sort: opts.sort ?? "name",
    setId: opts.setId ?? null, setMembers: null,
    current: opts.current ?? null, edited: !!opts.edited, previous: null,
    active: opts.current ?? null, acIdx: -1, acOpen: false, comparing: false, newSet: false,
  };

  const byId = (pid) => presets.find((p) => p.id === pid || p.presetId === pid) ?? null;
  const currentSet = () => sets.find((s) => s.id === state.setId) ?? null;
  const syncSet = () => { const s = currentSet(); state.setMembers = s ? s.members.slice() : null; if (!s) state.setId = null; };
  syncSet();
  // groupBy: { key, order?, labels? } shows the list under headings (a piece's families), in that order; a chosen
  // set keeps its own order, without headings
  const groupBy = opts.groupBy ?? null;
  const grouping = () => groupBy && !state.setId;
  const visible = () => {
    const rows = filtered(presets, state, facets, describeTerm);
    return grouping() ? groupsOf(rows, groupBy).flatMap((g) => g.presets) : rows;
  };

  // ── skeleton (built once; regions re-rendered) ──
  host.classList.add("pb");
  host.innerHTML = `
    <div class="pb-bar">
      <span class="pb-title" id="${id}-title">${esc(opts.title ?? "Presets")}</span>
      <span class="pb-count" aria-live="polite"></span>
      <div class="pb-search">
        <input type="search" class="pb-q" role="combobox" aria-autocomplete="list" aria-expanded="false"
          aria-controls="${id}-ac" aria-label="Find a preset" placeholder="Find a preset…" autocomplete="off" spellcheck="false">
        <ul class="pb-ac" id="${id}-ac" role="listbox" aria-label="Suggestions" hidden></ul>
      </div>
      <label class="pb-sort-l"><span class="pb-vh">Sort by</span><select class="pb-sort">${SORTS.map((s) => `<option value="${s.value}">${s.label}</option>`).join("")}</select></label>
    </div>
    <div class="pb-sets" role="group" aria-label="Sets"></div>
    <details class="pb-filters"><summary>Filters</summary><div class="pb-rail"></div></details>
    <div class="pb-chips"></div>
    <div class="pb-quick"></div>
    <ul class="pb-list" id="${id}-list" role="listbox" tabindex="0" aria-labelledby="${id}-title"></ul>
    <section class="pb-now" aria-label="Now playing"></section>`;
  const $ = (sel) => host.querySelector(sel);
  const q = $(".pb-q"), ac = $(".pb-ac"), sortSel = $(".pb-sort"), setsEl = $(".pb-sets"), filtersEl = $(".pb-filters"),
    rail = $(".pb-rail"), chips = $(".pb-chips"), quick = $(".pb-quick"), list = $(".pb-list"), now = $(".pb-now"), count = $(".pb-count");
  sortSel.value = state.sort;
  if (opts.compact) host.classList.add("pb-compact");

  // ── rendering ──
  function renderSets() {
    const btn = (sid, label, n) => `<button type="button" class="pb-set" aria-pressed="${state.setId === sid}" data-set="${esc(sid ?? "")}">${esc(label)}${n != null ? ` <span class="pb-n">${n}</span>` : ""}</button>`;
    setsEl.innerHTML = btn(null, "All presets", presets.length) + sets.map((s) => btn(s.id, s.title, s.members.length)).join("") +
      (opts.onNewSet ? (state.newSet
        ? `<form class="pb-newset"><label><span class="pb-vh">Name of the new set</span><input class="pb-newset-name" placeholder="Name the set" required></label><button type="submit" class="pb-btn">Make the set</button><button type="button" class="pb-btn quiet" data-cancel-set>Cancel</button></form>`
        : `<button type="button" class="pb-set pb-add" data-newset>+ New set</button>`) : "");
  }

  function renderRail() {
    const groups = [];
    const favN = presets.filter((p) => p.favourite).length;
    if (favN) groups.push(`<div class="pb-group"><span class="pb-glabel">Close at hand</span><div class="pb-vals"><button type="button" class="pb-val" aria-pressed="${state.favOnly}" data-fav>★ Favourites <span class="pb-n">${favN}</span></button></div></div>`);
    if (presets.some((p) => p.rating)) {
      const steps = [RATING_MAX, 4, 3, 2, 1];
      groups.push(`<div class="pb-group"><span class="pb-glabel">Rating</span><div class="pb-vals">${steps.map((m) =>
        `<button type="button" class="pb-val" aria-pressed="${state.minRating === m}" data-rating="${m}" aria-label="${m === RATING_MAX ? "5 stars" : m + " stars and up"}">${"★".repeat(m)}${m === RATING_MAX ? "" : "+"}</button>`).join("")}</div></div>`);
    }
    for (const f of facets) {
      const vals = facetCounts(presets, state, f, describeTerm, facets);
      if (vals.length < (f.key === "tags" ? 1 : 2) && !(state.sel[f.key]?.size)) continue;   // one value tells nothing
      groups.push(`<div class="pb-group"><span class="pb-glabel">${esc(f.label)}</span><div class="pb-vals">${vals.map((v) => {
        const on = !!state.sel[f.key]?.has(v.value);
        const term = f.key === "tags" && describeTerm ? describeTerm(v.value) : null;
        return `<button type="button" class="pb-val" aria-pressed="${on}" ${!on && !v.count ? "disabled" : ""} data-f="${esc(f.key)}" data-v="${esc(v.value)}"${term?.gloss ? ` title="${esc(term.gloss)}"` : ""}>${esc(v.label)} <span class="pb-n">${v.count}</span></button>`;
      }).join("")}</div></div>`);
    }
    rail.innerHTML = groups.join("") || `<p class="pb-hint">Nothing to filter by yet: presets say more about themselves once they are saved in the library.</p>`;
    const n = activeChips().length;
    filtersEl.querySelector("summary").textContent = n ? `Filters · ${n}` : "Filters";
  }

  function activeChips() {
    const out = [];
    if (state.favOnly) out.push({ k: "Close at hand", v: "Favourites", clear: "fav" });
    if (state.minRating) out.push({ k: "Rating", v: state.minRating === RATING_MAX ? "5 stars" : `${state.minRating} stars and up`, clear: "rating" });
    for (const f of facets) for (const v of state.sel[f.key] ?? []) out.push({ k: f.label, v: labelOf(f, v), clear: `f:${f.key}:${v}` });
    return out;
  }
  function renderChips() {
    const c = activeChips();
    chips.innerHTML = c.length ? c.map((x) => `<span class="pb-chip"><span class="pb-k">${esc(x.k)}</span> ${esc(x.v)}<button type="button" aria-label="Remove the filter ${esc(x.k)}: ${esc(x.v)}" data-clear="${esc(x.clear)}">×</button></span>`).join("") +
      `<button type="button" class="pb-btn quiet" data-clear="all">Clear all</button>` : "";
  }

  function renderQuick() {
    // Favourites and recent presets, one press away, when nothing is filtered and no set is chosen (as Vane's Quick Sounds).
    if (isFiltering(state) || state.setId) { quick.innerHTML = ""; return; }
    const favs = presets.filter((p) => p.favourite);
    const rec = recent.map(byId).filter((p) => p && !p.favourite);
    const row = (label, ps) => ps.length ? `<div class="pb-qrow"><span class="pb-glabel">${label}</span>${ps.slice(0, 6).map((p) =>
      `<button type="button" class="pb-qp" data-choose="${esc(p.id)}" aria-current="${p.id === state.current}">${p.favourite ? '<span aria-hidden="true">★ </span>' : ""}${esc(p.title)}</button>`).join("")}</div>` : "";
    quick.innerHTML = row("Favourites", favs) + row("Recent", rec);
  }

  const factsOf = (p) => factKeys.flatMap((k) => valuesOf(p, k).map((v) => labelOf(facets.find((f) => f.key === k), v)));
  function optionLabel(p) {
    const bits = [p.title, ...factsOf(p)];
    if (p.rating) bits.push(`${p.rating} of 5 stars`);
    if (p.favourite) bits.push("favourite");
    if (p.id === state.current) bits.push(state.edited ? "playing now, edited" : "playing now");
    return bits.join(", ");
  }

  function renderList() {
    const rows = visible();
    count.textContent = rows.length === presets.length ? `${presets.length}` : `${rows.length} of ${presets.length}`;
    if (!rows.length) {
      list.innerHTML = `<li class="pb-empty" role="presentation">${presets.length
        ? (state.setId && !isFiltering(state) ? "This set is empty. Choose presets in All presets and add them." : "No preset matches. Try fewer words or filters.")
        : esc(opts.emptyHint ?? "No presets yet. Save one and it shows here.")}</li>`;
      list.removeAttribute("aria-activedescendant");
      return;
    }
    if (!rows.some((p) => p.id === state.active)) state.active = (rows.find((p) => p.id === state.current) ?? rows[0]).id;
    const row = (p) => {
      const cur = p.id === state.current;
      const facts = factsOf(p).join(" · ");
      const stars = p.rating ? `<span class="pb-stars" aria-hidden="true">${"★".repeat(p.rating)}<span class="off">${"★".repeat(RATING_MAX - p.rating)}</span></span>` : "";
      return `<li role="option" id="${id}-o-${esc(p.id)}" data-id="${esc(p.id)}" aria-selected="${p.id === state.active}" aria-label="${esc(optionLabel(p))}" class="pb-row${cur ? " cur" : ""}${p.id === state.active ? " active" : ""}">` +
        `<span class="pb-name">${p.favourite ? '<span class="pb-fav" aria-hidden="true">★</span>' : ""}${marked(p.title, state.q)}${cur && state.edited ? ' <span class="pb-edited" aria-hidden="true">edited</span>' : ""}</span>` +
        `<span class="pb-facts" aria-hidden="true">${esc(facts)}${cur ? (facts ? " · " : "") + "playing now" : ""}${p.versions > 1 ? ` · ${p.versions} versions` : ""}</span>` +
        (p.tags?.length ? `<span class="pb-tags" aria-hidden="true">${p.tags.map((t) => `<span class="pb-tag">${esc(t)}</span>`).join("")}</span>` : "") +
        stars + `</li>`;
    };
    list.innerHTML = grouping()
      ? groupsOf(rows, groupBy).map((g, i) => `<li role="group" class="pb-grp" aria-labelledby="${id}-g-${i}">` +
        `<div class="pb-ghead" id="${id}-g-${i}">${esc(g.label)} <span class="pb-n">${g.presets.length}</span></div>` +
        `<ul role="none" class="pb-sub">${g.presets.map(row).join("")}</ul></li>`).join("")
      : rows.map(row).join("");
    list.setAttribute("aria-activedescendant", `${id}-o-${state.active}`);
  }

  function renderNow() {
    const p = state.current ? byId(state.current) : null;
    if (!p) { now.innerHTML = `<p class="pb-hint">Choose a preset to hear it.</p>`; return; }
    const set = currentSet();
    const inSet = set && (set.members.includes(p.presetId ?? p.id) || set.members.includes(p.id));
    const pos = set && inSet ? set.members.indexOf(p.presetId ?? p.id) : -1;
    const terms = describeTerm ? (p.tags ?? []).map((t) => ({ t, term: describeTerm(t) })).filter((x) => x.term) : [];
    const known = [...new Set([...presets.flatMap((x) => x.tags ?? []), ...(opts.suggestWords ?? [])])];
    now.innerHTML =
      `<div class="pb-now-head"><span class="pb-now-name">${esc(p.title)}</span>${state.edited ? '<span class="pb-edited">edited, not saved</span>' : ""}` +
      (opts.onFavourite ? `<button type="button" class="pb-btn pb-star${p.favourite ? " on" : ""}" aria-pressed="${p.favourite}" data-fav-toggle>${p.favourite ? "★ Favourite" : "☆ Favourite"}</button>` : "") + `</div>` +
      `<p class="pb-now-facts">${esc([...factsOf(p), p.piece && !factKeys.includes("piece") ? `from ${p.piece}` : ""].filter(Boolean).join(" · "))}</p>` +
      (opts.onRate ? `<div class="pb-rate" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) =>
        `<button type="button" class="pb-r${n <= (p.rating ?? 0) ? " on" : ""}" aria-pressed="${n === p.rating}" aria-label="${n} star${n > 1 ? "s" : ""}" data-rate="${n}">★</button>`).join("")}` +
        (p.rating ? `<button type="button" class="pb-btn quiet" data-rate="0">No rating</button>` : "") + `</div>` : "") +
      `<div class="pb-words"><span class="pb-glabel">Words</span>${(p.tags ?? []).map((t) => `<span class="pb-tag">${esc(t)}${opts.onTags ? `<button type="button" aria-label="Take away the word ${esc(t)}" data-untag="${esc(t)}">×</button>` : ""}</span>`).join("") || '<span class="pb-hint">none yet</span>'}` +
      (opts.onTags ? `<form class="pb-tagform"><label><span class="pb-vh">Add a word for this preset</span><input class="pb-tagin" list="${id}-words" placeholder="Add a word" maxlength="40"></label><datalist id="${id}-words">${known.map((w) => `<option value="${esc(w)}">`).join("")}</datalist></form>` : "") + `</div>` +
      (terms.length ? `<dl class="pb-terms">${terms.map(({ t, term }) => `<div><dt>${esc(term.label ?? t)}${term.fr ? ` <span lang="fr-CA">(${esc(term.fr)})</span>` : ""}</dt><dd>${esc(term.gloss ?? "")}${term.url ? ` <a href="${esc(term.url)}" target="_blank" rel="noopener">More about it</a>` : ""}</dd></div>`).join("")}</dl>` : "") +
      (set && opts.onSetMembers ? `<div class="pb-inset"><span class="pb-glabel">${esc(set.title)}</span>${inSet
        ? `<span>${pos + 1} of ${set.members.length}</span><button type="button" class="pb-btn quiet" data-move="-1" aria-label="Earlier in the set">↑</button><button type="button" class="pb-btn quiet" data-move="1" aria-label="Later in the set">↓</button><button type="button" class="pb-btn" data-inset>Take out of the set</button>`
        : `<button type="button" class="pb-btn" data-inset>Add to the set</button>`}</div>` : "") +
      (state.previous ? `<p class="pb-hint">Hold <kbd>B</kbd>, or press and hold <button type="button" class="pb-btn quiet" data-compare>Compare</button>, to hear ${esc(byId(state.previous)?.title ?? "the one before")}.</p>` : "");
  }

  function renderAc() {
    const items = state.acOpen ? suggestions(presets, state, facets, describeTerm) : [];
    ac._items = items;
    q.setAttribute("aria-expanded", String(items.length > 0));
    if (!items.length) { ac.hidden = true; ac.innerHTML = ""; q.removeAttribute("aria-activedescendant"); return; }
    ac.hidden = false;
    ac.innerHTML = items.map((s, i) => `<li role="option" id="${id}-ac-${i}" aria-selected="${i === state.acIdx}" data-ac="${i}" class="${i === state.acIdx ? "active" : ""}">` +
      `<span>${esc(s.label)}</span><span class="pb-k">${esc(s.facetLabel)}${s.term && fold(s.term.label ?? "") !== fold(s.value) ? " · " + esc(s.term.label) : ""}</span><span class="pb-n">${s.count}</span></li>`).join("");
    if (state.acIdx >= 0) q.setAttribute("aria-activedescendant", `${id}-ac-${state.acIdx}`); else q.removeAttribute("aria-activedescendant");
  }

  function renderAll() { renderSets(); renderRail(); renderChips(); renderQuick(); renderList(); renderNow(); }

  // ── acts ──
  function choose(p, how) {
    if (!p) return;
    if (p.id !== state.current) {
      state.previous = state.current;
      state.current = p.id;
      state.edited = false;
      recent = [p.id, ...recent.filter((x) => x !== p.id)].slice(0, 8);
      opts.onRecent && opts.onRecent(recent.slice());
    }
    state.active = p.id;
    opts.onChoose && opts.onChoose(p, { how });
    renderQuick(); renderList(); renderNow();
    const row = list.querySelector(`[data-id="${cssq(p.id)}"]`);
    if (row && row.scrollIntoView) row.scrollIntoView({ block: "nearest" });
  }
  const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");

  function moveActive(delta, { to } = {}) {
    const rows = visible();
    if (!rows.length) return;
    let next;
    if (to === "first") next = rows[0];
    else if (to === "last") next = rows[rows.length - 1];
    else {
      const i = rows.findIndex((p) => p.id === state.active);
      next = rows[Math.max(0, Math.min(rows.length - 1, (i < 0 ? 0 : i + delta)))];
    }
    if (loadOnMove) choose(next, "move");
    else { state.active = next.id; renderList(); }
  }

  function startCompare() {
    if (state.comparing || !state.previous) return;
    const prev = byId(state.previous);
    if (!prev) return;
    state.comparing = true;
    host.classList.add("pb-comparing");
    opts.onChoose && opts.onChoose(prev, { how: "compare" });
  }
  function endCompare() {
    if (!state.comparing) return;
    state.comparing = false;
    host.classList.remove("pb-comparing");
    const cur = byId(state.current);
    if (cur) opts.onChoose && opts.onChoose(cur, { how: "compare-end" });
  }

  function toggleFilter(key, value) {
    const s = state.sel[key] ?? (state.sel[key] = new Set());
    if (s.has(value)) s.delete(value); else s.add(value);
    renderAll();
  }

  // ── events ──
  q.addEventListener("input", () => { state.q = q.value; state.acOpen = true; state.acIdx = -1; renderAc(); renderRail(); renderChips(); renderQuick(); renderList(); });
  q.addEventListener("focus", () => { if (state.q) { state.acOpen = true; renderAc(); } });
  q.addEventListener("blur", () => setTimeout(() => { state.acOpen = false; renderAc(); }, 150));
  q.addEventListener("keydown", (e) => {
    const items = ac._items ?? [];
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (state.acOpen && items.length && state.acIdx < items.length - 1) { state.acIdx++; renderAc(); }
      else { state.acOpen = false; renderAc(); list.focus(); }
    } else if (e.key === "ArrowUp" && state.acOpen && items.length) {
      e.preventDefault(); state.acIdx = Math.max(-1, state.acIdx - 1); renderAc();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const s = items[state.acIdx];
      if (s) applySuggestion(s);
      else { const first = visible()[0]; if (first) { choose(first, "enter"); list.focus(); } }
    } else if (e.key === "Escape") {
      if (state.acOpen && items.length) { state.acOpen = false; renderAc(); }
      else if (q.value) { q.value = ""; state.q = ""; renderAll(); }
    }
  });
  function applySuggestion(s) {
    (state.sel[s.facet] ?? (state.sel[s.facet] = new Set())).add(s.value);
    // The typed word turns into a filter: take it out of the search.
    q.value = ""; state.q = ""; state.acOpen = false; state.acIdx = -1;
    renderAc(); renderAll(); q.focus();
  }
  ac.addEventListener("mousedown", (e) => { const li = e.target.closest("[data-ac]"); if (!li) return; e.preventDefault(); applySuggestion((ac._items ?? [])[+li.getAttribute("data-ac")]); });
  sortSel.addEventListener("change", () => { state.sort = sortSel.value; renderList(); });

  setsEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-newset]")) { state.newSet = true; renderSets(); const i = setsEl.querySelector(".pb-newset-name"); if (i) i.focus(); return; }
    if (e.target.closest("[data-cancel-set]")) { state.newSet = false; renderSets(); return; }
    const b = e.target.closest("[data-set]"); if (!b) return;
    const sid = b.getAttribute("data-set") || null;
    state.setId = sid; syncSet();
    opts.onSetChoose && opts.onSetChoose(sid);
    renderAll();
  });
  setsEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = setsEl.querySelector(".pb-newset-name")?.value.trim();
    state.newSet = false;
    if (name && opts.onNewSet) opts.onNewSet(name, state.current ? [byId(state.current)?.presetId ?? state.current] : []);
    renderSets();
  });

  rail.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.hasAttribute("data-fav")) { state.favOnly = !state.favOnly; renderAll(); return; }
    if (b.hasAttribute("data-rating")) { const m = +b.getAttribute("data-rating"); state.minRating = state.minRating === m ? 0 : m; renderAll(); return; }
    if (b.hasAttribute("data-f")) toggleFilter(b.getAttribute("data-f"), b.getAttribute("data-v"));
  });
  chips.addEventListener("click", (e) => {
    const b = e.target.closest("[data-clear]"); if (!b) return;
    const d = b.getAttribute("data-clear");
    if (d === "all") { state.sel = {}; state.favOnly = false; state.minRating = 0; state.q = ""; q.value = ""; }
    else if (d === "fav") state.favOnly = false;
    else if (d === "rating") state.minRating = 0;
    else if (d.startsWith("f:")) { const rest = d.slice(2), i = rest.indexOf(":"); state.sel[rest.slice(0, i)]?.delete(rest.slice(i + 1)); }
    renderAll();
    q.focus();
  });
  quick.addEventListener("click", (e) => { const b = e.target.closest("[data-choose]"); if (b) choose(byId(b.getAttribute("data-choose")), "quick"); });

  list.addEventListener("click", (e) => { const li = e.target.closest("[role=option]"); if (li) choose(byId(li.getAttribute("data-id")), "click"); });
  list.addEventListener("dblclick", (e) => { const li = e.target.closest("[role=option]"); if (li) { const p = byId(li.getAttribute("data-id")); choose(p, "enter"); opts.onDone && opts.onDone(p); } });
  list.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); moveActive(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); moveActive(-1); }
    else if (e.key === "Home") { e.preventDefault(); moveActive(0, { to: "first" }); }
    else if (e.key === "End") { e.preventDefault(); moveActive(0, { to: "last" }); }
    else if (e.key === "Enter" || (e.key === " " && !loadOnMove)) {
      e.preventDefault();
      const p = byId(state.active);
      if (p) { choose(p, "enter"); opts.onDone && opts.onDone(p); }
    } else if ((e.key === "b" || e.key === "B") && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault(); if (!e.repeat) startCompare();
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      // Typing in the list goes to the search box.
      e.preventDefault(); q.focus(); q.value += e.key; state.q = q.value; state.acOpen = true; renderAc(); renderRail(); renderChips(); renderQuick(); renderList();
    }
  });
  list.addEventListener("keyup", (e) => { if (e.key === "b" || e.key === "B") endCompare(); });
  list.addEventListener("blur", endCompare);

  now.addEventListener("click", (e) => {
    const p = byId(state.current); if (!p) return;
    if (e.target.closest("[data-fav-toggle]")) { p.favourite = !p.favourite; opts.onFavourite && opts.onFavourite(p, p.favourite); renderAll(); return; }
    const r = e.target.closest("[data-rate]");
    if (r) { const n = +r.getAttribute("data-rate"); p.rating = n === p.rating ? 0 : n; opts.onRate && opts.onRate(p, p.rating); renderRail(); renderList(); renderNow(); return; }
    const u = e.target.closest("[data-untag]");
    if (u) { const t = u.getAttribute("data-untag"); p.tags = (p.tags ?? []).filter((x) => fold(x) !== fold(t)); opts.onTags && opts.onTags(p, { add: [], remove: [t] }); renderAll(); return; }
    const set = currentSet();
    if (set && e.target.closest("[data-inset]")) {
      const key = p.presetId ?? p.id;
      const has = set.members.includes(key) || set.members.includes(p.id);
      set.members = has ? set.members.filter((m) => m !== key && m !== p.id) : [...set.members, key];
      syncSet(); opts.onSetMembers && opts.onSetMembers(set, set.members.slice()); renderAll(); return;
    }
    const mv = e.target.closest("[data-move]");
    if (set && mv) {
      const key = p.presetId ?? p.id, i = set.members.indexOf(key), j = i + Number(mv.getAttribute("data-move"));
      if (i < 0 || j < 0 || j >= set.members.length) return;
      [set.members[i], set.members[j]] = [set.members[j], set.members[i]];
      syncSet(); opts.onSetMembers && opts.onSetMembers(set, set.members.slice()); renderList(); renderNow(); return;
    }
  });
  now.addEventListener("pointerdown", (e) => { if (e.target.closest("[data-compare]")) startCompare(); });
  now.addEventListener("pointerup", endCompare);
  now.addEventListener("pointerleave", endCompare);
  now.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = byId(state.current); const inp = now.querySelector(".pb-tagin");
    const w = inp?.value.trim().replace(/^#/, "").slice(0, 40);
    if (!p || !w) return;
    if (!(p.tags ?? []).some((t) => fold(t) === fold(w))) { p.tags = [...(p.tags ?? []), w]; opts.onTags && opts.onTags(p, { add: [w], remove: [] }); }
    renderAll();
    now.querySelector(".pb-tagin")?.focus();
  });

  renderAll();

  return {
    /** Replace the presets (after a save, a change record, a listing from the shell). */
    setPresets(next) { presets = (next ?? []).slice(); renderAll(); },
    getPresets: () => presets.slice(),
    /** Say which preset is playing, and whether it has been changed since it was chosen or saved. */
    setCurrent(pid, { edited = false } = {}) {
      const p = byId(pid);
      if (p && p.id !== state.current) { state.previous = state.current; state.current = p.id; state.active = p.id; }
      else if (!p) state.current = pid;
      state.edited = !!edited; renderQuick(); renderList(); renderNow();
    },
    setEdited(on) { state.edited = !!on; renderList(); renderNow(); },
    setSets(next, setId = state.setId) { sets = (next ?? []).map((s) => ({ ...s, members: (s.members ?? []).slice() })); state.setId = setId; syncSet(); renderAll(); },
    setRecent(next) { recent = (next ?? []).slice(); renderQuick(); },
    /** The next or previous preset (a key, a pedal, a program change), in the set when one is chosen, else in the list as filtered. */
    step(delta = 1) { const p = stepFrom(visible(), state.current, delta); if (p) choose(p, "step"); return p; },
    /** Where in the list or set the playing preset is: { index, count, set }. */
    position() { const rows = visible(); return { index: rows.findIndex((p) => p.id === state.current), count: rows.length, set: currentSet()?.title ?? null }; },
    focus() { list.focus(); },
    focusSearch() { q.focus(); },
    getState: () => ({ q: state.q, sel: Object.fromEntries(Object.entries(state.sel).map(([k, v]) => [k, [...v]])), favOnly: state.favOnly, minRating: state.minRating, sort: state.sort, setId: state.setId, current: state.current, edited: state.edited }),
    destroy() { host.innerHTML = ""; host.classList.remove("pb", "pb-compact", "pb-comparing"); },
  };
}
