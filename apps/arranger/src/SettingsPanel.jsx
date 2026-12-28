/**
 * The layers of an arrangement, as panels (docs/CONSORT_DESIGN_ANSWERS.md §1): Harmony, Section, Texture
 * and Feel, each built on <Layer>: an eyebrow title, a one-line summary when closed, a dot when it no
 * longer matches the profile (with ↺ to set it back alone), a surface of a few controls in words, a depth
 * ("More") for the expert ones, and an effect line saying what it did in this tune, or why nothing (§7.2).
 *
 * Every control here changes the versions on screen at once, with the same seeds (§2), except the melody
 * writing settings, which say "for the next melodies". The profile menu sits in the page's header.
 */
import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  SECTIONS, sectionStyle, leadIndex, ROLE_LIBRARY, ROLE_MODES, FEELS, SPICES, CHORD_COLOURS, AMOUNT_STOPS, tensionZone, TENSION_WORDS,
} from "@enkerli/arrange";
import { noteName, PART_COLORS } from "./Grid.jsx";
import { TECHNIQUE_CHOICES, FORM_CHOICES, RHYTHM_CHOICES, SWING_PRESETS, DEFAULT_SETTINGS, LANGUAGES, SPELLINGS } from "./settings.js";
import { AMOUNT_WORDS } from "./layers.js";
import { LAYER_ORDER, LAYER_TITLES, listWords } from "./profile-words.js";
import { TUNINGS } from "./audio.js";
import { roleById, roleName } from "./roles.js";
import { Slider, Strip, NamedStrip, Toggle, PitchRange, TOUCHED } from "./suite.jsx";

const pct = (x) => `${Math.round(x * 100)}%`;
const amountOff = (x) => (x === 0 ? "off" : pct(x));

// ── What the Section layer can be: a section to voice the melody, or lines written against it ──
// `file`: what a saved file calls it.
export const TEXTURES = {
  "sax-soli": { label: "Five saxes", file: "Five saxes", names: SECTIONS["sax-soli"].map((p) => p.name),
    note: "The melody on top, in the first alto." },
  barbershop: { label: "Barbershop quartet", file: "Barbershop quartet", names: SECTIONS.barbershop.map((p) => p.name),
    note: "The melody in the lead, under the tenor; the baritone fills in above or below it, the bass on roots and fifths." },
  satb: { label: "Choir (SATB)", file: "Choir SATB", names: SECTIONS.satb.map((p) => p.name),
    note: "The melody in the soprano; chorale voice leading: complete chords, leading tones up, sevenths down, no parallel fifths or octaves." },
  "counter-below": { label: "A countermelody below", file: "Countermelody below", lines: [{ position: "below" }], names: ["Melody", "Counterline"],
    note: "A second line under the melody with its own rhythm: it tends to move while the melody holds." },
  "counter-above": { label: "A descant above", file: "Descant", lines: [{ position: "above" }], names: ["Melody", "Counterline"],
    note: "A second line over the melody, with its own rhythm." },
  "counter-two": { label: "Two countermelodies", file: "Two countermelodies", lines: [{ position: "above" }, { position: "below" }],
    names: ["Melody", "Counterline 1", "Counterline 2"], note: "A descant and a lower line, each written against the melody and the other." },
  "counter-custom": { label: "Lines you set up", file: "Counterlines", custom: true,
    note: "One to three lines, each above or below the melody, as set under More." },
};

// ── Building blocks ──

/**
 * One layer: the title row is a button that opens and closes it (28 px header grammar); the dot and ↺
 * show when it differs from the profile in use. Closed, only the title row and the summary show.
 */
export function Layer({ id, title, summary, changed, onRevert, open, onToggle, children, depth, depthLabel = "More", effect }) {
  const body = useId();
  // The effect line shows under the control just changed for 6 s, then goes back to the layer's foot, and the
  // title row's summary flashes (UX test P2.3): the feedback near its cause, wherever the column has scrolled.
  const [near, setNear] = useState(null);
  const [flash, setFlash] = useState(0);
  const timer = useRef(null);
  const touched = (e) => {
    const c = e.target.closest?.(".ar-amount, .ar-slider, .ar-named, .ar-strip, .ar-toggle, .ar-field, .ar-mixes");
    if (!c || !effect || c.closest(".ar-effect, .ar-effect-near")) return;
    setFlash((f) => f + 1);
    setNear((n) => {
      if (n?.anchor === c) return n;
      n?.box.remove();
      const box = document.createElement("div");
      box.className = "ar-effect-near";
      c.after(box);
      return { anchor: c, box };
    });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNear((n) => { n?.box.remove(); return null; }), 6000);
  };
  useEffect(() => () => { clearTimeout(timer.current); }, []);
  // The shared controls say they moved with an event of their own (suite.jsx).
  const bodyEl = useRef(null), onTouched = useRef(touched);
  onTouched.current = touched;
  useEffect(() => {
    const el = bodyEl.current;
    if (!open || !el) return undefined;
    const on = (e) => onTouched.current(e);
    el.addEventListener(TOUCHED, on);
    return () => el.removeEventListener(TOUCHED, on);
  }, [open]);
  useEffect(() => { if (!open) setNear((n) => { n?.box.remove(); return null; }); }, [open]);
  return (
    <section className={`ar-layer${open ? " ar-layer-open" : ""}`} aria-labelledby={`${body}-t`} data-layer={id}>
      <div className="ar-layer-head">
        <button type="button" id={`${body}-t`} className="ar-layer-title" aria-expanded={open} aria-controls={body} onClick={onToggle}>
          <span className="es-eyebrow">{title}</span>
          <span className={`ar-layer-summary${flash ? " ar-flash" : ""}`} key={flash}>{summary}</span>
        </button>
        {changed && (
          <>
            <span className="ar-changed" title="Differs from the profile in use"><span aria-hidden="true">●</span> changed</span>
            <button type="button" className="es-btn es-small ar-revert" onClick={onRevert}
              aria-label={`Set ${title} back to the profile`} title={`Set ${title} back to the profile`}>↺</button>
          </>
        )}
      </div>
      {open && (
        <div id={body} ref={bodyEl} className="ar-layer-body" onChangeCapture={touched} onClickCapture={(e) => { if (e.target.closest?.("button")) touched(e); }}>
          {children}
          {depth && (
            <details className="ar-depth">
              <summary>{depthLabel}</summary>
              <div className="ar-depth-body">{depth}</div>
            </details>
          )}
          {effect && near && createPortal(<p className="ar-effect" aria-live="polite">{effect}</p>, near.box)}
          {effect && !near && <p className="ar-effect" aria-live="polite">{effect}</p>}
        </div>
      )}
    </section>
  );
}

