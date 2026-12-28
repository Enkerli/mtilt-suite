// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { DEGREES, readRole } from "@enkerli/arrange";
import * as L from "./lesson.js";
import { makePlayer } from "./sound.js";
import { readRoleText, roleInHash } from "../arranger/src/roles.js";

const kindsOf = (part) => readRole({ ...L.FIRST_ROLE, [part]: { kind: "?" } }).errors[0].message.replace("one of ", "").split(", ").sort();

describe("the words", () => {
  for (const part of L.PARTS) {
    it(`${part}: the engine's kinds, each starting with something that plays`, () => {
      expect(Object.keys(L.WORDS[part].kinds).sort()).toEqual(kindsOf(part));
      for (const [kind, k] of Object.entries(L.WORDS[part].kinds)) {
        const role = L.withKind(L.FIRST_ROLE, part, kind);
        expect(readRole(role), kind).toMatchObject({ ok: true });
        const notes = L.bassOf(role);
        expect(notes.length, kind).toBeGreaterThan(0);
        expect(L.sentence(role)).not.toMatch(/undefined|NaN/);
        notes.forEach((_, i) => expect(Object.values(L.why(role, notes, i)).join(" ")).not.toMatch(/undefined|NaN/));
        for (const [field, f] of Object.entries(k.fields)) {
          for (const v of f.choices?.map(([x]) => x) ?? f.range?.slice(0, 2) ?? []) expect(readRole(L.withField(role, part, field, v)), `${kind}.${field} ${v}`).toMatchObject({ ok: true });
        }
      }
    });
  }
  it("names only degrees the engine knows", () => {
    for (const d of ["R", "2", "♭3", "3", "4", "5", "♯5", "6", "♭7", "7", "9", "8"]) expect(DEGREES).toContain(d);
  });
});

describe("the text", () => {
  it("reads back as it was written, for the first role, every try and every shipped role", () => {
    const all = [L.FIRST_ROLE, ...L.STEPS.flatMap((s) => s.tries.map(([, fn]) => fn(L.FIRST_ROLE))), ...L.SHIPPED];
    for (const r of all) expect(L.check(L.roleText(r))).toEqual({ ok: true, role: r });
  });
  it("every try changes what is heard", () => {
    const first = JSON.stringify(L.bassOf(L.FIRST_ROLE));
    for (const [label, fn] of L.STEPS.flatMap((s) => s.tries)) expect(JSON.stringify(L.bassOf(fn(L.FIRST_ROLE))), label).not.toBe(first);
  });
  it("finds the line of a mistake", () => {
    const bad = L.check(L.roleText(L.withField(L.FIRST_ROLE, "duration", "fraction", 7)));
    expect(bad.errors).toEqual([{ field: "duration.fraction", message: expect.stringMatching(/number from/), line: 6 }]);
    expect(L.check('{ "id": ').ok).toBe(false);
  });
  it("arrives in Consort whole", () => {
    const text = roleInHash(new URL(L.consortLink(L.SHIPPED[5]), "https://x.test/apps/write-a-role/").hash);
    expect(readRoleText(text)).toEqual({ ok: true, role: L.SHIPPED[5] });
  });
  it("makes an id from any name", () => {
    expect(L.idFrom("Ma basse d'été")).toBe("ma-basse-d-ete");
    expect(L.idFrom("低音")).toBe("my-role");
  });
});

