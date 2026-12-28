// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPresetBrowser, DEFAULT_PRESET_FACETS } from "./preset-browser.js";
import { facetCounts, filtered, fold, groupsOf, stepFrom, suggestions } from "./preset-browser-model.js";

const P = (id, title, facets = {}, extra = {}) => ({ id, presetId: id, title, piece: facets.piece ?? "vane", tags: [], rating: 0, favourite: false, facets: { piece: "vane", ...facets }, savedAt: "2026-12-2" + (id.length % 9) + "T10:00:00Z", ...extra });
const presets = () => [
  P("a", "Breathy alto", { engine: "windcore", playedBy: "breath", voices: "mono", tuning: "12-TET" }, { tags: ["breathy", "warm"], rating: 4, favourite: true }),
  P("b", "Glass bells", { engine: "fm", playedBy: "touch", voices: "poly", piece: "menagerie" }, { tags: ["bright"], rating: 2 }),
  P("c", "Été doux", { engine: "clair", playedBy: "keys", voices: "poly" }, { tags: ["warm"] }),
  P("d", "Reed growl", { engine: "frankensax", playedBy: "breath", voices: "mono" }, { tags: ["rough"], rating: 5 }),
];
const TERMS = {
  warm: { label: "warm", fr: "chaud", gloss: "Full in the low middle, soft on top." },
  breathy: { label: "breathy", fr: "soufflé", gloss: "Breath heard with the pitch." },
};
const describeTerm = (t) => TERMS[fold(t)] ?? null;
const F = DEFAULT_PRESET_FACETS;
const S = (over = {}) => ({ q: "", sel: {}, favOnly: false, minRating: 0, setMembers: null, sort: "name", ...over });

describe("the model", () => {
  it("finds by every word typed, folding case and accents", () => {
    expect(filtered(presets(), S({ q: "ete" }), F).map((p) => p.id)).toEqual(["c"]);
    expect(filtered(presets(), S({ q: "BREATH mono" }), F).map((p) => p.id)).toEqual(["a", "d"]);
  });
  it("finds a word through its other language in the lexicon", () => {
    expect(filtered(presets(), S({ q: "chaud" }), F, describeTerm).map((p) => p.id).sort()).toEqual(["a", "c"]);
    expect(filtered(presets(), S({ q: "souffle" }), F, describeTerm).map((p) => p.id)).toEqual(["a"]);
  });
  it("treats values of one facet as alternatives and tags as all required", () => {
    expect(filtered(presets(), S({ sel: { playedBy: new Set(["breath", "keys"]) } }), F).map((p) => p.id)).toEqual(["a", "d", "c"].sort((x, y) => presets().find((p) => p.id === x).title.localeCompare(presets().find((p) => p.id === y).title)));
    expect(filtered(presets(), S({ sel: { tags: new Set(["warm", "breathy"]) } }), F).map((p) => p.id)).toEqual(["a"]);
  });
  it("counts what each value would leave, against the other filters", () => {
    const voices = facetCounts(presets(), S({ sel: { playedBy: new Set(["breath"]) } }), F.find((f) => f.key === "voices"), null, F);
    expect(voices).toEqual([{ value: "mono", label: "mono", count: 2 }, { value: "poly", label: "poly", count: 0 }]);
  });
  it("keeps a set's own order and filters within it", () => {
    expect(filtered(presets(), S({ setMembers: ["d", "a", "b"] }), F).map((p) => p.id)).toEqual(["d", "a", "b"]);
    expect(filtered(presets(), S({ setMembers: ["d", "a", "b"], sel: { voices: new Set(["poly"]) } }), F).map((p) => p.id)).toEqual(["b"]);
  });
  it("suggests facet values and words, with lexicon terms in either language", () => {
    const s = suggestions(presets(), S({ q: "cha" }), F, describeTerm);
    expect(s[0]).toMatchObject({ facet: "tags", value: "warm", count: 2 });
    expect(suggestions(presets(), S({ q: "mo" }), F).map((x) => x.value)).toContain("mono");
  });
  it("steps and wraps", () => {
    const l = presets();
    expect(stepFrom(l, "a", 1).id).toBe("b");
    expect(stepFrom(l, "d", 1).id).toBe("a");
    expect(stepFrom(l, "a", -1).id).toBe("d");
    expect(stepFrom(l, "zz", 1).id).toBe("a");
    expect(stepFrom([], "a", 1)).toBe(null);
  });
  it("sorts by rating or newest when asked", () => {
    expect(filtered(presets(), S({ sort: "rating" }), F).map((p) => p.id)).toEqual(["d", "a", "b", "c"]);
  });
});