/** An amount in four stops (off · a touch · often · everywhere), all in view. */
export function AmountSelect({ label, value = 0, onChange, title, note }) {
  const at = AMOUNT_STOPS.reduce((b, x) => (Math.abs(x.value - value) < Math.abs(b.value - value) ? x : b), AMOUNT_STOPS[0]);
  return (
    <div className="ar-amount" title={title}>
      <span className="ar-amount-name" aria-hidden="true">{label}</span>
      <Strip label={label} showLabel={false} value={at.value} onChange={onChange} options={AMOUNT_STOPS.map((x) => [x.value, x.label])} />
      {note && <span className="ar-amount-note">{note}</span>}
    </div>
  );
}

// ── Harmony: which chords, and how they move (§3.1, §3.2) ──

/** Named mixes: shortcuts that set the colours' amounts, which stay editable (**Alex** to name and tune them). */
export const MIXES = {
  session: { name: "Session", colours: { double: 1, alternate: 1 / 3 }, about: "The double tonic wherever the melody moves to the chord a step below, and a few alternations" },
  moving: { name: "Moving", colours: { alternate: 2 / 3, approach: 1 / 3 }, about: "Held chords alternate, and dominants lead into the changes" },
  cinematic: { name: "Cinematic", colours: { mediant: 2 / 3, augmented: 1 / 3, octatonic: 2 / 3 }, about: "Chromatic mediants, augmented passing chords, octatonic dominants" },
  turnaround: { name: "Jazz turnaround", colours: { approach: 2 / 3, substitute: 1 / 3 }, about: "Approach dominants, and a few tritone substitutes" },
};
const sameColours = (a, b) => {
  const k = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...k].every((x) => Math.abs((a[x] ?? 0) - (b[x] ?? 0)) < 0.01);
};
const COLOUR = Object.fromEntries(CHORD_COLOURS.map((c) => [c.id, c]));
/** A short name for a colour, for summaries and the heard line's marks. */
export const COLOUR_SHORT = {
  double: "double tonic", alternate: "alternation", approach: "approach", octatonic: "octatonic", augmented: "augmented",
  mediant: "mediants", substitute: "substitutes", constant: "constant structure", modal: "modal",
};
export const COLOUR_MARK = { double: "dbl", alternate: "alt", approach: "app", octatonic: "oct", augmented: "aug", mediant: "med", substitute: "sub", constant: "con", modal: "mod" };

export function HarmonyLayer({ settings, edit, edits, notes, reach, offer, layer }) {
  const amounts = settings.chordColours;
  const on = Object.keys(amounts);
  const set = (id, a) => edit((s) => { if (a > 0) s.chordColours[id] = a; else delete s.chordColours[id]; });
  // The colours that find something in this tune, or are on, first; the others under More colours (§3.2).
  const shown = CHORD_COLOURS.filter((c) => (reach?.[c.id] ?? 0) > 0 || amounts[c.id]);
  const rest = CHORD_COLOURS.filter((c) => !shown.includes(c));
  const changedBy = (id) => edits.filter((e) => e.colour === id).length;
  const why = (n) => (n.leftOut
    ? `${COLOUR[n.colour].name}: the melody's long notes wouldn't fit ${n.leftOut === 1 ? "its change" : `its ${n.leftOut} changes`}.`
    : n.skipped ? `${COLOUR[n.colour].name}: at ${AMOUNT_WORDS(amounts[n.colour])}, none of its ${n.skipped} chance${n.skipped === 1 ? "" : "s"} came up; more of it changes chords.`
    : `${COLOUR[n.colour].name}: nothing to change; it looks for ${COLOUR[n.colour].needs}.`);
  const grouped = [];
  for (const e of edits) {
    const g = grouped.find((x) => x.from === e.from && x.to === e.to && x.colour === e.colour);
    if (g) g.n++; else grouped.push({ ...e, n: 1 });
  }
  const summary = `${settings.language} · ${on.length ? on.map((id) => `${COLOUR_SHORT[id]} ${AMOUNT_WORDS(amounts[id])}`).join(" · ") : "no colours"}`;
  const row = (c) => {
    const n = changedBy(c.id);
    return (
      <AmountSelect key={c.id} label={c.name} value={amounts[c.id] ?? 0} title={c.description} onChange={(a) => set(c.id, a)}
        note={amounts[c.id] ? (n ? `${n} chord${n === 1 ? "" : "s"} changed` : "") : reach?.[c.id] ? `could change ${reach[c.id]}` : `needs ${c.needs}`} />
    );
  };
  return (
    <Layer {...layer} title="Harmony" summary={summary}
      effect={(
        <>
          {grouped.length > 0 && <>Changed: {grouped.map((e, i) => <span key={i}>{i ? "; " : ""}<span className="ar-mono">{e.from} → {e.to}</span>{e.n > 1 ? ` ×${e.n}` : ""} ({COLOUR_SHORT[e.colour]})</span>)}.</>}
          {notes.map((n) => <span key={n.colour}> {why(n)}</span>)}
          {!on.length && "Colours change the chords on top of the bars as typed; turn one off and the chords come back."}
          {offer && <> <button type="button" className="es-btn es-small" onClick={offer.onClick}>{offer.label}</button></>}
        </>
      )}
      depth={rest.length ? <div className="ar-amounts">{rest.map(row)}</div> : null} depthLabel={`More colours (${rest.length})`}>
      <NamedStrip label="Language" title="The chords the page makes in this language: suggested for a melody, or made up. The bars as typed stay as typed."
        choices={LANGUAGES} value={settings.language} onChange={(v) => edit((s) => { s.language = v; })} />
      <div className="ar-row ar-mixes" role="group" aria-label="Mixes of colours">
        {Object.entries(MIXES).map(([k, m]) => (
          <button key={k} type="button" className="es-btn es-small" title={m.about} aria-pressed={sameColours(amounts, m.colours)}
            onClick={() => edit((s) => { s.chordColours = { ...m.colours }; })}>{m.name}</button>
        ))}
        <button type="button" className="es-btn es-small" aria-pressed={!on.length} onClick={() => edit((s) => { s.chordColours = {}; })}>No colours</button>
        {on.length > 0 && !Object.values(MIXES).some((m) => sameColours(amounts, m.colours)) && <span className="ar-note ar-mix-custom">custom</span>}
      </div>
      <div className="ar-amounts">{shown.length ? shown.map(row) : <p className="ar-note">No colour finds anything to change in these chords: see More colours for what each looks for.</p>}</div>
    </Layer>
  );
}

