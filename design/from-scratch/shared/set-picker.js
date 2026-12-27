// SPDX-License-Identifier: CC0-1.0
/**
 * The set a piece plays or listens in, as one button that names it ("D major pentatonic") with its members
 * beside it, opening a dialog with the suite's pitch-class ring (packages/ui/components/pcs-ring.js), a tonic and
 * the named sets. Any ring segment toggles a member, so a musicker's own set is one tap away from a named one.
 */
import { createPcsRing } from "../../../packages/ui/components/pcs-ring.js";
import { NAMED_SETS, PC_NAMES, makeSet, setWords, setMembers } from "./set.js";

let n = 0;

export function createSetPicker(host, { set, onChange = () => {}, label = "Set", title = "The set you play in", hint = "The surface marks these notes; you can still play between them." } = {}) {
  const id = `sp${++n}`;
  let cur = set;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "set-chip";
  btn.setAttribute("aria-haspopup", "dialog");
  const dlg = document.createElement("dialog");
  dlg.className = "fs-dialog fs";
  dlg.setAttribute("aria-labelledby", `${id}-h`);
  dlg.innerHTML = `
    <h2 id="${id}-h" style="margin:0 0 4px;font-size:1.1rem">${title}</h2>
    <p class="note" style="margin-bottom:10px">Touch the ring to add or take out a pitch class. ${hint}</p>
    <div class="row" style="align-items:flex-start;gap:14px">
      <div class="ring"></div>
      <div style="display:grid;gap:10px;flex:1 1 12rem">
        <label class="labelled">Named set <select class="named">${NAMED_SETS.map((s) => `<option value="${s.id}">${s.name}</option>`).join("")}<option value="own">Your own</option></select></label>
        <label class="labelled">Tonic <select class="tonic">${PC_NAMES.map((p, i) => `<option value="${i}">${p}</option>`).join("")}</select></label>
        <p class="note words"></p>
      </div>
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn primary big done">Done</button></div>`;
  host.replaceChildren(btn, dlg);
  const ring = createPcsRing(dlg.querySelector(".ring"), {
    pcs: cur.pcs, root: cur.tonic, size: 200,
    onToggle: (pc, active) => {
      const abs = new Set(cur.pcs);
      if (active) abs.add(pc); else abs.delete(pc);
      if (!abs.size) abs.add(cur.tonic);
      const rel = [...abs].map((p) => (p - cur.tonic + 12) % 12);
      set_(makeSet(cur.tonic, rel));
    },
  });
  const named = dlg.querySelector(".named"), tonic = dlg.querySelector(".tonic");
  named.onchange = () => { if (named.value !== "own") set_(makeSet(cur.tonic, NAMED_SETS.find((s) => s.id === named.value).pcs, named.value)); };
  tonic.onchange = () => set_(makeSet(Number(tonic.value), cur.rel, cur.id));
  dlg.querySelector(".done").onclick = () => dlg.close();
  btn.onclick = () => { dlg.showModal?.() ?? dlg.setAttribute("open", ""); };

  function paint() {
    btn.innerHTML = `<span class="eyebrow">${label}</span> <b>${setWords(cur)}</b> <code class="pcs-num">PCS ${cur.mask} ↗</code>`;
    btn.setAttribute("aria-label", `${label}: ${setWords(cur)}, ${setMembers(cur)}, set number ${cur.mask}. Change`);
    named.value = cur.id ?? "own";
    tonic.value = String(cur.tonic);
    dlg.querySelector(".words").textContent = `${setWords(cur)}${cur.term ? ` (${cur.term})` : ""}: ${setMembers(cur)} · set number ${cur.mask}`;
    ring.update({ pcs: cur.pcs, root: cur.tonic });
  }
  function set_(s) { cur = s; paint(); onChange(s); }
  paint();
  return { get set() { return cur; }, update(s) { cur = s; paint(); }, open() { btn.click(); } };
}