describe("the preset browser", () => {
  let host;
  beforeEach(() => { document.body.innerHTML = ""; host = document.createElement("div"); document.body.append(host); });
  const opt = (id) => host.querySelector(`[role=option][data-id="${id}"]`);
  const key = (el, k, type = "keydown") => el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true }));

  it("lists presets as one listbox, each option named with its facts", () => {
    createPresetBrowser(host, { presets: presets(), current: "a" });
    const list = host.querySelector(".pb-list");
    expect(list.getAttribute("role")).toBe("listbox");
    expect(list.querySelectorAll("[role=option]").length).toBe(4);
    expect(opt("a").getAttribute("aria-label")).toBe("Breathy alto, windcore, breath, mono, 12-TET, 4 of 5 stars, favourite, playing now");
    expect(host.querySelector(".pb-title").textContent).toBe("Presets");
  });

  it("plays each preset as the arrows reach it, and Enter keeps it", () => {
    const onChoose = vi.fn(), onDone = vi.fn();
    createPresetBrowser(host, { presets: presets(), current: "a", onChoose, onDone });
    const list = host.querySelector(".pb-list");
    key(list, "ArrowDown");
    expect(onChoose).toHaveBeenLastCalledWith(expect.objectContaining({ id: "c" }), { how: "move" });   // sorted by name: Breathy, Été, Glass, Reed
    expect(list.getAttribute("aria-activedescendant")).toMatch(/-o-c$/);
    key(list, "End");
    expect(onChoose).toHaveBeenLastCalledWith(expect.objectContaining({ id: "d" }), { how: "move" });
    key(list, "Enter");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ id: "d" }));
  });

  it("can move without playing, for a piece that would rather not", () => {
    const onChoose = vi.fn();
    createPresetBrowser(host, { presets: presets(), current: "a", onChoose, loadOnMove: false });
    key(host.querySelector(".pb-list"), "ArrowDown");
    expect(onChoose).not.toHaveBeenCalled();
    key(host.querySelector(".pb-list"), "Enter");
    expect(onChoose).toHaveBeenCalledWith(expect.objectContaining({ id: "c" }), { how: "enter" });
  });

  it("holding B plays the preset before, letting go comes back", () => {
    const onChoose = vi.fn();
    const pb = createPresetBrowser(host, { presets: presets(), current: "a", onChoose });
    pb.setCurrent("d");
    const list = host.querySelector(".pb-list");
    key(list, "b");
    expect(onChoose).toHaveBeenLastCalledWith(expect.objectContaining({ id: "a" }), { how: "compare" });
    key(list, "b", "keyup");
    expect(onChoose).toHaveBeenLastCalledWith(expect.objectContaining({ id: "d" }), { how: "compare-end" });
  });

  it("narrows as each key is typed, and a suggestion becomes a filter chip", () => {
    createPresetBrowser(host, { presets: presets(), describeTerm });
    const q = host.querySelector(".pb-q");
    q.value = "cha"; q.dispatchEvent(new Event("input"));
    expect(host.querySelectorAll("[role=option][data-id]").length).toBe(2);
    expect(q.getAttribute("aria-expanded")).toBe("true");
    key(q, "ArrowDown"); key(q, "Enter");
    expect(q.value).toBe("");
    expect(host.querySelector(".pb-chip").textContent).toContain("warm");
    expect(host.querySelectorAll(".pb-list [role=option]").length).toBe(2);
    host.querySelector('[data-clear="all"]').click();
    expect(host.querySelectorAll(".pb-list [role=option]").length).toBe(4);
  });

  it("typing in the list goes to the search box", () => {
    createPresetBrowser(host, { presets: presets() });
    key(host.querySelector(".pb-list"), "g");
    expect(host.querySelector(".pb-q").value).toBe("g");
    expect(document.activeElement).toBe(host.querySelector(".pb-q"));
  });

  it("filters by a facet with counts, and greys out what would leave nothing", () => {
    createPresetBrowser(host, { presets: presets() });
    const btn = (k, v) => host.querySelector(`.pb-val[data-f="${k}"][data-v="${v}"]`);
    btn("playedBy", "breath").click();
    expect(host.querySelectorAll(".pb-list [role=option]").length).toBe(2);
    expect(btn("voices", "poly").disabled).toBe(true);
    expect(btn("voices", "mono").textContent).toContain("2");
  });

  it("shows favourites and recent presets one press away until something is filtered", () => {
    const onChoose = vi.fn();
    createPresetBrowser(host, { presets: presets(), recent: ["d"], onChoose });
    const quick = [...host.querySelectorAll(".pb-qp")].map((b) => b.textContent.trim());
    expect(quick).toEqual(["★ Breathy alto", "Reed growl"]);
    host.querySelector('.pb-qp[data-choose="d"]').click();
    expect(onChoose).toHaveBeenCalledWith(expect.objectContaining({ id: "d" }), { how: "quick" });
  });

  it("rates, marks a favourite and adds a word to the preset playing, through callbacks", () => {
    const onRate = vi.fn(), onFavourite = vi.fn(), onTags = vi.fn();
    createPresetBrowser(host, { presets: presets(), current: "c", onRate, onFavourite, onTags, describeTerm });
    host.querySelector('[data-rate="3"]').click();
    expect(onRate).toHaveBeenCalledWith(expect.objectContaining({ id: "c" }), 3);
    host.querySelector("[data-fav-toggle]").click();
    expect(onFavourite).toHaveBeenCalledWith(expect.objectContaining({ id: "c" }), true);
    const inp = host.querySelector(".pb-tagin"); inp.value = "#mellow";
    host.querySelector(".pb-tagform").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    expect(onTags).toHaveBeenCalledWith(expect.objectContaining({ id: "c" }), { add: ["mellow"], remove: [] });
    host.querySelector('[data-untag="warm"]').click();
    expect(onTags).toHaveBeenLastCalledWith(expect.objectContaining({ id: "c" }), { add: [], remove: ["warm"] });
  });

  it("says what the preset's words mean, in English and French, from the lexicon", () => {
    createPresetBrowser(host, { presets: presets(), current: "a", describeTerm });
    const terms = host.querySelector(".pb-terms");
    expect(terms.querySelectorAll("dt").length).toBe(2);
    expect(terms.textContent).toContain("Breath heard with the pitch.");
    expect(terms.querySelector('[lang="fr-CA"]').textContent).toBe("(soufflé)");
  });

  it("steps through a set in its own order, and adds to it", () => {
    const onChoose = vi.fn(), onSetMembers = vi.fn();
    const pb = createPresetBrowser(host, { presets: presets(), current: "d", onChoose, onSetMembers,
      sets: [{ id: "s1", title: "Gig", members: ["d", "b"] }], setId: "s1" });
    expect([...host.querySelectorAll(".pb-list [role=option]")].map((o) => o.dataset.id)).toEqual(["d", "b"]);
    expect(pb.step(1).id).toBe("b");
    expect(pb.step(1).id).toBe("d");
    expect(pb.position()).toEqual({ index: 0, count: 2, set: "Gig" });
    host.querySelector('.pb-set[data-set=""]').click();
    expect(pb.getState().setId).toBe(null);
  });

  it("marks the preset playing as edited until it is saved", () => {
    const pb = createPresetBrowser(host, { presets: presets(), current: "a" });
    pb.setEdited(true);
    expect(opt("a").getAttribute("aria-label")).toContain("playing now, edited");
    expect(host.querySelector(".pb-now .pb-edited").textContent).toBe("edited, not saved");
  });

  it("says plainly when nothing matches or nothing is there yet", () => {
    createPresetBrowser(host, { presets: [] });
    expect(host.querySelector(".pb-empty").textContent).toContain("No presets yet");
  });

  it("escapes what presets say about themselves", () => {
    createPresetBrowser(host, { presets: [P("x", "<img src=x onerror=alert(1)>", {}, { tags: ["<b>"] })], current: "x" });
    expect(host.querySelector("img")).toBe(null);
    expect(host.querySelector(".pb-name").textContent).toContain("<img");
  });

  it("shows the list under headings when asked, and moves across the groups in their order", () => {
    const onChoose = vi.fn();
    const pb = createPresetBrowser(host, { presets: presets(), current: "a", onChoose, groupBy: { key: "playedBy", order: ["keys", "breath"], labels: { keys: "Keys" } } });
    const heads = [...host.querySelectorAll(".pb-list .pb-ghead")].map((h) => h.textContent.replace(/\s*\d+$/, ""));
    expect(heads).toEqual(["Keys", "breath", "touch"]);
    expect(host.querySelector(".pb-list [role=group]").getAttribute("aria-labelledby")).toBe(host.querySelector(".pb-ghead").id);
    expect([...host.querySelectorAll(".pb-list [role=option]")].map((o) => o.dataset.id)).toEqual(["c", "a", "d", "b"]);
    expect(pb.step(1).id).toBe("d");
    expect(pb.step(1).id).toBe("b");
    expect(pb.step(1).id).toBe("c");
  });
});

describe("groups", () => {
  it("puts each preset under its first value, in the order given, then the rest by name", () => {
    const g = groupsOf(presets(), { key: "engine", order: ["fm", "clair"] });
    expect(g.map((x) => x.value)).toEqual(["fm", "clair", "frankensax", "windcore"]);
    expect(groupsOf([P("z", "Z")], { key: "nothing", other: "Yours" })[0]).toMatchObject({ value: "Yours", label: "Yours" });
  });
});