// ── Section: who sings or plays, and what each part does (§1.2) ──

const SCALE_MODES = ROLE_MODES.filter((m) => m !== "major" && m !== "minor");

/** Roles as files (roles.js): open one, save any (a shipped one is a good start), take one of yours away. */
function RoleFiles({ own, edit, openButton, onSave, lesson }) {
  const [id, setId] = useState("walking");
  const picked = roleById(id, own) ?? ROLE_LIBRARY[0];
  const mine = own.some((r) => r.id === picked.id);
  return (
    <fieldset className="ar-fieldset ar-role-files">
      <legend>Roles as files</legend>
      <p className="ar-note">
        A role is a small text file: when a part plays, for how long, and which notes. Save one, change it in any text
        editor, then open it here.{lesson && <> New to this? <a href={lesson}>Write a role</a>, a short lesson.</>}
      </p>
      <div className="ar-row">
        {openButton}
        <label className="ar-field"><span>Role</span>
          <select className="es-control" value={picked.id} onChange={(e) => setId(e.target.value)}>
            {ROLE_LIBRARY.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            {own.length > 0 && <optgroup label="Your roles">{own.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>}
          </select>
        </label>
        <button type="button" className="es-btn es-small" onClick={() => onSave(picked)}>Save as a file</button>
        {lesson && (
          <a className="es-btn es-small" href={`${lesson}#role=${encodeURIComponent(JSON.stringify(picked))}`}
            title="The same role in Sonic Pi, Pd, MNodes or Noemi, in the Write a role lesson">Take it to code</a>
        )}
        {mine && (
          <button type="button" className="es-btn es-small" title="Parts playing it go back to being voiced with the melody. Undo brings it back."
            onClick={() => edit((s) => { s.ownRoles = s.ownRoles.filter((r) => r.id !== picked.id); })}>Take it away</button>
        )}
      </div>
      {picked.about && <p className="ar-note">{picked.about}</p>}
    </fieldset>
  );
}

export function SectionLayer({ settings, edit, sectionId, lines, section, partNames, partStates, onPartState, tonic, mode, layer, synthv, roleFiles }) {
  const texture = TEXTURES[sectionId];
  const roles = settings.roles[sectionId] ?? {};
  const own = settings.ownRoles;
  const out = new Set(settings.leaveOut[sectionId] ?? []);
  const style = lines ? null : sectionStyle(SECTIONS[sectionId]);
  const parts = lines ? partNames.map((name) => ({ id: name, name })) : SECTIONS[sectionId];
  const li = lines ? 0 : leadIndex(parts);
  const setRole = (p, r) => edit((s) => {
    const m = { ...(s.roles[sectionId] ?? {}) };
    if (r === "voiced") delete m[p.id]; else m[p.id] = r;
    if (Object.keys(m).length) s.roles[sectionId] = m; else delete s.roles[sectionId];
    const feel = roleById(r, own)?.feel;
    if (feel) applyFeel(s, feel); // a role that names a feel brings it (the turlutte roles)
  });
  const soloing = Object.values(partStates).includes("solo");
  const heardWords = Object.entries(partStates).map(([n, st]) => `${n} ${st === "mute" ? "muted" : "soloed"}`);
  const roleWords = parts.filter((p, i) => i !== li && roles[p.id]).map((p) => `${p.name}: ${roleName(roles[p.id], own)}`);
  const summary = [texture.label, lines && (settings.busy === "triplets" ? "triplet eighths" : settings.busy ? "eighths" : "quarters"),
    ...roleWords, ...heardWords, out.size ? `${out.size} sitting out` : ""].filter(Boolean).join(" · ");
  const ranges = settings.ranges[sectionId] ?? {};
  return (
    <Layer {...layer} title="Section" summary={summary}
      effect={[...roleWords.map((w) => `${w}.`), heardWords.length ? `${heardWords.join(", ")}: heard and sent, never removed from the score.` : ""].filter(Boolean).join(" ") || texture.note}
      depth={(
        <>
          {!lines && (
            <label className="ar-field" title="The scale the moving roles (tamdilam thirds, walking) move in: the key's, or a mode on its tonic, for a modal tune">
              <span>Scale for moving roles</span>
              <select className="es-control" value={settings.roleScale} onChange={(e) => { const v = e.target.value; edit((s) => { s.roleScale = v; }); }}>
                <option value="key">the key's ({tonic} {mode})</option>
                {SCALE_MODES.map((m) => <option key={m} value={m}>{tonic} {m}</option>)}
              </select>
            </label>
          )}
          {!lines && roleFiles && <RoleFiles own={own} edit={edit} {...roleFiles} />}
          {!lines && (
            <fieldset className="ar-fieldset">
              <legend>Comfortable ranges (sounding)</legend>
              {SECTIONS[sectionId].map((p) => {
                const r = ranges[p.id] ?? p.comfortable;
                return (
                  <PitchRange key={p.id} label={p.name} names={["Lowest", "Highest"]} low={r[0]} high={r[1]} min={p.range[0] - 12} max={p.range[1] + 12} noteName={noteName}
                    onChange={(lo, hi) => edit((s) => { s.ranges[sectionId] = { ...(s.ranges[sectionId] ?? {}), [p.id]: [lo, hi] }; })} />
                );
              })}
            </fieldset>
          )}
          {!lines && (
            <Toggle label="Move the melody into the lead's range" pressed={settings.voicing.fitLead} onChange={(v) => edit((s) => { s.voicing.fitLead = v; })} />
          )}
          {lines && <LineSettings settings={settings} edit={edit} custom={sectionId === "counter-custom"} />}
          {!lines && (
            <button type="button" className="es-btn es-small" onClick={() => edit((s) => { delete s.ranges[sectionId]; delete s.leaveOut[sectionId]; delete s.roles[sectionId]; })}>
              Back to the section's defaults
            </button>
          )}
          {synthv}
        </>
      )}>
      <label className="ar-field"><span>Section</span>
        <select className="es-control" value={sectionId} onChange={(e) => { const v = e.target.value; edit((s) => { s.section = v; }); }}>
          <optgroup label="Voice it for a section">
            {["sax-soli", "barbershop", "satb"].map((id) => <option key={id} value={id}>{TEXTURES[id].label}</option>)}
          </optgroup>
          <optgroup label="Write lines against it">
            {["counter-below", "counter-above", "counter-two", "counter-custom"].map((id) => <option key={id} value={id}>{TEXTURES[id].label}</option>)}
          </optgroup>
        </select>
      </label>
      {lines && (
        <Strip label="Lines move in" value={settings.busy === "triplets" ? "triplets" : settings.busy ? "eighths" : "quarters"}
          options={[["quarters", "quarters"], ["eighths", "eighths"], ["triplets", "triplets"]]}
          onChange={(v) => edit((s) => { s.busy = v === "triplets" ? "triplets" : v === "eighths"; })} />
      )}
      <ul className="ar-part-rows" aria-label="Parts">
        {parts.map((p, i) => {
          const name = lines ? p.name : p.name;
          const st = partStates[name];
          const silent = soloing ? st !== "solo" : st === "mute";
          const sitting = !lines && out.has(p.id);
          const shownIndex = lines ? i : section.findIndex((q) => q.id === p.id);
          return (
            <li key={p.id} className={`ar-part-row${silent || sitting ? " ar-silent" : ""}`}>
              <span className="ar-swatch" aria-hidden="true" style={{ background: shownIndex >= 0 ? PART_COLORS[shownIndex % PART_COLORS.length] : "transparent" }} />
              <span className="ar-part-name">{name}</span>
              {i === li ? <span className="ar-note ar-part-role">melody</span> : lines ? <span className="ar-note ar-part-role">a line</span> : (
                <select className="es-control ar-part-role" aria-label={`${name}'s role`} value={roles[p.id] ?? "voiced"}
                  title={roleById(roles[p.id] ?? "voiced", own)?.about} onChange={(e) => setRole(p, e.target.value)}>
                  {ROLE_LIBRARY.map((r) => <option key={r.id} value={r.id} title={r.about}>{r.name}</option>)}
                  {own.length > 0 && (
                    <optgroup label="Your roles">
                      {own.map((r) => <option key={r.id} value={r.id} title={r.about}>{r.name}</option>)}
                    </optgroup>
                  )}
                </select>
              )}
              {style === "soli" && i !== li && (
                <Toggle className="ar-plays" label="Plays" title="Whether this sax plays: three at least" pressed={!out.has(p.id)}
                  disabled={!out.has(p.id) && parts.length - out.size <= 3}
                  onChange={(v) => edit((s) => {
                    const now = new Set(s.leaveOut[sectionId] ?? []);
                    if (v) now.delete(p.id); else now.add(p.id);
                    s.leaveOut[sectionId] = [...now];
                  })} />
              )}
              <span className="ar-ms">
                <button type="button" className="es-btn es-small" aria-pressed={st === "mute"} onClick={() => onPartState(name, "mute")}
                  aria-label={`Mute ${name}`} title={`Mute ${name}: heard and sent, no notes change`}>M</button>
                <button type="button" className="es-btn es-small" aria-pressed={st === "solo"} onClick={() => onPartState(name, "solo")}
                  aria-label={`Solo ${name}`} title={`Solo ${name}: only soloed parts are heard`}>S</button>
              </span>
            </li>
          );
        })}
      </ul>
    </Layer>
  );
}

function LineSettings({ settings, edit, custom }) {
  return (
    <>
      {custom ? (
        <div className="ar-row">
          {settings.counter.lines.map((l, i) => (
            <span key={i} className="ar-row">
              <Strip label={`Line ${i + 1}`} value={l.position} options={[["above", "above the melody"], ["below", "below it"]]}
                onChange={(v) => edit((s) => { s.counter.lines[i].position = v; })} />
              {settings.counter.lines.length > 1 && (
                <button type="button" className="es-btn es-small" onClick={() => edit((s) => { s.counter.lines.splice(i, 1); })} aria-label={`Remove line ${i + 1}`}>Remove</button>
              )}
            </span>
          ))}
          {settings.counter.lines.length < 3 && (
            <button type="button" className="es-btn" onClick={() => edit((s) => { s.counter.lines.push({ position: "below" }); })}>Add a line</button>
          )}
        </div>
      ) : <p className="ar-note">To choose how many lines and where each goes, choose “Lines you set up”.</p>}
      <Strip label="Search width" value={settings.counter.beam} title="How many ways on the page keeps while it writes: wider is slower and more thorough; 96 is the default"
        options={[32, 64, 96, 160, 256].map((b) => [b, String(b)])} onChange={(v) => edit((s) => { s.counter.beam = v; })} />
    </>
  );
}

// ── Texture: how the parts spell and move through the chords (§3.3, §3.4) ──

export function TextureLayer({ settings, edit, sectionId, lines, effect, layer }) {
  const sh = settings.shape, v = settings.voicing;
  const style = lines ? null : sectionStyle(SECTIONS[sectionId]);
  const soli = style === "soli";
  const zone = TENSION_WORDS[tensionZone(sh.tension)];
  const colourSpices = SPICES.filter((x) => x.id !== "pedal");
  const setSpice = (id, a) => edit((s) => { if (a > 0) s.spices[id] = a; else delete s.spices[id]; });
  const spicesOn = Object.entries(settings.spices).map(([id, a]) => `${SPICES.find((x) => x.id === id)?.name.toLowerCase()} ${AMOUNT_WORDS(a)}`);
  const summary = lines
    ? "lines follow their own rules"
    : [`${zone} (${sh.tension.toFixed(2)})`, sh.independence ? `against the melody ${pct(sh.independence)}` : "", sh.space && soli ? `rests ${pct(sh.space)}` : "",
      sh.holds ? `held ${pct(sh.holds)}` : "", v.smooth !== 1 ? `smooth ×${v.smooth}` : "", ...(soli ? spicesOn : []), soli && sh.planing ? `planing ${AMOUNT_WORDS(sh.planing)}` : ""]
      .filter(Boolean).join(" · ");
  if (lines) {
    return (
      <Layer {...layer} title="Texture" summary={summary}>
        <p className="ar-note">Lines against the melody follow counterpoint's own rules: their rhythm and how many there are are under Section.</p>
      </Layer>
    );
  }
  const techniques = TECHNIQUE_CHOICES[style];
  const kept = techniques.filter(([t]) => !v.exclude.includes(t)).length;
  return (
    <Layer {...layer} title="Texture" summary={summary} effect={effect}
      depth={(
        <>
          <NamedStrip label="Chord spelling" choices={SPELLINGS} value={v.spelling} onChange={(x) => edit((s) => { s.voicing.spelling = x; })}
            title="Follow tension: triads (and parts holding under the melody's passing notes) in the consonant zone, added 6ths, 9ths and approaches above it" />
          <fieldset className="ar-fieldset">
            <legend>Techniques it may use</legend>
            <div className="ar-row">
              {techniques.map(([t, label]) => {
                const on = !v.exclude.includes(t);
                return (
                  <Toggle key={t} label={label} pressed={on} disabled={on && kept <= 1}
                    onChange={(x) => edit((s) => { s.voicing.exclude = x ? s.voicing.exclude.filter((y) => y !== t) : [...s.voicing.exclude, t]; })} />
                );
              })}
            </div>
          </fieldset>
          <fieldset className="ar-fieldset">
            <legend>Spacing</legend>
            <div className="ar-row">
              <Slider label="Stay in comfortable ranges" value={v.comfort} min={0} max={3} step={0.25} show={(x) => `×${x}`} onChange={(x) => edit((s) => { s.voicing.comfort = x; })} />
              <Slider label="Avoid low crowding" value={v.spacing} min={0} max={3} step={0.25} show={(x) => `×${x}`} onChange={(x) => edit((s) => { s.voicing.spacing = x; })} />
              <Slider label="Keep low notes apart" value={v.minHz} min={10} max={80} step={5} show={(x) => `${x} Hz`} onChange={(x) => edit((s) => { s.voicing.minHz = x; })} />
            </div>
          </fieldset>
          <div className="ar-row">
            {soli && (
              <Toggle label="Augmented fourths too" title="Fourths may include augmented ones (diatonic)" pressed={v.quartalDiatonic}
                onChange={(x) => edit((s) => { s.voicing.quartalDiatonic = x; })} />
            )}
            <Strip label="Ring" title="Upper notes on the bass's harmonics" value={v.ring} onChange={(x) => edit((s) => { s.voicing.ring = x; })}
              options={[["auto", "barbershop only"], ["on", "always"], ["off", "never"]]} />
            <Toggle label="Anticipations" title="A note just before a chord change takes the new chord" pressed={v.anticipation}
              onChange={(x) => edit((s) => { s.voicing.anticipation = x; })} />
          </div>
          <p className="ar-note">The taste you've taught still counts; these weigh on top of it.</p>
        </>
      )}>
      <Slider label="Tension" value={sh.tension} min={0} max={1} step={0.05} show={(x) => `${TENSION_WORDS[tensionZone(x)]} (${x.toFixed(2)})`}
        ends={["plain", "tense"]} onChange={(x) => edit((s) => { s.shape.tension = x; })} />
      <Slider label="Move against the melody" value={sh.independence} min={0} max={1} step={0.05} show={amountOff}
        onChange={(x) => edit((s) => { s.shape.independence = x; })} />
      {soli && <Slider label="Rests" value={sh.space} min={0} max={1} step={0.05} show={amountOff} onChange={(x) => edit((s) => { s.shape.space = x; })} />}
      <Slider label="Held notes" value={sh.holds} min={0} max={1} step={0.05} show={amountOff} onChange={(x) => edit((s) => { s.shape.holds = x; })} />
      <Slider label="Smooth lines" value={v.smooth} min={0} max={3} step={0.25} show={(x) => `${x < 1 ? "freer leaps" : x > 1 ? "smoother" : "as taught"} (×${x})`} onChange={(x) => edit((s) => { s.voicing.smooth = x; })} />
      {soli ? (
        <>
          <fieldset className="ar-fieldset ar-amounts-set">
            <legend>Colour voicings</legend>
            <div className="ar-amounts">
              {colourSpices.map((sp) => <AmountSelect key={sp.id} label={sp.name} title={sp.description} value={settings.spices[sp.id] ?? 0} onChange={(a) => setSpice(sp.id, a)} />)}
            </div>
          </fieldset>
          <fieldset className="ar-fieldset ar-amounts-set">
            <legend>Motion</legend>
            <div className="ar-amounts">
              <AmountSelect label="Planing" title="Parts moved as a block, every one by the same interval" value={sh.planing}
                onChange={(a) => edit((s) => { s.shape.planing = a; })} />
              <AmountSelect label="Pedal" title={SPICES.find((x) => x.id === "pedal").description} value={settings.spices.pedal ?? 0} onChange={(a) => setSpice("pedal", a)} />
            </div>
          </fieldset>
        </>
      ) : <p className="ar-note">{style === "barbershop" ? "A quartet" : "A choir"} always sings in four, so no rests; barbershop and choir keep their own voicing rules, so no colour voicings.</p>}
    </Layer>
  );
}

// ── Feel: how it is played (docs/CONSORT_EXPRESSION.md) ──

/** Sets the performance to a feel (FEELS in perform.ts) and plays it. */
export function applyFeel(s, id) {
  const f = FEELS[id];
  if (!f) return;
  Object.assign(s.perform, { swing: f.swing, lilt: f.lilt, drift: f.drift, timing: f.timing, on: true });
}
const feelIs = (p, id) => { const f = FEELS[id]; return !!f && p.swing === f.swing && p.lilt === f.lilt && p.drift === f.drift; };

/** Played or as written: on the Feel layer and, small, in the header's transport. */
export function PlayedSwitch({ settings, edit, small = false }) {
  const p = settings.perform;
  return (
    <Strip label="Played or as written" showLabel={false} className={small ? "ar-played-head" : ""} value={p.on ? "played" : "written"}
      options={[["played", "Played"], ["written", "As written"]]} onChange={(x) => edit((s) => { s.perform.on = x === "played"; })} />
  );
}

export function FeelLayer({ settings, edit, midi, inPlugin, bpm, onBpm, singer, readings, layer }) {
  const p = settings.perform, v = p.vibrato;
  const set = (fn) => edit((s) => { fn(s.perform); });
  const ms = (x) => `${Math.round(x * 1000)} ms`;
  const summary = [p.on ? "Played" : "As written", p.on ? (p.swing === 1 ? "straight" : `swing ${+p.swing.toFixed(2)}`) : "",
    TUNINGS[settings.tuning].replace(/:.*$/, "").toLowerCase(), `${bpm} bpm`, settings.pad ? "chords under it" : ""].filter(Boolean).join(" · ");
  return (
    <Layer {...layer} title="Feel" summary={summary}
      effect={p.on ? "Heard in the previews and sent as MIDI as played; MIDI files and scores stay as written." : "As written: the notes as the score has them, in strict time."}
      depth={(
        <>
          <fieldset className="ar-fieldset"><legend>Time</legend><div className="ar-row">
            <Slider label="Swing (long:short)" value={p.swing} min={1} max={3} step={0.05} show={(x) => x.toFixed(2)} onChange={(x) => set((q) => { q.swing = x; })} />
            <Slider label="Lilt (swing moving beat to beat)" value={p.lilt} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.lilt = x; })} />
            <Slider label="Tempo drift" value={p.drift} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.drift = x; })} />
            <Slider label="Humanize: timing" value={p.timing} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.timing = x; })} />
          </div></fieldset>
          <fieldset className="ar-fieldset"><legend>Weight</legend><div className="ar-row">
            <Slider label="Strong-beat accents" value={p.accents} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.accents = x; })} />
            <Slider label="Jazz accents (top notes, syncopations)" value={p.jazzAccents} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.jazzAccents = x; })} />
            <Slider label="Blend (melody forward)" value={p.blend} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.blend = x; })} />
            <Slider label="Humanize: dynamics" value={p.dynamics} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.dynamics = x; })} />
          </div></fieldset>
          <fieldset className="ar-fieldset"><legend>Voice</legend><div className="ar-row">
            <Slider label="Vibrato depth" value={v.depth} min={0} max={60} step={1} show={(x) => `±${x} cents`} onChange={(x) => set((q) => { q.vibrato.depth = x; })} />
            <Slider label="Vibrato rate" value={v.rate} min={2} max={9} step={0.1} show={(x) => `${x.toFixed(1)} Hz`} onChange={(x) => set((q) => { q.vibrato.rate = x; })} />
            <Slider label="Vibrato starts after" value={v.delay} min={0} max={1.5} step={0.02} show={ms} onChange={(x) => set((q) => { q.vibrato.delay = x; })} />
            <Slider label="Vibrato grows over" value={v.grow} min={0.05} max={2} step={0.05} show={ms} onChange={(x) => set((q) => { q.vibrato.grow = x; })} />
            <Slider label="Vibrato rate drift" value={v.drift} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.vibrato.drift = x; })} />
            <Slider label="Scoops" value={p.scoop} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.scoop = x; })} />
            <Slider label="Tremolo" value={p.tremolo} min={0} max={1} step={0.05} show={pct} onChange={(x) => set((q) => { q.tremolo = x; })} />
          </div></fieldset>
          {midi && (
            <fieldset className="ar-fieldset"><legend>MIDI out</legend><div className="ar-row">
              <Strip label="Parts go out" value={p.output} options={[{ value: "section", label: "a channel per part", title: "Section" }, { value: "mpe", label: "a channel per note", title: "MPE, channels 2 to 15" }]}
                onChange={(x) => set((q) => { q.output = x; })} />
              <Slider label="Bend range" value={p.bendRange || (p.output === "mpe" ? 48 : 2)} min={1} max={96} step={1} show={(x) => `±${x} st`}
                onChange={(x) => set((q) => { q.bendRange = Math.round(x); })} />
            </div>
            <p className="ar-note">Sent {inPlugin ? "to the host" : "to the chosen output"}: pitch bend (vibrato, scoops), CC74 and channel pressure on each part's channel, or on each note's in MPE{settings.pad ? `; the chords on channel ${settings.chordChannel === 1 ? 1 : 16}` : ""}.</p>
            </fieldset>
          )}
          {readings}
          <button type="button" className="es-btn es-small" onClick={() => edit((s) => {
            s.perform = { ...structuredClone(DEFAULT_SETTINGS.perform), on: s.perform.on, output: s.perform.output, bendRange: s.perform.bendRange, take: s.perform.take };
          })}>Expression back to the defaults</button>
        </>
      )}>
      <div className="ar-row ar-played" role="group" aria-label="How it's played">
        <PlayedSwitch settings={settings} edit={edit} />
        <Strip label="Swing" value={p.swing} disabled={!p.on} options={SWING_PRESETS} onChange={(r) => edit((s) => { s.perform.swing = r; })} />
        {Object.keys(FEELS).map((id) => (
          <button key={id} type="button" className="es-btn es-small" aria-pressed={feelIs(p, id)} disabled={!p.on}
            title="The singers' lilt: swing at about 1.38:1, moving from beat to beat; the tempo breathing a little; looser timing"
            onClick={() => edit((s) => { applyFeel(s, id); })}>{id}</button>
        ))}
        <button type="button" className="es-btn es-small" disabled={!p.on} title="The same settings, other microtiming and dynamics"
          onClick={() => edit((s) => { s.perform.take += 1; })}>Another take</button>
      </div>
      <div className="ar-row">
        <label className="ar-field"><span>Tuning</span>
          <select className="es-control" value={settings.tuning} onChange={(e) => { const x = e.target.value; edit((s) => { s.tuning = x; }); }}>
            {Object.entries(TUNINGS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
        <Slider label="Tempo" value={bpm} min={40} max={260} step={1} show={(x) => `${x} bpm`} onChange={(x) => onBpm(Math.round(x))} />
        <Toggle label="Chords heard under it" pressed={settings.pad} onChange={(x) => edit((s) => { s.pad = x; })} />
        <Strip label="Chord channel" value={settings.chordChannel === 1 ? 1 : 16} disabled={!settings.pad} options={[[16, "16"], [1, "1"]]}
          title="The suite's chord channel, where the chords under it go out over MIDI, for GloriArp, Twirl or an arpeggiator: 16, or 1 (which the first part also uses, and MPE keeps for itself)"
          onChange={(x) => edit((s) => { s.chordChannel = x === 1 ? 1 : 16; })} />
      </div>
      {singer && (
        <div className="ar-row" role="group" aria-label="The singer's take">
          <Toggle label="Keep the singer's tuning" title="Each note's own cents, as SynthV heard them" pressed={p.singerTuning}
            onChange={(x) => set((q) => { q.singerTuning = x; })} />
          <Toggle label="Play it as sung" title="Played: the melody where it was sung on the beat found, every part with it" pressed={p.asSung}
            onChange={(x) => set((q) => { q.asSung = x; })} />
        </div>
      )}
    </Layer>
  );
}

