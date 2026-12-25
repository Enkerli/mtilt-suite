import { describe, expect, it } from "vitest";
import { ROLE_LIBRARY, arrange, applyRoles, framesFromLeadsheet, SATB } from "@enkerli/arrange";
import { looksLikeRole, readRoleText, roleFileText, roleInHash, roleName, sanitizeOwnRoles, withOwnRole, MAX_OWN_ROLES } from "./roles.js";
import { DEFAULT_SETTINGS, sanitizeSettings, settingsChange } from "./settings.js";
import { layerDiff, layerOf, withLayer } from "./layers.js";

const mine = {
  schemaVersion: 1, id: "my-bass", name: "My bass",
  rhythm: { kind: "beats", every: 2 }, duration: { kind: "beats", beats: 1 }, pitch: { kind: "degrees", cycle: ["R", "5"] },
};
const withMine = () => sanitizeSettings({ ...structuredClone(DEFAULT_SETTINGS), section: "satb", ownRoles: [mine], roles: { satb: { bass: "my-bass" } } });

describe("role files", () => {
  it("every shipped role survives being saved and opened", () => {
    for (const r of ROLE_LIBRARY) expect(readRoleText(roleFileText(r))).toEqual({ ok: true, role: r });
  });
  it("says where a mistake is, or that the file isn't JSON", () => {
    const bad = readRoleText(JSON.stringify({ ...mine, rhythm: { kind: "beats", every: "two" } }));
    expect(bad.ok).toBe(false);
    expect(bad.message).toMatch(/rhythm\.every: /);
    expect(readRoleText("{").message).toMatch(/^This isn't a role file/);
  });
  it("tells a role from the library's other .json files", () => {
    expect(looksLikeRole(JSON.stringify(mine))).toBe(true);
    for (const t of ["{", "null", "[]", '{"kind":"line"}']) expect(looksLikeRole(t)).toBe(false);
  });
  it("reads a role from the address, once decoded", () => {
    expect(JSON.parse(roleInHash(`#role=${encodeURIComponent(JSON.stringify(mine))}`))).toEqual(mine);
    expect(roleInHash("")).toBeNull();
    expect(roleInHash("#role=%E0")).toBe("");
  });
});

describe("own roles", () => {
  it("the same id replaces; a shipped id gets its own; the list has a limit", () => {
    const two = withOwnRole([mine], { ...mine, name: "Again" });
    expect(two.replaced).toBe(true);
    expect(two.list.map((r) => r.name)).toEqual(["Again"]);
    const own = withOwnRole([], ROLE_LIBRARY.find((r) => r.id === "walking"));
    expect(own.list[0].id).toBe("walking-mine");
    expect(sanitizeOwnRoles(own.list)).toEqual(own.list);
    const many = Array.from({ length: MAX_OWN_ROLES }, (_, i) => ({ ...mine, id: `r${i}` }));
    expect(withOwnRole(many, mine).full).toBe(true);
    expect(withOwnRole(many, { ...mine, id: "r3" }).full).toBeUndefined();
  });
  it("only valid roles stay, and never one that hides a shipped role", () => {
    expect(sanitizeOwnRoles([mine, { ...mine, id: "walking" }, { id: "x" }, null])).toEqual([mine]);
    expect(sanitizeOwnRoles("no")).toEqual([]);
  });
  it("stay in the settings with the parts that play them; taken away, the parts are voiced again", () => {
    const s = withMine();
    expect(s.roles.satb.bass).toBe("my-bass");
    expect(sanitizeSettings(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(sanitizeSettings({ ...s, ownRoles: [] }).roles.satb?.bass).toBeUndefined();
    expect(settingsChange(DEFAULT_SETTINGS, sanitizeSettings({ ...DEFAULT_SETTINGS, ownRoles: [mine] }))).toMatch(/My bass/);
  });
  it("a profile carries the ones it uses, and brings them to a session without them", () => {
    const s = withMine();
    s.ownRoles.push({ ...mine, id: "unused" });
    const diff = layerDiff("section", layerOf(s, "section"));
    expect(diff.ownRoles.map((r) => r.id)).toEqual(["my-bass"]);
    const other = withLayer({ ...structuredClone(DEFAULT_SETTINGS), ownRoles: [{ ...mine, id: "theirs" }] }, "section", diff);
    expect(other.roles.satb.bass).toBe("my-bass");
    expect(other.ownRoles.map((r) => r.id)).toEqual(["theirs", "my-bass"]);
  });
  it("have names, and are played", () => {
    expect(roleName("my-bass", [mine])).toBe("My bass");
    expect(roleName("walking")).toBe(ROLE_LIBRARY.find((r) => r.id === "walking").name);
    const frames = framesFromLeadsheet("C F | C G");
    const melody = [76, 77, 76, 74].map((pitch, i) => ({ startTick: i * 960, durationTicks: 960, pitch }));
    const made = arrange(melody, frames, { section: SATB });
    const out = applyRoles(made, { bass: "my-bass" }, { frames, extra: [mine] });
    const notes = out.parts.find((p) => p.part.id === "bass").notes;
    expect(notes.map((n) => [n.startTick, n.durationTicks])).toEqual([0, 960, 1920, 2880].map((t) => [t, 480]));
  });
});