describe("the role as code", () => {
  it("every shipped role and the first role, in every target, with this tune's notes when it needs them", () => {
    for (const role of [L.FIRST_ROLE, ...L.SHIPPED]) {
      for (const t of L.CODE_TARGETS) {
        const c = L.codeFor(role, t.id);
        expect(c.text, `${role.id} ${t.id}`).not.toMatch(/undefined|NaN|\[object/);
        expect(c.form).toBe(L.canRule(role).ok ? "rule" : "notes");
        if (c.form === "notes") expect(c.text).toContain("the tune in Write a role");
      }
    }
    expect(L.codeFile(L.FIRST_ROLE, "pd")).toBe("my-bass.pd");
  });
  it("takes a role handed over in the address, and nothing else", () => {
    const funky = L.SHIPPED.find((r) => r.id === "funky");
    expect(L.roleFromHash(`#role=${encodeURIComponent(JSON.stringify(funky))}`)).toEqual(funky);
    expect(L.roleFromHash("#role=%7B")).toBe(null);
    expect(L.roleFromHash("#other")).toBe(null);
  });
});

describe("why this note", () => {
  it("a turn, a landing and an approach", () => {
    const fifth = { ...L.FIRST_ROLE, rhythm: { kind: "beats", every: 1 }, duration: { kind: "untilNext" }, pitch: { kind: "degrees", cycle: ["R", "5"] } };
    expect(L.why(fifth, L.bassOf(fifth), 1).which).toMatch(/second note over C, so it is 5's turn: the 5 of C is G/);
    const walk = { ...fifth, pitch: { kind: "walk" } }, notes = L.bassOf(walk);
    expect(L.why(walk, notes, 2).which).toMatch(/lands on the root of F/);
    expect(L.why(walk, notes, 1).which).toMatch(/last note before F, so it leads there/);
  });
});

describe("the page", () => {
  const $ = (id) => document.getElementById(id);
  const fire = (e, type) => e.dispatchEvent(new Event(type, { bubbles: true }));
  beforeAll(async () => {
    const html = readFileSync(`${import.meta.dirname}/index.html`, "utf8");
    document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.lastIndexOf("<script type=\"module\""));
    localStorage.clear();
    await import("./app.js");
  });
  const bass = () => document.querySelectorAll("#roll .bass").length;
  it("opens playing the first role, and typing changes the notes", () => {
    const n = bass();
    expect(n).toBe(L.bassOf(L.FIRST_ROLE).length);
    $("text").value = $("text").value.replace("E(3,8)", "E(5,8)"); fire($("text"), "input");
    expect(bass()).toBeGreaterThan(n);
    expect(document.querySelectorAll("#roll .before").length).toBe(n);
    $("undo").click();
    expect(bass()).toBe(n);
  });
  it("a mistake is said, keeps the last notes, and can't be saved or sent", () => {
    const n = bass(), good = $("text").value;
    $("text").value = good.replace("0.5", "50"); fire($("text"), "input");
    expect($("problems").textContent).toMatch(/duration\.fraction needs a number from .*Go to line 6/);
    expect(bass()).toBe(n);
    expect($("save").disabled).toBe(true);
    expect($("use").hasAttribute("href")).toBe(false);
    $("text").value = good; fire($("text"), "input");
    expect($("problems").textContent).toBe("");
    expect($("use").getAttribute("href")).toMatch(/^\.\.\/arranger\/#role=/);
  });
  it("a menu writes the text, and a note says why", () => {
    const kind = document.querySelector('[data-kind="pitch"]');
    kind.value = "walk"; fire(kind, "change");
    expect($("text").value).toContain('"kind": "walk"');
    $("rollbox").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect($("why").textContent).toMatch(/bar 1, beat 1.*lands on the root of C/);
  });
  it("takes the role to code, and says why a listening role shows its notes", () => {
    $("code-target").value = "sonic-pi"; fire($("code-target"), "change");
    const kind = document.querySelector('[data-kind="pitch"]');
    kind.value = "degrees"; fire(kind, "change");
    expect($("code").value).toMatch(/live_loop :role do/);
    expect(document.querySelector('#code-form [value="rule"]').disabled).toBe(false);
    kind.value = "walk"; fire(kind, "change");
    expect(document.querySelector('#code-form [value="rule"]').disabled).toBe(true);
    expect($("code-why").textContent).toMatch(/next chord/);
    expect($("code").value).toMatch(/notes = \[/);
    $("code-target").value = "pd"; fire($("code-target"), "change");
    expect($("code").value).toMatch(/^#N canvas/);
  });
  it("goes through the steps", () => {
    for (let i = 1; i < L.STEPS.length; i++) {
      document.querySelector("#step .es-primary").click();
      expect($("step-title").textContent).toBe(L.STEPS[i].title);
    }
    expect($("yours").classList.contains("lit")).toBe(true);
  });
  it("ranges are the suite's sliders, short choices strips, and each still writes the text", () => {
    const kind = document.querySelector('[data-kind="rhythm"]');
    kind.value = "pattern"; fire(kind, "change");
    const range = document.querySelector('[data-field="rhythm.phase"]'), beats = document.querySelector('[data-field="rhythm.cycleBeats"]');
    const slider = range.closest(".es-slider, .es-form-field, .words-field").querySelector("[role=slider]");
    slider.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    expect($("text").value).toContain('"phase": 1');
    beats.closest(".words-field").querySelectorAll("input[type=radio]")[1].click();
    expect($("text").value).toContain('"cycleBeats": 2');
  });
  it("sits in the suite's frame: the role's name in the head, the foot the one live line, no button styles of its own", () => {
    expect(document.querySelector(".mtf").dataset.app).toBe("write-a-role");
    expect(document.querySelector(".mtf-cur-label").textContent).toBe(JSON.parse($("text").value).name);
    expect(document.querySelectorAll(".mtf-body :is([aria-live], [role=status])")).toHaveLength(0);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/^The bass/);
    const css = readFileSync(`${import.meta.dirname}/index.html`, "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b(?=[;\s,)])/i);
    expect(css).not.toMatch(/(^|[\s,}])(button|input|select|textarea)\s*[{,:[]/m);
  });
});

describe("the sound", () => {
  it("a pause holds the tune's place, and rewind starts it over", async () => {
    vi.useFakeTimers();
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} });
    const node = () => ({ connect: (n) => n, disconnect() {}, start() {}, stop() {}, frequency: param(), gain: param() });
    const ac = { currentTime: 0, resume: async () => {}, createGain: node, createOscillator: node, createBiquadFilter: node, destination: {} };
    vi.stubGlobal("AudioContext", function () { return ac; });
    const p = makePlayer({ beat: 480, end: 1920, bpm: 60, notes: () => [] });
    expect(p.tick()).toBe(null);
    await p.start();
    ac.currentTime = 2.08; p.pause();
    expect(p.tick()).toBeCloseTo(960);
    ac.currentTime = 9; await p.start();
    ac.currentTime = 10.08;
    expect(p.tick()).toBeCloseTo(1440);
    p.rewind();
    expect(p.tick()).toBeLessThan(1);
    p.pause(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
});