// ── Tune: melody writing, a depth of the Tune strip (for the next melodies: the one exception to §2) ──

export function MelodySettings({ settings, edit, inPlugin }) {
  const m = settings.melody;
  return (
    <div className="ar-row">
      <NamedStrip label="Form" choices={FORM_CHOICES} value={m.form} onChange={(x) => edit((s) => { s.melody.form = x; })} />
      <NamedStrip label="Rhythm" choices={RHYTHM_CHOICES} value={m.rhythm} onChange={(x) => edit((s) => { s.melody.rhythm = x; })} />
      <Slider label="Notes per bar" value={m.density} min={1} max={8} step={0.5} onChange={(x) => edit((s) => { s.melody.density = x; })} />
      <Slider label="Chromatic approaches" value={m.chromatic} min={0} max={1} step={0.05} show={pct} onChange={(x) => edit((s) => { s.melody.chromatic = x; })} />
      <PitchRange label="The melody's range" names={["Lowest", "Highest"]} low={m.low} high={m.high} min={36} max={96} noteName={noteName}
        onChange={(lo, hi) => edit((s) => { s.melody.low = Math.min(lo, 89, hi - 7 >= 36 ? hi - 7 : 36); s.melody.high = Math.max(hi, s.melody.low + 7); })} />
      <Strip label={inPlugin ? "Recordings and SynthV takes snap to" : "SynthV takes snap to"} value={m.recordGrid}
        options={[["eighths", "eighths"], ["sixteenths", "sixteenths"], { value: "triplets", label: "with triplets", title: "Sixteenths or triplet eighths" }]}
        onChange={(x) => edit((s) => { s.melody.recordGrid = x; })} />
    </div>
  );
}

