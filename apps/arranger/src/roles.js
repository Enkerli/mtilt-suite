/**
 * A musicker's own roles (docs/ROLES.md): what a part does, as a JSON file anyone can read and change.
 * They live in the settings, so a session carries the roles it uses, and a profile carries its own.
 * A file is checked by the engine's readRole: a mistake is said with its place, never guessed around.
 */
import { ROLES, ROLE_LIBRARY, readRole } from "@enkerli/arrange";

export const MAX_OWN_ROLES = 24;
const SHIPPED = new Set(ROLES);

/** Own roles from anything (a session, a profile): the valid ones, each id once, never one that hides a shipped role. */
export function sanitizeOwnRoles(list) {
  const out = new Map();
  for (const x of Array.isArray(list) ? list : []) {
    const r = readRole(x);
    if (r.ok && !SHIPPED.has(r.role.id) && (out.has(r.role.id) || out.size < MAX_OWN_ROLES)) out.set(r.role.id, r.role);
  }
  return [...out.values()];
}

/** A role file read: { ok, role } or { ok: false, message } with every mistake and where it is. */
export function readRoleText(text) {
  let x;
  try { x = JSON.parse(text); } catch (e) { return { ok: false, message: `This isn't a role file: ${e.message}` }; }
  const r = readRole(x);
  if (r.ok) return r;
  return { ok: false, message: `This role needs a change. ${r.errors.map((e) => `${e.path.replace(/^\$\.?/, "") || "The file"}: ${e.message}`).join("; ")}.` };
}

/**
 * `list` with `role` in it: the same id replaces the one before (a file edited and opened again). A file
 * with a shipped role's id gets an id of its own, so the shipped one stays what it is.
 */
export function withOwnRole(list, role) {
  const mine = SHIPPED.has(role.id) ? { ...role, id: `${role.id}-mine` } : role;
  const replaced = list.some((r) => r.id === mine.id);
  if (!replaced && list.length >= MAX_OWN_ROLES) return { list, role: mine, full: true };
  return { list: replaced ? list.map((r) => (r.id === mine.id ? mine : r)) : [...list, mine], role: mine, replaced };
}

/** Every role on offer, shipped then own. */
export const allRoles = (own = []) => [...ROLE_LIBRARY, ...own];
export const roleById = (id, own = []) => allRoles(own).find((r) => r.id === id);
export const roleName = (id, own = []) => roleById(id, own)?.name ?? id;

export const roleFileText = (role) => `${JSON.stringify(role, null, 2)}\n`;
export const roleFileName = (role) => `${role.id}.role.json`;

/** Whether a .json file means to be a role (right or wrong), so a mistake in one is said as a role's. */
export function looksLikeRole(text) {
  try { const x = JSON.parse(text); return !!x && typeof x === "object" && "rhythm" in x && "pitch" in x; } catch { return false; }
}

/** A role handed over in the page's address (#role=…, from the "Write a role" lesson): its text, or null. */
export function roleInHash(hash) {
  if (!hash?.startsWith("#role=")) return null;
  try { return decodeURIComponent(hash.slice(6)); } catch { return ""; }
}
