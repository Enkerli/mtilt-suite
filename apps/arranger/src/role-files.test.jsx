// @vitest-environment happy-dom
// Roles as files, on the real page: handed over in the address, opened from a file, given to a part, taken away.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, expect, it } from "vitest";
import App from "./App.jsx";
import { mountFrame } from "./frame.js";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const wait = (ms = 60) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const click = async (el) => { await act(async () => { el.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); };
const button = (text) => [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === text);
const status = () => document.querySelector(".mtf-foot [role=status]")?.textContent ?? "";
const kept = () => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => localStorage.getItem(k)?.includes('"ownRoles"'))));
const role = (over = {}) => JSON.stringify({
  schemaVersion: 1, id: "my-bass", name: "My bass",
  rhythm: { kind: "beats", every: 2 }, duration: { kind: "untilNext" }, pitch: { kind: "degrees", cycle: ["R", "5"] }, ...over,
});

beforeEach(() => { localStorage.clear(); window.location.hash = ""; });
async function mount() {
  window.innerWidth = 1440; window.innerHeight = 900;
  document.body.innerHTML = '<div id="root"></div>';
  mountFrame();
  const root = createRoot(document.getElementById("root"));
  await act(async () => { root.render(<App />); });
  await wait();
  return root;
}
async function openSection() {
  const head = [...document.querySelectorAll(".ar-layer button")].find((b) => /^Section/.test(b.textContent.trim()));
  await click(head);
  await wait();
}
const input = () => [...document.querySelectorAll(".ar-role-files input[type=file]")][0];
async function openFile(text, name = "my.role.json") {
  Object.defineProperty(input(), "files", { configurable: true, value: [new File([text], name)] });
  await act(async () => { input().dispatchEvent(new Event("change", { bubbles: true })); });
  await wait();
}

it("takes a role from the lesson's address once, and offers it to the parts", async () => {
  window.location.hash = `#role=${encodeURIComponent(role())}`;
  const root = await mount();
  expect(status()).toMatch(/^Opened: the role My bass\./);
  expect(window.location.hash).toBe("");
  expect(kept().ownRoles.map((r) => r.id)).toEqual(["my-bass"]);
  await openSection();
  expect(document.querySelectorAll('optgroup[label="Your roles"] option[value="my-bass"]').length).toBeGreaterThan(0);
  await act(async () => root.unmount());
});

it("opens a file, says what's wrong with a bad one, replaces an edited one, and takes one away", async () => {
  const root = await mount();
  await openSection();
  await openFile(role({ rhythm: { kind: "beats", every: "two" } }));
  expect(status()).toMatch(/my\.role\.json: This role needs a change\. rhythm\.every: /);
  await openFile(role());
  await openFile(role({ name: "My new bass" }));
  expect(status()).toMatch(/^Changed: the role My new bass/);
  const menu = document.querySelector(".ar-role-files select");
  await act(async () => { menu.value = "my-bass"; menu.dispatchEvent(new Event("change", { bubbles: true })); });
  await click(button("Take it away"));
  await wait();
  expect(kept().ownRoles).toEqual([]);
  await act(async () => root.unmount());
});

it("hands any role to the lesson's code section, in the address", async () => {
  const root = await mount();
  await openSection();
  const link = [...document.querySelectorAll(".ar-role-files a")].find((a) => a.textContent.trim() === "Take it to code");
  expect(link).toBeTruthy();
  const href = link.getAttribute("href");
  expect(href).toMatch(/^\.\.\/write-a-role\/#role=/);
  expect(JSON.parse(decodeURIComponent(href.split("#role=")[1])).id).toBe("walking");
  await act(async () => root.unmount());
});