// ── The profile menu (§4.2), in the header ──

/**
 * The profile picker and its actions (§4; Consort experience review, rank 2). The picker shows each profile with
 * what it is and what choosing it would change here, in plain words, before anything changes: `describe(p)` gives
 * that line, against the settings now. Choosing applies at once, like every other control (the rule of time),
 * and the status line says what is now on; Undo takes the whole profile back in one step.
 *
 * `pickerRef` lets the page's start strip open the picker ("Start from a profile").
 */
export function ProfileMenu({ profiles, current, changed, onChoose, onSave, onDelete, onExport, onImport, onRevertAll, onDefaults, FileButton, describe, pickerRef }) {
  const [name, setName] = useState("");
  const [layers, setLayers] = useState({ harmony: true, section: true, texture: true, feel: true });
  const cur = profiles.find((p) => p.id === current);
  const builtIn = profiles.filter((p) => p.source === "built in");
  const yours = profiles.filter((p) => p.source !== "built in");
  const own = cur && cur.source !== "built in";
  const chosen = Object.keys(layers).filter((k) => layers[k]);
  /** Layers by their titles (Harmony, Section…), in the page's order: words, not ids. */
  const titles = (ids) => listWords(LAYER_ORDER.filter((k) => ids.includes(k)).map((k) => LAYER_TITLES[k]));
  const ownRef = useRef(null);
  const picker = pickerRef ?? ownRef;
  const choose = (id) => { if (picker.current) picker.current.open = false; onChoose(id); };
  /** One row of the picker: the name, a "first guess" tag on the built-ins, what it is, and what it would change. */
  const row = (p) => (
    <li key={p.id}>
      <button type="button" className="ar-pick-row" aria-pressed={p.id === current} onClick={() => choose(p.id)}>
        <span className="ar-pick-name">{p.name}</span>
        {p.source === "built in" && <span className="ar-pick-tag" title="The built-ins' values are first guesses, to be tuned by ear">first guess</span>}
        {p.about && <span className="ar-pick-about">{p.about}</span>}
        {describe && <span className="ar-pick-changes">{p.id === current && !changed.length ? "In use now." : describe(p)}</span>}
      </button>
    </li>
  );
  return (
    <div className="ar-profile">
      <details className="ar-menu ar-profile-pick" ref={picker}>
        <summary className="es-btn ar-profile-summary" title={changed.length ? `Changed since you chose it: ${titles(changed)}` : cur?.about}>
          <span className="ar-profile-label">Profile</span>
          <span className="ar-profile-current">{cur ? `${cur.name}${changed.length ? ", changed" : ""}` : "Your own settings"}</span>
          <span aria-hidden="true">▾</span>
        </summary>
        <div className="ar-menu-panel ar-pick-panel">
          <p className="ar-note">A profile sets several layers at once: who plays, the chords, the texture, the feel. Each line says what it would change here. It applies when you choose it; Undo takes it back.</p>
          <ul className="ar-pick-list" aria-label="Profiles">
            <li>
              <button type="button" className="ar-pick-row" aria-pressed={!cur} onClick={() => choose("")}>
                <span className="ar-pick-name">Your own settings</span>
                <span className="ar-pick-about">No profile: the layers stay as they are, yours to set.</span>
              </button>
            </li>
          </ul>
          <h3 className="es-eyebrow">Built in</h3>
          <ul className="ar-pick-list" aria-label="Built-in profiles">{builtIn.map(row)}</ul>
          {yours.length > 0 && <><h3 className="es-eyebrow">Yours</h3><ul className="ar-pick-list" aria-label="Your profiles">{yours.map(row)}</ul></>}
        </div>
      </details>
      <details className="ar-menu">
        <summary className="es-btn es-small ar-dots" aria-label="Profile actions"><span className="ar-dots-word">Profile </span>⋯</summary>
        <div className="ar-menu-panel">
          {cur && <p className="ar-note"><strong>{cur.name}</strong>{cur.about ? `: ${cur.about}` : ""} Sets {titles(Object.keys(cur.layers))}.</p>}
          {changed.length > 0 && <button type="button" className="es-btn es-small" onClick={onRevertAll}>Set {titles(changed)} back to {cur.name}</button>}
          <fieldset className="ar-fieldset">
            <legend>Save as a profile</legend>
            <label className="ar-field"><span>Name</span>
              <input className="es-control" value={name} placeholder={cur ? `${cur.name}, mine` : "e.g. Wide saxes, slow"} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="ar-row" role="group" aria-label="Layers to include">
              {Object.keys(layers).map((k) => (
                <Toggle key={k} label={LAYER_TITLES[k]} pressed={layers[k]} onChange={(x) => setLayers({ ...layers, [k]: x })} />
              ))}
            </div>
            <div className="ar-row">
              <button type="button" className="es-btn es-small" disabled={!name.trim() || !chosen.length} onClick={() => { onSave(name.trim(), chosen); setName(""); }}>
                {profiles.some((p) => p.name === name.trim() && p.source !== "built in") ? "Replace it" : "Save"}
              </button>
              {own && changed.length > 0 && <button type="button" className="es-btn es-small" onClick={() => onSave(cur.name, Object.keys(cur.layers), cur.id)}>Replace “{cur.name}”</button>}
            </div>
          </fieldset>
          <div className="ar-row">
            {cur && <button type="button" className="es-btn es-small" onClick={() => onExport(cur)}>Export “{cur.name}”</button>}
            <FileButton label="Import a profile" accept=".json,application/json" patterns="*.json" onFile={onImport} small />
            {own && <button type="button" className="es-btn es-small" onClick={() => onDelete(cur)}>Delete “{cur.name}”</button>}
            <button type="button" className="es-btn es-small" onClick={onDefaults}>Start from defaults</button>
          </div>
        </div>
      </details>
    </div>
  );
}

/** The voice each part sings with in a SynthV project: one for all, and any part's own (in Section's depth). */
export function SynthVVoices({ parts, synthv, edit, voices }) {
  const set = (name, value) => edit((s) => {
    if (name === null) s.synthv.voice = value;
    else if (value) s.synthv.parts[name] = value;
    else delete s.synthv.parts[name];
  });
  return (
    <fieldset className="ar-fieldset">
      <legend>SynthV voices</legend>
      <datalist id="synthv-voices">{voices.map((x) => <option key={x} value={x} />)}</datalist>
      <div className="ar-row">
        <label className="ar-field"><span>Every part</span>
          <input className="es-control" list="synthv-voices" value={synthv.voice} placeholder="Choir Voices #1" onChange={(e) => set(null, e.target.value)} />
        </label>
        {parts.map((name) => (
          <label key={name} className="ar-field"><span>{name}</span>
            <input className="es-control" list="synthv-voices" value={synthv.parts[name] ?? ""} placeholder={synthv.voice} onChange={(e) => set(name, e.target.value)} />
          </label>
        ))}
      </div>
      <p className="ar-note">The voice database each part sings with in a SynthV project. If it isn't installed, SynthV picks another when the project opens.</p>
    </fieldset>
  );
}
