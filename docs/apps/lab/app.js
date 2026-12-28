var Ye=(t,e)=>()=>(t&&(e=t(t=0)),e);var Kt=Ye(()=>{});var Yt=Ye(()=>{Kt()});function Jt(t=1){let e=t>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var Be=Ye(()=>{Kt();Yt()});var Pe,ae,Ge=Ye(()=>{Be();Yt();Pe=40,ae=[125,250,500,1e3,2e3,4e3,8e3,16e3]});var un=`/**
 * @enkerli/ui \u2014 shared component classes over the tokens.
 * The primitives every suite app keeps reinventing inline; using these
 * IS the design-language alignment.
 */

/* Hidden means hidden: a component's own display (a flex row, a grid) never brings
   back something a page hid. Under the suite's roots, and on the shared controls
   wherever they stand. */
:is(.es-app, .mtf, .es-slider, .es-range, .es-seg, .es-tabs, .es-title, .es-toggle, .es-meter, .es-ribbons, .es-piano-roll-bar, .es-chords, .es-set, .es-card) [hidden],
:is(.es-slider, .es-range, .es-seg, .es-tabs, .es-title, .es-toggle, .es-meter, .es-ribbons, .es-piano-roll-bar, .es-chords, .es-set, .es-card)[hidden] { display: none !important; }

.es-app {
  min-height: 100vh;
  background: var(--es-bg);
  color: var(--es-fg);
  font-family: var(--es-font-sans);
  margin: 0;
}

/* \u2500\u2500 MTILT wordmark (interim lockup; docs/DESIGN_AGENT_ANSWERS.md \xA75) \u2500\u2500
   The suite's name, decided but not yet given a real identity pass \u2014
   deliberately monochrome, Inter Tight at weight 700, so every interim
   appearance (README badge, app header, ...) is consistent until the
   actual contexts (favicon, splash, light/dark) exist to design against.
   .mtilt-wordmark--tilt is the optional literal nod to the name; ship
   upright by default. */
.mtilt-wordmark {
  font-family: var(--es-font-sans);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--es-fg);
}
.mtilt-wordmark--tilt {
  display: inline-block;
  transform: skewX(-6deg);
}

.es-panel {
  background: var(--es-bg-raised);
  border: 1px solid var(--es-border);
  border-radius: var(--es-radius-md);
  box-shadow: var(--es-shadow);
  padding: var(--es-space-4);
}

.es-control,
.es-btn {
  min-height: var(--es-ctl-h);
  font-family: var(--es-font-sans);
  font-size: var(--es-text-md);
  border-radius: var(--es-radius-sm);
  /* Interactive boundary: must identify the control (WCAG 1.4.11 \u22653:1).
     Panels keep the soft decorative border; controls get the strong one. */
  border: 1px solid var(--es-border-strong);
  background: var(--es-bg-raised);
  color: var(--es-fg);
  padding: 0 var(--es-space-3);
}

.es-btn {
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 999px;
  transition: background var(--es-motion-fast), color var(--es-motion-fast);
}
.es-btn:hover { background: var(--es-bg-sunken); }
/* A link that looks like a button: its words in the middle, no underline, and unavailable when it has nowhere to go. */
a.es-btn { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; text-decoration: none; }
a.es-btn[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
/* Ink, not the piece's accent: the accent is kept for what is a piece's own (packages/ui/DESIGN.md). */
.es-btn.es-primary {
  background: var(--es-fg);
  color: var(--es-bg);
  border-color: var(--es-fg);
}
.es-btn.es-big { min-height: 44px; padding: 0 var(--es-space-4); }
.es-btn.es-quiet { border-color: transparent; background: transparent; }
.es-btn.es-quiet:hover { background: var(--es-bg-sunken); }
/* State that shows (DESIGN.md: visibility of state): a pressed toggle or a checked radio button looks
   pressed in every app, and a disabled control looks unavailable. Apps may restyle either, never drop it. */
.es-btn[aria-pressed="true"],
.es-btn[aria-checked="true"] {
  background: var(--es-fg);
  color: var(--es-bg);
  border-color: var(--es-fg);
}
.es-btn:is(.es-primary, [aria-pressed="true"], [aria-checked="true"]):hover { background: var(--es-fg-2); }
.es-btn:disabled,
.es-control:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.es-btn:disabled:hover { background: var(--es-bg-raised); }
.es-btn[aria-pressed="true"]:disabled:hover,
.es-btn.es-primary:disabled:hover { background: var(--es-fg); }
input[type="range"],
input[type="checkbox"],
input[type="radio"] { accent-color: var(--es-accent); }
.es-btn.es-small {
  min-height: 32px;
  min-width: 32px;
  font-size: var(--es-text-sm);
  padding: 0 var(--es-space-2);
}
/* House rule (DESIGN.md): touch targets \u226544px on coarse pointers \u2014 "small"
   is a visual density for fine pointers, not a licence for tiny touch
   targets. Native checks/radios/ranges get real target boxes too (they
   default 13-16px, under even the WCAG 2.5.8 24px floor). */
@media (pointer: coarse) {
  .es-btn.es-small, .es-btn.es-file { min-height: 44px; min-width: 44px; }
  input[type="checkbox"], input[type="radio"] { width: 24px; height: 24px; }
  input[type="range"] { min-height: 44px; }
  .es-link { min-height: 24px; } /* inline text-buttons clear the WCAG floor */
}

/* A page's own field, kept for its value while a suite control stands in its place (components/form-fields.js) */
.es-native { display: none !important; }
.es-form-field { min-width: 0; }
.es-form-field[hidden] { display: none !important; }

/* A file picker that looks like the button it is: <label class="es-btn es-file">Open a take\u2026<input type="file"></label>.
   The input covers the button unseen, so a drop, the keyboard and a screen reader still reach the real thing. */
.es-file { position: relative; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; cursor: pointer; }
.es-file input[type="file"] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; font-size: 0; cursor: pointer; }
.es-file input[type="file"]::file-selector-button { width: 100%; height: 100%; cursor: pointer; }
.es-file:has(:focus-visible) { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

.es-control:focus-visible,
.es-btn:focus-visible {
  outline: var(--es-focus-ring);
  outline-offset: var(--es-focus-offset);
}

/* Vane's eyebrow label: small caps over a section */
.es-eyebrow {
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--es-fg-muted);
  font-weight: 600;
}

/* \u2500\u2500 The parts a page is laid out with \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.es-card { background: var(--es-bg-raised); border: 1px solid var(--es-border); border-radius: var(--es-radius-lg); padding: 14px 16px; min-width: 0; }
.es-card > header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin: 0 0 10px; }
.es-card :is(h2, h3) { margin: 0; font-size: 1rem; font-weight: 700; }
.es-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
.es-note { margin: 0; font-size: var(--es-text-sm); line-height: 1.45; color: var(--es-fg-muted); }
/* a label and the menu, file or field it names */
.es-field { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: 0.875rem; min-width: 0; max-width: 100%; }
.es-field > :is(select, input) { max-width: 100%; min-width: 0; font-size: 0.875rem; }
select.es-control, input.es-control { font-size: 0.875rem; }
/* what shows live, and a sentence while it is empty */
.es-well { background: var(--es-bg-sunken); border: 1px solid var(--es-border); border-radius: var(--es-radius-md); color: var(--es-fg-2); min-width: 0; }
.es-empty { display: grid; place-items: center; margin: 0; padding: 12px; text-align: center; font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border: 1px solid var(--es-border); border-radius: 999px; background: var(--es-bg-raised); font-size: var(--es-text-sm); color: var(--es-fg-2); }
/* a row of a list: the current one has the piece's accent, as an edge and a bar as well as a colour */
.es-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.es-list-row { box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 48px; padding: 6px 12px; border: 1px solid var(--es-border);
  border-radius: var(--es-radius-sm); background: var(--es-bg-raised); color: var(--es-fg); font: inherit; font-size: 0.875rem; text-align: left; }
button.es-list-row { cursor: pointer; }
button.es-list-row:hover { background: var(--es-bg-sunken); }
.es-list-row:is([aria-current="true"], [aria-selected="true"]) { border-color: var(--es-accent); box-shadow: inset 4px 0 0 var(--es-accent); font-weight: 600; }
.es-list-row:focus-visible { outline: var(--es-focus-ring); outline-offset: -3px; }
.es-dialog { box-sizing: border-box; width: min(34rem, calc(100vw - 24px)); max-height: calc(100vh - 24px); overflow: auto; padding: 18px; border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-lg); background: var(--es-bg-raised); color: var(--es-fg); font-family: var(--es-font-sans); font-size: 0.875rem; }
.es-dialog::backdrop { background: rgb(0 0 0 / 0.4); }
.es-dialog h2 { margin: 0 0 6px; font-size: 1.125rem; }

/* \u2500\u2500 The set a piece plays in (components/set-pill.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.es-set { display: inline-flex; max-width: 100%; }
.es-set-btn { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; min-height: var(--es-ctl-h); padding: 5px 14px; border: 1px solid var(--es-border-strong);
  border-radius: 999px; background: var(--es-bg-raised); color: var(--es-fg); font: 600 0.875rem/1.4 var(--es-font-sans); text-align: left; cursor: pointer; }
.es-set-btn:hover { background: var(--es-bg-sunken); }
.es-set-btn:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-set-btn:disabled { color: var(--es-fg-faint); border-color: var(--es-border); cursor: default; }
.es-set-num { font: 500 0.75rem var(--es-font-mono); color: var(--es-fg-muted); }
.es-set-body { display: flex; flex-wrap: wrap; gap: 14px 18px; margin: 12px 0; }
.es-set-body > :last-child { display: grid; gap: 10px; align-content: start; flex: 1 1 11rem; }
.es-set-ring svg { max-width: 100%; }

/* Tabular numbers for anything musical-numeric */
.es-num {
  font-family: var(--es-font-mono);
  font-variant-numeric: tabular-nums;
}

.es-badge {
  font-size: var(--es-text-xs);
  font-family: var(--es-font-mono);
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--es-border);
  color: var(--es-fg);
}
.es-badge.es-up {
  background: var(--es-accent);
  color: var(--es-accent-fg);
}

/* Proportion bar (corpus stats, meters) */
.es-bar {
  height: 10px;
  border-radius: 5px;
  background: var(--es-border-soft);
  overflow: hidden;
}
.es-bar > div {
  height: 100%;
  max-width: 100%;
  background: var(--es-accent);
  transition: width var(--es-motion-base);
}

/* Dimension dot (always next to a text label) */
.es-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  flex: none;
}
.es-dot.breath { background: var(--es-dim-breath); }
.es-dot.expr { background: var(--es-dim-expr); }
.es-dot.pressure { background: var(--es-dim-pressure); }
.es-dot.slide { background: var(--es-dim-slide); }
.es-dot.bend { background: var(--es-dim-bend); }
.es-dot.vel { background: var(--es-dim-vel); }

/* \u2500\u2500 Collapsible section shell (the PitchFold grammar, suite-wide) \u2500\u2500\u2500\u2500
   AUv3 windows are small and fixed: every plugin UI is a stack of
   collapsible sections, and a density toggle (.es-dense on a container)
   tightens the whole stack for stage use. Native <details> keeps it
   keyboard- and screen-reader-correct with zero JS. */
.es-section {
  background: var(--es-bg-raised);
  border: 1px solid var(--es-border);
  border-radius: var(--es-radius-md);
  overflow: hidden;
}
.es-section + .es-section { margin-top: var(--es-gap); }
.es-section > summary {
  min-height: var(--es-section-header);
  display: flex;
  align-items: center;
  gap: var(--es-space-2);
  padding: var(--es-space-1) var(--es-space-3);
  cursor: pointer;
  list-style: none;
  font-size: var(--es-text-sm);
  font-weight: 600;
  color: var(--es-fg-2);
  user-select: none;
}
@media (pointer: coarse) { .es-section > summary { min-height: 44px; box-sizing: border-box; } }
.es-section > summary::-webkit-details-marker { display: none; }
.es-section > summary::before {
  content: "\u25B8";
  color: var(--es-fg-muted);
  transition: transform var(--es-motion-fast);
}
.es-section[open] > summary::before { transform: rotate(90deg); }
.es-section > summary:focus-visible {
  outline: var(--es-focus-ring);
  outline-offset: calc(var(--es-focus-offset) * -1);
}
.es-section > .es-section-body {
  padding: var(--es-space-3);
  border-top: 1px solid var(--es-border-soft);
}

/* Density toggle: tighten the stack (stage-performer persona) */
.es-dense {
  --es-gap: 6px;
  --es-section-header: 22px;
  --es-text-md: 0.875rem;
}
.es-dense .es-section > .es-section-body,
:root[data-es-spacing="compact"] .es-section > .es-section-body { padding: var(--es-space-2); }

/* \u2500\u2500 Form controls: custom select (no OS chrome) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The native <select> falls back to platform chrome that breaks the
   paper & ink language. Give it an ink chevron + theme-aware caret so
   it reads as part of the GUI. */
select.es-control {
  appearance: none; -webkit-appearance: none; -moz-appearance: none;
  padding-right: 36px; cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%234b463e' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 12px center; background-size: 14px;
  transition: background-color var(--es-motion-fast), border-color var(--es-motion-fast);
}
select.es-control:hover { background-color: var(--es-bg-sunken); border-color: var(--es-fg-muted); }
:root[data-theme="dark"] select.es-control,
[data-theme="dark"] select.es-control {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23cfc7b5' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
}
select.es-control option { background: var(--es-bg-raised); color: var(--es-fg); }

/* \u2500\u2500 Transport with arming affordance (plugin chrome) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   "Armed vs playing" must read without colour alone: the state word is
   always spelled out, and motion (a pulsing ring) doubles the cue.
   armed = danger red pulse, playing = accent pulse. Honors
   prefers-reduced-motion. */
.es-transport { display: flex; align-items: center; gap: var(--es-space-2); }
.es-tbtn {
  display: grid; place-items: center;
  min-width: var(--es-ctl-h); height: var(--es-ctl-h);
  padding: 0 var(--es-space-2);
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised); color: var(--es-fg); cursor: pointer;
  transition: background var(--es-motion-fast), border-color var(--es-motion-fast), color var(--es-motion-fast);
}
.es-tbtn:hover { background: var(--es-bg-sunken); }
.es-tbtn:focus-visible { outline: var(--es-focus-ring); outline-offset: 2px; }
.es-tbtn svg { width: 15px; height: 15px; display: block; }
.es-tbtn.play.playing { background: var(--es-accent); border-color: var(--es-accent); color: var(--es-accent-fg); animation: es-pulse-play 1.2s ease-in-out infinite; }
.es-tbtn.arm.armed { background: var(--es-danger); border-color: var(--es-danger); color: #fff; animation: es-pulse-arm 1.05s ease-in-out infinite; }
.es-transport-state { font-size: var(--es-text-sm); color: var(--es-fg-2); }
@keyframes es-pulse-play { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--es-accent) 55%, transparent); } 50% { box-shadow: 0 0 0 5px transparent; } }
@keyframes es-pulse-arm  { 0%,100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--es-danger) 60%, transparent); } 50% { box-shadow: 0 0 0 6px transparent; } }
@media (prefers-reduced-motion: reduce) {
  .es-tbtn.play.playing, .es-tbtn.arm.armed { animation: none; }
}

/* \u2500\u2500 Slider with steppers (components/slider.js), from Vane's patch slider \u2500\u2500
   The stepper and the value field are shared with the range slider below. */
.es-slider { --es-track-h: 8px; --es-thumb: 16px; position: relative; min-width: 0; font-family: var(--es-font-sans); color: var(--es-fg); user-select: none; -webkit-user-select: none; }
.es-slider-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
.es-slider-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--es-fg-2); min-width: 0; overflow-wrap: break-word; }
.es-slider-valwrap { display: inline-flex; align-items: center; gap: 2px; flex: none; }
/* 22 px to the eye at every size, as on Vane (Alex, 27 December): a soft edge and a muted glyph that turns to ink */
.es-stepper {
  position: relative; display: inline-grid; place-items: center; flex: none; box-sizing: border-box; width: 22px; height: 22px; margin: 0; padding: 0;
  border: 1px solid var(--es-border); border-radius: 6px; background: var(--es-bg-raised); color: var(--es-fg-muted);
  font: 400 13px/1 var(--es-font-sans); cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-stepper:hover { color: var(--es-fg); border-color: var(--es-fg-faint); }
.es-stepper:active { background: var(--es-bg-sunken); }
.es-stepper:disabled, .es-stepper[aria-disabled="true"] { color: var(--es-fg-faint); border-color: var(--es-border); background: var(--es-bg-raised); cursor: default; }
.es-stepper:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-slider-val {
  box-sizing: border-box; height: 22px; min-height: 0; max-width: none; margin: 0; padding: 0 6px;
  border: 0; border-bottom: 1px dashed var(--es-fg-faint); border-radius: 6px; background: transparent; color: var(--es-fg);
  font: 400 13px/21px var(--es-font-mono); font-variant-numeric: tabular-nums; text-align: right; user-select: text; -webkit-user-select: text;
}
.es-slider-valwrap .es-slider-val { min-width: 54px; } /* two classes: the frame's body resets min-width on everything */
.es-slider-val:hover, .es-slider-val:focus { background: var(--es-bg-sunken); }
.es-slider-val:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-slider-track {
  position: relative; height: var(--es-track-h); margin: 10px calc(var(--es-thumb) / 2) 8px; border-radius: 999px;
  background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-border-strong); cursor: ew-resize; touch-action: none;
}
.es-slider-track::before { content: ""; position: absolute; inset: -7px calc(var(--es-thumb) / -2); } /* the hit area */
.es-slider-fill { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: var(--es-slider-hue, var(--es-fg-2)); pointer-events: none; }
.es-slider-thumb {
  position: absolute; top: 50%; box-sizing: border-box; width: var(--es-thumb); height: var(--es-thumb); border-radius: 50%; transform: translate(-50%, -50%);
  background: var(--es-bg-raised); border: 2px solid var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .25); pointer-events: none;
}
.es-slider-track.es-fine .es-slider-thumb { border-style: double; border-width: 4px; }
.es-slider.es-bipolar .es-slider-fill { border-radius: 0; }
.es-slider.es-bipolar .es-slider-track::after { content: ""; position: absolute; left: var(--es-slider-centre, 50%); top: -4px; bottom: -4px; width: 2px; transform: translateX(-50%); background: var(--es-fg-muted); border-radius: 1px; pointer-events: none; }
.es-slider .es-slider-track:focus-visible { outline: var(--es-focus-ring); outline-offset: 7px; }
.es-slider-ends { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--es-fg-muted); }
.es-slider.es-compact .es-slider-ends { display: none; }
.es-slider.es-compact .es-slider-top { margin-bottom: 2px; }
.es-slider.es-disabled .es-slider-label, .es-slider.es-disabled .es-slider-val { color: var(--es-fg-faint); }
.es-disabled .es-slider-val { border-bottom-color: transparent; color: var(--es-fg-faint); background: transparent; cursor: default; }
.es-slider.es-disabled .es-slider-track { cursor: default; box-shadow: inset 0 0 0 1px var(--es-border); }
.es-slider.es-disabled .es-slider-fill { background: var(--es-border); }
.es-slider.es-disabled .es-slider-thumb { border-color: var(--es-border); box-shadow: none; }
.es-slider-menu {
  position: absolute; z-index: 30; right: 0; top: 100%; margin-top: 4px; display: grid; min-width: min(12rem, 100%); max-width: 100%; padding: 4px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-md); box-shadow: var(--es-shadow);
}
.es-slider-menu button { text-align: left; min-height: var(--es-ctl-h); padding: 4px 12px; border: 0; border-radius: var(--es-radius-sm); background: transparent; color: var(--es-fg); font: 500 14px var(--es-font-sans); cursor: pointer; }
.es-slider-menu button:hover, .es-slider-menu button:focus-visible { background: var(--es-bg-sunken); }
.es-slider-menu button:focus-visible { outline: var(--es-focus-ring); outline-offset: -3px; }
@media (pointer: coarse) {
  .es-slider { --es-track-h: 14px; --es-thumb: 24px; }
  .es-slider-track { margin-top: 23px; margin-bottom: 14px; } /* any closer and the track's reach covers the steppers' */
  .es-slider-track::before { inset: -15px calc(var(--es-thumb) / -2); }
  /* 44 px to the finger, still 22 px to the eye: the buttons reach outwards and up and down, and the value between
     them keeps its own place to touch */
  .es-stepper::after { content: ""; position: absolute; top: -12px; bottom: -12px; left: -22px; right: -2px; } /* counted from inside the 1 px edge */
  .es-stepper:last-child::after { left: -2px; right: -22px; }
  .es-slider-valwrap { padding: 11px 20px 11px 0; margin: -4px -8px -8px 0; }
  .es-slider-val { height: 44px; margin: -11px 0; line-height: 43px; font-size: 16px; } /* 16 px: iOS doesn't zoom the page on focus */
}

/* \u2500\u2500 Range slider (dual-thumb output range; see components/range-slider.js)
   44px touch targets, elastic edge, draggable band. Visual only. */
.es-range { user-select: none; -webkit-user-select: none; }
.es-range-track {
  position: relative; height: 8px; border-radius: 6px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border-strong); /* a track is a control: 3:1 */
  margin: 30px 22px;
}
.es-range-band {
  position: absolute; top: -1px; bottom: -1px; border-radius: 6px;
  background: var(--es-accent); transition: filter var(--es-motion-fast);
  cursor: grab; touch-action: none;
}
.es-range-band.grab { cursor: grabbing; }
.es-range.dragging .es-range-band { filter: saturate(1.15) brightness(1.04); }
.es-range-thumb {
  position: absolute; top: 50%; width: var(--es-touch-target); height: var(--es-touch-target);
  margin: 0; padding: 0; border: none; background: transparent; cursor: grab; touch-action: none;
  display: grid; place-items: center;
  transform: translate(-50%, -50%) translateX(var(--ovr, 0px));
}
.es-range-thumb.releasing { transition: transform 500ms cubic-bezier(.2, 1.5, .35, 1); }
.es-range-thumb::after {
  content: ""; width: 26px; height: 26px; border-radius: 50%;
  background: var(--es-bg-raised); border: 2px solid var(--es-border-strong);
  box-shadow: var(--es-shadow);
  transition: transform 360ms cubic-bezier(.2, 1.4, .3, 1), border-color var(--es-motion-fast), background var(--es-motion-fast);
}
.es-range-thumb::before {
  content: ""; position: absolute; width: 2px; height: 10px; border-radius: 2px;
  background: var(--es-border-strong); opacity: .55;
  transition: background var(--es-motion-fast);
}
.es-range-thumb:hover::after, .es-range-thumb.grab::after { border-color: var(--es-accent); }
.es-range-thumb:hover::before, .es-range-thumb.grab::before { background: var(--es-accent); opacity: 1; }
.es-range-thumb.grab { cursor: grabbing; }
.es-range-thumb.grab::after { transform: scale(1.16); }
.es-range-thumb:focus-visible { outline: none; }
.es-range-thumb:focus-visible::after { outline: var(--es-focus-ring); outline-offset: 3px; }
.es-range-scale {
  display: flex; justify-content: space-between; margin: 0 22px;
  font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted);
}
@media (pointer: coarse) {
  .es-range-track { height: 12px; margin: 34px 24px; }
  .es-range-thumb::after { width: 32px; height: 32px; }
}
/* steppers: true \u2014 the label above, a value field and \u2212 + for each end, the span in words */
.es-range-stepped .es-range-track { margin-top: 24px; margin-bottom: 24px; }
.es-range-ends { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; margin-top: 10px; }
.es-range-end { display: inline-flex; align-items: center; gap: 8px; }
.es-range-name { font-size: 12px; color: var(--es-fg-muted); }
.es-range-readout { margin: 8px 0 0; font-size: 14px; color: var(--es-fg-2); font-variant-numeric: tabular-nums; }
@media (pointer: coarse) {
  .es-range .es-slider-valwrap { padding-left: 20px; margin-right: 0; }
  .es-range-ends { row-gap: 14px; }
}
.es-range.es-disabled .es-range-band { background: var(--es-border); cursor: default; }
.es-range.es-disabled .es-range-thumb { cursor: default; }
.es-range.es-disabled .es-range-thumb::after { border-color: var(--es-border); box-shadow: none; }
.es-range.es-disabled .es-range-readout, .es-range.es-disabled .es-range-name, .es-range.es-disabled .es-slider-label { color: var(--es-fg-faint); }

/* \u2500\u2500 Knob ("a slider that looks like a knob"; see components/knob.js,
   docs/DESIGN_AGENT_ANSWERS.md \xA73) \u2014 circular body, VERTICAL-drag
   interaction identical to a range slider (never angular/circular drag),
   an indicator arc instead of a fill bar. Visual only. */
.es-knob { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; user-select: none; -webkit-user-select: none; }
.es-knob-body {
  position: relative; width: var(--es-touch-target); height: var(--es-touch-target);
  padding: 0; border: none; background: transparent; cursor: grab; touch-action: none;
  display: grid; place-items: center;
}
.es-knob-body.grab { cursor: grabbing; }
.es-knob-face { width: 100%; height: 100%; }
.es-knob-well { fill: var(--es-bg-sunken); stroke: var(--es-border-strong); stroke-width: 1.5; transition: stroke var(--es-motion-fast); }
.es-knob-arc { fill: none; stroke: var(--es-knob-hue, var(--es-accent)); stroke-width: 3; stroke-linecap: round; }
.es-knob-body:hover .es-knob-well, .es-knob-body.grab .es-knob-well { stroke: var(--es-knob-hue, var(--es-accent)); }
.es-knob-body:focus-visible { outline: none; }
.es-knob-body:focus-visible .es-knob-well { outline: var(--es-focus-ring); outline-offset: 2px; }
.es-knob-readout {
  width: 3.6em; text-align: center; font-family: var(--es-font-mono); font-size: 11px;
  background: transparent; border: none; color: var(--es-fg); padding: 0;
}
.es-knob-readout:focus { outline: var(--es-focus-ring); outline-offset: 1px; border-radius: 2px; }
.es-knob-label { font-size: 11px; color: var(--es-fg-muted); text-align: center; white-space: nowrap; }
@media (pointer: coarse) {
  .es-knob-body { width: max(var(--es-touch-target), 48px); height: max(var(--es-touch-target), 48px); }
}

/* \u2500\u2500 Leadsheet editor (components/leadsheet-editor.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Bars in a wrapping grid (left-rule = the barline), each holding 1..n
   editable chord chips. The shared editor for ProgGenie & MIDIcurator. */
.es-ls { display: flex; flex-direction: column; gap: var(--es-space-3); }
.es-ls-toolbar { display: flex; flex-wrap: wrap; gap: var(--es-gap); align-items: center; }
/* Spreadsheet-style: a fixed column grid wide enough for any chord name.
   A bar spans one column per chord, so cells stay legible and bars align
   vertically; a 2-chord bar lines up with two 1-chord bars. */
.es-ls-bars { display: grid; grid-template-columns: repeat(auto-fill, 116px); gap: var(--es-space-2); align-items: stretch; justify-content: start; }
.es-ls-bar {
  display: flex; align-items: stretch; gap: var(--es-space-2);
  padding: var(--es-space-2);
  background: var(--es-bg-raised); min-width: 0;
  border-left: 2px solid var(--es-border-strong); border-radius: 0; /* the barline = the bar boundary */
}
.es-ls-bar > .es-ls-chord { flex: 1 1 0; min-width: 0; }            /* chords share the bar's columns */
.es-ls-bar > .es-ls-chord + .es-ls-chord { border-left: 1px solid var(--es-border-soft); } /* faint within-bar divider (adjacent chords) */
.es-ls-repeat { align-items: center; justify-content: center; color: var(--es-fg-muted); font-size: var(--es-text-lg); }
.es-ls-add { grid-column: span 1; }                                /* "+" and "+ bar" each own one column */
.es-ls-add:not(.bar) { align-self: center; }
.es-ls-chord {
  position: relative;
  display: flex; flex-direction: column; justify-content: center; gap: 1px;
  min-height: 44px; min-width: 0;
  padding: var(--es-space-1) var(--es-space-2);
  border: none;                                /* the barline belongs to the bar, not the chord */
  border-radius: 0; background: transparent; color: var(--es-fg); cursor: pointer;
  font-family: var(--es-font-sans); text-align: left;
}
.es-ls-chord:hover { background: var(--es-bg-sunken); }
/* A cell is a tap/press target, never selectable text \u2014 press-and-hold must
   not trigger native text selection or the iOS callout menu. */
.es-ls-chord, .es-ls-caret, .es-ls-repeat, .es-ls-grip, .es-ls-ghost-cell {
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
}
/* The whole cell lifts (press-and-hold on touch; grip on desktop) \u2014 show grab. */
.es-ls.editing .es-ls-chord { cursor: grab; touch-action: pan-y; }
.es-ls.editing .es-ls-chord:active { cursor: grabbing; }
.es-ls-chord.moving { cursor: grabbing; }
.es-ls-chord:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-ls-name { font-size: 1.125rem; font-weight: 600; line-height: 1.1; white-space: nowrap; overflow: hidden; }
.es-ls-sub { display: flex; align-items: center; gap: var(--es-space-1); min-height: 1em; }
.es-ls-real { font-size: var(--es-text-sm); color: var(--es-fg-muted); font-family: var(--es-font-mono); }
/* Consonance: small inline dot, dark (dissonant) \u2192 bright (consonant) */
.es-ls-consonance { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 0 1px rgba(0, 0, 0, .12); }

/* Rating: a tap in rate mode reinforces/weakens the move into a chord; the
   effect shows as a tint, not buttons. */
.es-ls-chord.rated-up { box-shadow: inset 0 -2px 0 hsl(140, 55%, 45%); }
.es-ls-chord.rated-down { box-shadow: inset 0 -2px 0 hsl(8, 60%, 52%); }
.es-ls-chord.selected { background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-accent); }
.es-ls-chord.moving { opacity: .45; }

/* Insertion / move caret \u2014 the thin slot between chords *is* the insert point */
.es-ls-caret {
  flex: 0 0 auto; align-self: stretch; width: 16px; min-height: 44px;
  margin: 0 -3px; padding: 0; display: grid; place-items: center;
  border: 1px dashed transparent; border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-border-strong); cursor: pointer;
  font-size: var(--es-text-md); line-height: 1;
}
/* On touch the caret's hit box widens (the negative margins keep its FLOW
   width at 10px, so bars don't reflow) \u2014 the promised coarse-pointer hit
   zone; 32px box rather than the full 44 so taps near a chord's edge still
   land on the chord. */
@media (pointer: coarse) {
  .es-ls-caret { width: 32px; margin: 0 -11px; }
}
.es-ls-caret:hover, .es-ls-caret:focus-visible {
  border-color: var(--es-accent); color: var(--es-accent);
  background: color-mix(in oklch, var(--es-accent) 9%, transparent); outline: none;
}
.es-ls-caret.trail { grid-column: span 1; width: auto; min-width: 28px; margin: 0; }
.es-ls-caret.drop { border-color: var(--es-accent); color: var(--es-accent); background: color-mix(in oklch, var(--es-accent) 12%, transparent); }
.es-ls-bars.moving .es-ls-caret { border-style: dashed; }

/* Grip \u2014 pick a chord up to move (carets become drop targets) */
.es-ls-grip {
  position: absolute; top: 2px; right: 4px; line-height: 1;
  font-size: 11px; letter-spacing: -1px; color: var(--es-fg-muted); cursor: grab;
}
.es-ls-grip:hover { color: var(--es-accent); }

.es-ls-movebar { display: flex; align-items: center; gap: var(--es-space-2); font-size: var(--es-text-sm); color: var(--es-accent); }

/* Chord inspector \u2014 everything the cell defers, one chord at a time */
.es-ls-inspector {
  display: grid; gap: var(--es-space-2);
  padding: var(--es-space-3); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); background: var(--es-bg-raised);
}
.es-ls-insp-head { display: flex; align-items: center; justify-content: space-between; }
.es-ls-insp-title { font-size: var(--es-text-lg); font-weight: 600; }
.es-ls-insp-close { min-width: 0; padding: 2px 8px; }
.es-ls-insp-row { display: flex; align-items: center; gap: var(--es-space-2); flex-wrap: wrap; }
.es-ls-insp-label { width: 88px; flex: 0 0 auto; font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-ls-insp-val { font-size: var(--es-text-sm); color: var(--es-fg-2); }
.es-ls-insp-val.mono { font-family: var(--es-font-mono); }
.es-ls-insp-stepper { display: flex; gap: 4px; }
.es-ls-insp-stepper .es-btn.on, .es-ls-insp-row .es-btn.on { border-color: var(--es-accent); background: var(--es-bg-sunken); }
.es-ls-insp-actions { display: flex; gap: var(--es-space-2); margin-top: var(--es-space-1); }
.es-ls-insp-del { margin-left: auto; color: var(--es-danger, #b3261e); border-color: var(--es-danger, #b3261e); }
.es-ls-input {
  min-height: var(--es-ctl-h); width: 6ch; padding: 2px var(--es-space-2);
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg); color: var(--es-fg); font-family: var(--es-font-mono); font-size: var(--es-text-md);
}
.es-ls-add {
  min-width: 28px; min-height: var(--es-ctl-h); padding: 0 var(--es-space-2);
  border: 1px dashed var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-fg-muted); cursor: pointer; font-size: var(--es-text-md);
}
.es-ls-add:hover { color: var(--es-accent); border-color: var(--es-accent); }
.es-ls-add.bar { align-self: stretch; }

/* "+" picker: type a chord, or pick a voiceled next-chord suggestion */
.es-ls-suggest {
  position: relative; display: inline-flex; flex-direction: column; gap: var(--es-space-1);
  padding: var(--es-space-2); min-width: 13ch; z-index: 20;
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised, var(--es-bg)); box-shadow: var(--es-shadow-2, 0 4px 16px rgba(0,0,0,.18));
}
.es-ls-suggest .es-ls-input { width: 100%; }
.es-ls-suggest-list { display: flex; flex-direction: column; gap: 2px; max-height: 240px; overflow: auto; }
.es-ls-suggest-item {
  display: flex; align-items: center; justify-content: space-between; gap: var(--es-space-2);
  padding: 3px var(--es-space-2); border: 1px solid transparent; border-radius: var(--es-radius-sm);
  background: transparent; color: var(--es-fg); cursor: pointer; text-align: left; font-size: var(--es-text-sm);
}
.es-ls-suggest-item:hover { background: var(--es-bg-sunken); border-color: var(--es-border); }
.es-ls-suggest-item.played { border-color: var(--es-accent); }
.es-ls-suggest-sym { font-weight: 600; }

/* Chord-follow highlight on the leadsheet editor (playhead) */
.es-ls-chord.active { background: var(--es-accent); color: var(--es-accent-fg); }
.es-ls-chord.active .es-ls-real { color: var(--es-accent-fg); opacity: .8; }

/* Pad-grid sounding pad (Q5) \u2014 a pulsing accent ring during playback. */
.es-pg-now { stroke: var(--es-accent) !important; stroke-width: 3 !important; animation: es-pg-pulse 1.2s ease-out infinite; }
@keyframes es-pg-pulse { 0% { stroke-opacity: 1; } 100% { stroke-opacity: 0.25; } }
@media (prefers-reduced-motion: reduce) { .es-pg-now { animation: none; } }
/* Pads that play (createPitchGrid with onNote): they never scroll or zoom the page, a held pad turns to ink, and the
   keyboard's ring is drawn over every pad, 2 px clear of its own. */
.es-pg-plays { overflow: visible; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.es-pg-ring { fill: none; stroke: var(--es-accent); stroke-width: 3; stroke-linejoin: round; pointer-events: none; }
svg:has(> .es-pg-ring) > :focus { outline: none; }
svg > .es-pg-held { fill: var(--es-fg); stroke: var(--es-fg); }
svg > .es-pg-held + text { fill: var(--es-bg-raised); }
/* The chord-scale grid in the inspector + its layout toggle and legend. */
.es-ls-insp-grid { display: flex; flex-direction: column; align-items: flex-start; gap: var(--es-space-2); width: 100%; }
.es-ls-grid-legend { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--es-text-xs); color: var(--es-fg-2); }
.es-ls-grid-legend span { display: inline-flex; align-items: center; gap: 4px; }

/* Motion overlay (Q4) \u2014 texture-first markers in the gap before a chord.
   \u219D arrow = a fifth (cadence), underline = a step. Greyscale-legible; colour
   (slide / expr, \u22653:1 on paper and warm-dark) only reinforces. */
.es-ls-motion { position: absolute; pointer-events: none; }
.es-ls-motion.fifth {
  left: -10px; top: 50%; transform: translateY(-50%);
  font-size: 13px; font-weight: 600; line-height: 1; color: var(--es-dim-slide);
}
.es-ls-motion.step {
  left: 3px; right: 3px; bottom: 1px; height: 0;
  border-bottom: 2px solid var(--es-dim-expr);
}

/* The write cursor (Q1) \u2014 a blinking caret marking where the next played /
   inserted chord lands. Tap any caret to re-aim it. */
.es-ls-caret.cursor {
  border-color: var(--es-accent); color: var(--es-accent);
  background: color-mix(in oklch, var(--es-accent) 16%, transparent);
  animation: es-ls-cursor-blink 1.1s steps(2, start) infinite;
}
@keyframes es-ls-cursor-blink { 50% { opacity: 0.4; } }
@media (prefers-reduced-motion: reduce) { .es-ls-caret.cursor { animation: none; } }

/* The inline ghost cell \u2014 the held live-MIDI chord at the cursor (compact:
   chord + \u2713 add + \u25B8 options + \u2715). Options expand in .es-ls-ghost-opts below. */
.es-ls-ghost-cell {
  display: inline-flex; align-items: center; gap: 4px; align-self: center;
  padding: 2px 5px; border: 1px dashed var(--es-accent); border-radius: var(--es-radius-sm);
  background: color-mix(in oklch, var(--es-accent) 8%, transparent);
}
.es-ls-ghost-label { font-family: var(--es-font-sans); font-weight: 600; color: var(--es-accent); white-space: nowrap; }
.es-ls-ghost-cell .es-btn { padding: 0 5px; min-height: 24px; }
.es-ls-ghost-opts { display: flex; flex-direction: column; gap: 4px; margin-top: var(--es-space-2); }
.es-ls-ghost-opts .es-btn { justify-content: flex-start; text-align: left; }
.es-ls-ghost-detail { color: var(--es-fg-muted); font-family: var(--es-font-mono); font-size: var(--es-text-xs); }

/* Ghost chip \u2014 live MIDI writes into the document at the write cursor.
   A pending, dashed cell sitting just below the sheet; Add commits it. */
.es-ls-ghost {
  margin-top: var(--es-space-3);
  padding: var(--es-space-2) var(--es-space-3);
  border: 1px dashed var(--es-accent);
  border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised);
}
.es-ls-ghost-chip {
  display: inline-flex; align-items: baseline;
  padding: var(--es-space-1) var(--es-space-2);
  border: 1px dashed var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-sunken); font-family: var(--es-font-sans);
}
.es-ls-ghost-chip strong { font-size: 1.125rem; }

/* MIDI status line \u2014 routing + what's latched; the building happens at the
   ghost chip, not here. */
.es-statusline {
  display: flex; align-items: center; gap: var(--es-space-2); flex-wrap: wrap;
  padding: var(--es-space-2) var(--es-space-3);
  border: 1px solid var(--es-border); border-radius: var(--es-radius-md);
  background: var(--es-bg-raised);
}

/* Multi-section editor (Q2) \u2014 section headers + a quiet key-change divider. */
.es-ls-section + .es-ls-section { margin-top: var(--es-space-2); }
.es-ls-secthead { display: flex; align-items: center; gap: var(--es-space-2); margin-bottom: var(--es-space-2); flex-wrap: wrap; }
.es-ls-sectbadge {
  font-family: var(--es-font-mono); font-weight: 700; font-size: var(--es-text-sm);
  width: 26px; height: 26px; border-radius: 7px; flex: none;
  display: grid; place-items: center;
  background: var(--es-fg); color: var(--es-bg-raised);
}
.es-ls-sectname { font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-ls-sectkey { width: auto; }
.es-ls-sectkey-label {
  font-family: var(--es-font-mono); font-size: var(--es-text-sm); color: var(--es-fg-2);
  padding: 2px 8px; border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
}
/* Implied modulation (design B, subtle) \u2014 a quiet per-chord key tag + a faint
   tint under the span; no divider, no line split, can start mid-bar. */
.es-ls-chord.in-keyarea { box-shadow: inset 0 -2px 0 color-mix(in oklch, var(--es-accent) 35%, transparent); }
.es-ls-keymark {
  position: absolute; top: -7px; left: 4px;
  font-family: var(--es-font-mono); font-size: 11px; font-weight: 600; line-height: 1;
  padding: 1px 4px; border-radius: 999px;
  background: var(--es-accent); color: var(--es-accent-fg); letter-spacing: 0.02em;
}

/* The key-change seam \u2014 one quiet pill, never re-stated on every chord. */
.es-ls-kchange { display: flex; align-items: center; gap: var(--es-space-2); margin: var(--es-space-2) 0; }
.es-ls-kchange-ln { height: 1px; flex: 1; background: var(--es-border-strong); }
.es-ls-kchange-pill {
  font-family: var(--es-font-mono); font-size: var(--es-text-sm); font-weight: 600;
  padding: 3px 10px; border-radius: 999px; white-space: nowrap;
  border: 1px dashed var(--es-border-strong); color: var(--es-fg-2); background: var(--es-bg-raised);
}

/* \u2500\u2500 Runtime provenance & gating \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   The suite ships one UI into three deployments: a standalone webapp, a
   desktop plugin, and an iPad AUv3. Some controls only make sense in one
   context. Three orthogonal gates mark them, and runtime code toggles
   [hidden] on the gate:

     [data-feat="web"]         web-only FEATURES   (pattern DB, Web Audio)
     [data-feat="host"]        plugin-only panels  (host sync, automation)
     [data-chrome="standalone"] webapp-only CHROME (this block)

   "Standalone chrome" is the surface for controls a plugin host normally
   owns \u2014 MIDI/audio device routing, the app's own transport \u2014 that a
   webapp with no host must supply itself. It is the complement of
   [data-feat="host"]: where there is no host, this appears. Instance #1
   is the MIDI device selectors below; pin .es-device-bar inside an
   .es-section at the top of the control rail. */
[data-chrome][hidden],
[data-feat][hidden] { display: none !important; }

/* Provenance badge: rides a section summary to label where a control
   comes from. Colour pairs with the word \u2014 never identifies alone. */
.feat-badge {
  font-family: var(--es-font-mono);
  font-size: 11px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  margin-left: auto;
}
/* Badge TEXT is a darkened take on each dimension hue (a11y pass): the raw
   dim colours sit ~3:1 on their own tints \u2014 under AA for 9px text. Same hue
   family, deepened until \u22654.5:1 on the tint. Dark theme reverts to the raw
   hues (they clear 4.5:1 on the dark mixes). */
.feat-badge.web { background: var(--es-dim-breath-tint); color: #2b619f; }
.feat-badge.host { background: var(--es-dim-pressure-tint); color: #8a561d; }
.feat-badge.standalone { background: var(--es-dim-slide-tint); color: #71407f; }
[data-theme="dark"] .feat-badge.web { background: color-mix(in oklab, var(--es-dim-breath) 24%, transparent); color: #8db9ea; }
[data-theme="dark"] .feat-badge.host { background: color-mix(in oklab, var(--es-dim-pressure) 26%, transparent); color: #e9a95e; }
[data-theme="dark"] .feat-badge.standalone { background: color-mix(in oklab, var(--es-dim-slide) 26%, transparent); color: #cf9ce2; }

/* \u2500\u2500 Standalone chrome: device selectors \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   .es-device-bar  \u2014 a stack of device endpoints (the surface)
   .es-device-select \u2014 one labelled endpoint: head (icon \xB7 name \xB7 status)
                       over a <select>, with a connection state.
   States carried on [data-state]:  connected | empty
   The status LED always rides with a word (no colour-only signalling),
   and the empty state replaces the <select> with a clear message. */
.es-device-bar {
  display: flex;
  flex-direction: column;
  gap: var(--es-space-3);
}

.es-device-select {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.es-device-select-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--es-fg-muted);
}
.es-device-icon {
  width: 15px;
  height: 15px;
  flex: none;
  color: var(--es-fg-2);
  display: inline-flex;
}
.es-device-icon svg { width: 100%; height: 100%; display: block; }
.es-device-name { white-space: nowrap; }

/* connection status \u2014 LED + word, right-aligned, never colour alone */
.es-device-status {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--es-text-xs);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: none;
  color: var(--es-fg-muted);
}
.es-device-led {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
  background: var(--es-border-strong);
}
.es-device-select[data-state="connected"] .es-device-status { color: var(--es-dim-expr); }
.es-device-select[data-state="connected"] .es-device-led { background: var(--es-dim-expr); }

.es-device-select select.es-control { width: 100%; }

/* empty state \u2014 replaces the <select> when no devices are present */
.es-device-empty {
  min-height: var(--es-ctl-h);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 var(--es-space-3);
  border: 1px dashed var(--es-border-strong);
  border-radius: var(--es-radius-sm);
  background: var(--es-bg-sunken);
  color: var(--es-fg-muted);
  font-size: var(--es-text-sm);
}
.es-device-select[data-state="empty"] select.es-control { display: none; }
.es-device-select:not([data-state="empty"]) .es-device-empty { display: none; }

/* \u2500\u2500 The shared frame (consistency pass, 2026-07) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   One frame for all ten apps: a chrome bar with named slots \u2014 brand
   (left) \xB7 optional transport (center, host-owned in plugins) \xB7 the
   global-controls cluster (right). The cluster order is fixed
   everywhere: Display and play \xB7 MIDI \xB7 Library. Stable identities:
   #display-toggle #midi-chip #library-toggle. The
   Library slot opens the LibraryBrowser below (Design pass \xB7 Q2) \u2014 the
   two design efforts converged on that one surface; this block is only
   the surrounding chrome (bar, cluster, popover), not a competing
   saved-item pattern.
   Spec: the "Shared Frame \u2014 Consistency Pass" design document. */

.es-shellbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; min-height: 52px;
  padding: 8px 14px; background: var(--es-bg-raised);
  border-bottom: 1px solid var(--es-border);
}
.es-shellbar .brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
.es-shellbar .brand img { width: 26px; height: 26px; border-radius: 7px; }
.es-shellbar .brand .nm { font-weight: 600; letter-spacing: -0.01em; white-space: nowrap; }
.es-shellbar .brand .k { font-size: var(--es-text-xs); color: var(--es-fg-muted); white-space: nowrap; }
.es-shellbar .mid { flex: 1 1 auto; display: flex; justify-content: center; min-width: 0; }

/* THE global-controls cluster \u2014 same order, every app:
   Display and play \xB7 MIDI \xB7 Library. Wraps (never clips) when the host rail
   is too narrow for all four in one row \u2014 every control stays reachable;
   see .mc-sidebar-header / .topbar for the sidebar-header wrap partner. */
.es-cluster { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex: none; }
.es-cluster .es-btn { display: inline-flex; align-items: center; gap: 7px;
  font-size: var(--es-text-sm); font-weight: 500; white-space: nowrap; cursor: pointer; }
.es-cluster .glyph { font-size: 13px; line-height: 1; }
/* On the narrowest phones the Library chip is its icon and count, so the three stay on one row; its name is still read. */
@media (max-width: 360px) { .es-cluster .lib-word { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }

/* archetype D \u2014 chrome-less canvas gets a floating cluster */
.es-float-bar {
  position: absolute; top: 12px; right: 12px; z-index: 5;
  display: flex; align-items: center; gap: 8px;
  padding: 6px 8px; border-radius: var(--es-radius-md);
  background: color-mix(in oklab, var(--es-bg-raised) 88%, transparent);
  border: 1px solid var(--es-border); box-shadow: var(--es-shadow);
  backdrop-filter: blur(8px);
}

/* MIDI status chip (cluster slot 2) \u2014 LED always rides with the word */
.midi-led { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--es-border-strong); }
.midi-chip[data-state="connected"] .midi-led { background: var(--es-dim-expr); }
.midi-chip[data-state="unavailable"] .midi-led { background: var(--es-danger); }
.midi-chip svg { flex: none; }

/* Library chip counter (cluster slot 4) */
.lib-count-badge { font-family: var(--es-font-mono); font-size: 11px; padding: 0 5px;
  border-radius: 999px; background: var(--es-border); color: var(--es-fg-2); }

/* popover (the MIDI panel's home off the chip) */
.pop-anchor { position: relative; }
.es-popover {
  position: absolute; top: calc(100% + 8px); right: 0; z-index: 50; width: 300px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); box-shadow: 0 14px 40px rgba(28,25,20,0.16);
  padding: var(--es-space-3);
}
[data-theme="dark"] .es-popover { box-shadow: 0 14px 40px rgba(0,0,0,0.5); }
.es-popover .pop-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.es-popover .pop-head .es-eyebrow { flex: 1; }

/* Display and play panel (cluster slot 1) \u2014 a disclosure that opens in
   place under its button. Native radios in fieldsets; every choice is a
   whole-label target, at least the control height, and focus always shows.
   Sized in rem so it grows with the Text size it sets. */
.es-popover.es-prefs {
  box-sizing: border-box; /* the width cap includes padding and border */
  width: min(22rem, calc(100vw - 16px));
  max-height: min(80vh, 40rem); overflow: auto;
  display: flex; flex-direction: column; gap: var(--es-space-3);
}
.es-popover.es-prefs[hidden] { display: none; }
.es-prefs .pop-head { margin-bottom: 0; }
.es-prefs-field { border: 0; margin: 0; padding: 0; min-width: 0; }
.es-prefs-legend {
  padding: 0; margin-bottom: var(--es-space-2);
  font-size: var(--es-text-sm); font-weight: 600; color: var(--es-fg);
}
.es-prefs-choices { display: flex; flex-wrap: wrap; gap: 6px; }
.es-prefs-choice {
  position: relative; display: inline-flex; align-items: center; gap: 6px;
  min-height: var(--es-ctl-h); padding: 0 var(--es-space-3);
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg); color: var(--es-fg);
  font-size: var(--es-text-sm); cursor: pointer;
}
.es-prefs-choice:hover { background: var(--es-bg-sunken); }
/* The radio stays a real, focusable radio; its dot is drawn here so the
   chosen state reads by shape (a filled dot and a thicker border) as well
   as by colour. */
.es-prefs-choice input {
  appearance: none; -webkit-appearance: none; margin: 0; flex: none;
  width: 0.875rem; height: 0.875rem; border-radius: 50%;
  border: 2px solid var(--es-fg-muted); background: transparent;
}
.es-prefs-choice input:checked {
  border-color: var(--es-accent);
  background: radial-gradient(circle, var(--es-accent) 0 45%, transparent 50%);
}
.es-prefs-choice:has(input:checked) {
  border: 2px solid var(--es-accent); padding: 0 calc(var(--es-space-3) - 1px);
  background: var(--es-bg-raised); font-weight: 600;
}
.es-prefs-choice:has(input:focus-visible) { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
@supports selector(:has(*)) { .es-prefs-choice input:focus-visible { outline: none; } }
.es-prefs-hint, .es-prefs-note {
  margin: var(--es-space-2) 0 0; font-size: var(--es-text-xs); line-height: 1.45; color: var(--es-fg-muted);
}
.es-prefs-foot {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--es-space-2);
  border-top: 1px solid var(--es-border-soft); padding-top: var(--es-space-3);
}
.es-prefs-foot .es-prefs-note { margin: 0; flex: 1 1 12rem; }
.es-display-toggle:focus-visible, .es-prefs-reset:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

/* \u2500\u2500 LibraryBrowser (Design pass \xB7 Q2) \u2014 the one library-browser pattern.
   Config-driven; scales by count (facet rail hides below the threshold).
   createLibraryBrowser(el, { items, facets, \u2026 }) in components/library-browser.js */
.lib { flex: 1; min-height: 0; display: grid; grid-template-columns: 232px 1fr; }
.lib.no-facets { grid-template-columns: 1fr; }

.lib-facets { border-right: 1px solid var(--es-border); background: var(--es-bg-raised);
  overflow: auto; padding: 12px 12px 24px; }
.facet-search-hint { font-size: 11px; color: var(--es-fg-muted); margin: 0 2px 10px; line-height: 1.4; }
.facet-group { margin-bottom: 6px; }
.facet-group > summary {
  list-style: none; cursor: pointer; display: flex; align-items: center; gap: 6px;
  font-size: 11px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600;
  color: var(--es-fg-muted); padding: 8px 4px 6px;
}
.facet-group > summary::-webkit-details-marker { display: none; }
.facet-group > summary::before { content: "\u25B8"; font-size: 11px; transition: transform var(--es-motion-fast); color: var(--es-fg-muted); }
.facet-group[open] > summary::before { transform: rotate(90deg); }
.facet-group > summary:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; border-radius: 6px; }
.facet-row {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 5px 8px; border: 0; background: transparent; cursor: pointer;
  border-radius: 7px; text-align: left; color: var(--es-fg-2); font-size: var(--es-text-sm);
}
.facet-row:hover { background: var(--es-bg-sunken); }
.facet-row .box {
  width: 15px; height: 15px; flex: none; border: 1.5px solid var(--es-border-strong);
  border-radius: 4px; display: inline-flex; align-items: center; justify-content: center;
  color: var(--es-bg); font-size: 11px;
}
.facet-row[aria-pressed="true"] .box { background: var(--es-fg); border-color: var(--es-fg); }
.facet-row[aria-pressed="true"] { color: var(--es-fg); font-weight: 500; }
.facet-row .lbl { flex: 1; display: flex; align-items: center; gap: 7px; min-width: 0; }
.facet-row .lbl .nm { overflow-wrap: anywhere; line-height: 1.3; }   /* a facet's name in full, wrapped when long */
.facet-row .cnt { font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted); font-variant-numeric: tabular-nums; }
.facet-row:disabled { opacity: 0.4; cursor: default; }
.facet-row:disabled:hover { background: transparent; }
.facet-row:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; }

.lib-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.lib-toolbar { flex: none; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 12px 16px; border-bottom: 1px solid var(--es-border-soft); }
.lib-title { font-weight: 600; font-size: var(--es-text-lg); letter-spacing: -0.01em; }
.lib-count { font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted);
  font-variant-numeric: tabular-nums; }

.search-wrap { position: relative; flex: 1 1 260px; min-width: 180px; }
.search-input {
  width: 100%; height: 34px; padding: 0 32px 0 32px; border-radius: var(--es-radius-sm);
  border: 1px solid var(--es-border-strong); background: var(--es-bg-sunken); color: var(--es-fg);
  font-family: inherit; font-size: var(--es-text-md);
}
.search-input:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.search-input::-webkit-search-cancel-button { display: none; }
.search-wrap .ico { position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 15px; height: 15px; color: var(--es-fg-muted); pointer-events: none; }
.search-wrap .ico svg { width: 100%; height: 100%; }
.search-wrap .clr { position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 22px; height: 22px; border: 0; background: transparent; color: var(--es-fg-muted);
  cursor: pointer; border-radius: 6px; font-size: 15px; }
.search-wrap .clr:hover { background: var(--es-border); color: var(--es-fg); }
.ac-menu {
  position: absolute; z-index: 40; top: calc(100% + 5px); left: 0; right: 0;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); box-shadow: var(--es-shadow); overflow: hidden; padding: 5px;
}
.ac-sec { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--es-fg-muted);
  font-weight: 600; padding: 8px 10px 4px; }
.ac-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 8px;
  cursor: pointer; font-size: var(--es-text-sm); color: var(--es-fg-2); }
.ac-item .cnt { margin-left: auto; font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted); }
.ac-item.active, .ac-item:hover { background: var(--es-bg-sunken); color: var(--es-fg); }
.ac-item mark { background: var(--es-dim-bend-tint); color: var(--es-fg); border-radius: 3px; padding: 0 1px; }
:root[data-theme="dark"] .ac-item mark { background: color-mix(in oklab, var(--es-dim-bend) 30%, transparent); }

.sort-sel { height: 34px; border-radius: var(--es-radius-sm); border: 1px solid var(--es-border-strong);
  background: var(--es-bg-raised); color: var(--es-fg); font-family: inherit; font-size: var(--es-text-sm);
  padding: 0 8px; cursor: pointer; }
.sort-sel:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }

.front-doors { display: inline-flex; gap: 7px; }
.fd {
  display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px;
  border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised); color: var(--es-fg); font-size: var(--es-text-sm);
  font-weight: 600; cursor: pointer; white-space: nowrap;
}
.fd:hover { background: var(--es-bg-sunken); }
.fd.primary { background: var(--es-fg); color: var(--es-bg); border-color: var(--es-fg); }
.fd.primary:hover { background: var(--es-fg-2); }
.fd[hidden] { display: none; }
.fd:focus-visible { outline: var(--es-focus-ring); outline-offset: 2px; }
.fd svg { width: 15px; height: 15px; }

.chips-row { flex: none; display: flex; flex-wrap: wrap; gap: 7px; align-items: center;
  padding: 10px 16px; border-bottom: 1px solid var(--es-border-soft); }
.chips-row:empty { display: none; }
.fchip {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 6px 3px 10px;
  border-radius: 999px; background: var(--es-bg-sunken); border: 1px solid var(--es-border);
  font-size: var(--es-text-sm); color: var(--es-fg-2);
}
.fchip .k { color: var(--es-fg-muted); font-size: 11px; }
.fchip button { border: 0; background: transparent; color: var(--es-fg-muted); cursor: pointer;
  width: 18px; height: 18px; border-radius: 50%; font-size: 13px; line-height: 1; }
.fchip button:hover { background: var(--es-border); color: var(--es-fg); }
.chips-clear { border: 0; background: transparent; color: var(--es-fg); text-decoration: underline; font-size: var(--es-text-sm);
  cursor: pointer; font-weight: 500; padding: 4px 6px; }
.chips-clear:hover { text-decoration: underline; }

.lib-list { flex: 1 1 auto; overflow: auto; padding: 6px 8px 20px; }
.lib-row {
  display: grid; grid-template-columns: 24px 1fr auto; align-items: center; gap: 12px;
  padding: 9px 10px; border-radius: var(--es-radius-sm); cursor: default;
  border: 1px solid transparent;
}
.lib.no-fav .lib-row { grid-template-columns: 1fr auto; }
.lib-row:hover { background: var(--es-bg-raised); border-color: var(--es-border-soft); }
.lib-row.sel { background: var(--es-bg-raised); border-color: var(--es-accent); box-shadow: inset 4px 0 0 var(--es-accent); }
.row-open { display: block; width: 100%; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.row-open[aria-current="true"] { font-weight: 600; }
.row-open:focus-visible { outline: var(--es-focus-ring); outline-offset: 3px; border-radius: 4px; }
.fav-btn { width: 24px; height: 24px; border: 0; background: transparent; cursor: pointer;
  color: var(--es-border-strong); font-size: 16px; border-radius: 6px; line-height: 1; }
.fav-btn:hover { background: var(--es-bg-sunken); }
.fav-btn[aria-pressed="true"] { color: var(--es-dim-bend); }
.fav-btn:focus-visible { outline: var(--es-focus-ring); outline-offset: 1px; }
.row-main { min-width: 0; }
.row-name { font-size: var(--es-text-md); font-weight: 500; letter-spacing: -0.01em;
  line-height: 1.3; overflow-wrap: anywhere; }   /* names wrap rather than end in an ellipsis */
.row-name input { font: inherit; font-weight: 500; width: 100%; border: 1px solid var(--es-accent);
  border-radius: 6px; padding: 2px 6px; background: var(--es-bg); color: var(--es-fg); }
.row-meta { display: flex; align-items: center; gap: 10px; margin-top: 3px; flex-wrap: wrap; }
.cat-badge { font-size: var(--es-text-xs); font-weight: 600; padding: 1px 8px; border-radius: 999px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border); color: var(--es-fg-2); }
.dims { display: inline-flex; align-items: center; gap: 6px; }
.dim-pip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--es-fg-muted); }
.dim-pip .es-dot { width: 8px; height: 8px; }
.row-tags { display: inline-flex; gap: 5px; flex-wrap: wrap; }
.row-tag { font-size: 11px; color: var(--es-fg-muted); }
.row-tag::before { content: "#"; opacity: 0.5; }
.row-submeta { font-size: 11px; color: var(--es-fg-muted); font-family: var(--es-font-mono);
  font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row-date { font-family: var(--es-font-mono); font-size: 11px; color: var(--es-fg-muted); }
.row-stars { color: var(--es-dim-bend); font-size: 12px; letter-spacing: 1px; }
.row-stars .off { color: var(--es-border-strong); }
.row-right { display: flex; align-items: center; gap: 10px; }
.src-tag { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; font-weight: 600;
  color: var(--es-fg-muted); }
.row-actions { position: relative; }
.kebab { width: 30px; height: 30px; border: 1px solid transparent; background: transparent;
  border-radius: 7px; cursor: pointer; color: var(--es-fg-muted); font-size: 17px; line-height: 1;
  opacity: 0; }
.lib-row:hover .kebab, .kebab[aria-expanded="true"] { opacity: 1; }
.kebab:hover { background: var(--es-bg-sunken); color: var(--es-fg); border-color: var(--es-border); }
.kebab:focus-visible { opacity: 1; outline: var(--es-focus-ring); outline-offset: 1px; }
.menu {
  position: absolute; right: 0; top: calc(100% + 4px); z-index: 30; min-width: 168px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-md); box-shadow: var(--es-shadow); padding: 5px;
}
.menu button { display: flex; align-items: center; gap: 10px; width: 100%; border: 0;
  background: transparent; color: var(--es-fg); font-size: var(--es-text-sm); padding: 8px 10px;
  border-radius: 7px; cursor: pointer; text-align: left; }
.menu button:hover { background: var(--es-bg-sunken); }
.menu button.danger { color: var(--es-danger); }
.menu button.danger:hover { background: color-mix(in oklab, var(--es-danger) 12%, var(--es-bg-raised)); }
.menu .sep { height: 1px; background: var(--es-border-soft); margin: 4px 2px; }
.menu button svg { width: 15px; height: 15px; flex: none; opacity: 0.75; }

.empty { padding: 40px 24px; text-align: center; color: var(--es-fg-muted); max-width: 520px; margin: 0 auto; }
.empty .em-title { font-weight: 700; font-size: 1.125rem; color: var(--es-fg-2); }
.empty p { line-height: 1.5; text-wrap: pretty; }
.suggest {
  margin: 4px 16px 14px; padding: 12px 14px; border: 1px solid var(--es-border);
  border-radius: var(--es-radius-md); background: var(--es-bg-raised);
}
.suggest[hidden] { display: none; }
.suggest .sg-head { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
  font-weight: 600; color: var(--es-fg-muted); margin-bottom: 8px; display: flex; align-items: center; gap: 7px; }
.suggest .sg-items { display: flex; gap: 8px; flex-wrap: wrap; }
.sg-item { display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px; border-radius: 999px;
  border: 1px solid var(--es-border-strong); background: var(--es-bg); font-size: var(--es-text-sm);
  cursor: pointer; color: var(--es-fg-2); }
.sg-item:hover { background: var(--es-bg-sunken); color: var(--es-fg); }
.sg-item .es-dot { width: 8px; height: 8px; }

/* \u2500\u2500 Toast \u2014 the ONE destructive-action idiom (Design pass \xB7 Q4).
   toast(text, { undo }) in components/toast.js */
.toasts { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 90; width: max-content; max-width: calc(100vw - 24px); /* not the half screen a centred box would shrink to */
  display: flex; flex-direction: column; gap: 8px; align-items: center; font-family: var(--es-font-sans); } /* on <body>, whose own font may be the browser's */
:root:has(.mtf-foot) .toasts { bottom: 64px; } /* above the frame's foot, which goes on speaking */
.toast button { font-family: inherit; }
.toast {
  display: flex; align-items: center; gap: 14px; padding: 10px 12px 10px 15px;
  background: var(--es-fg); color: var(--es-bg); border-radius: var(--es-radius-sm);
  box-shadow: 0 10px 30px rgba(28,25,20,0.22); font-size: var(--es-text-sm); max-width: 460px;
  animation: toast-in var(--es-motion-base);
}
@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.toast .undo { border: 1px solid color-mix(in oklab, var(--es-bg) 45%, transparent); background: transparent;
  color: var(--es-bg); font-weight: 600; font-size: var(--es-text-sm); padding: 5px 12px;
  border-radius: 7px; cursor: pointer; }
.toast .undo:hover { background: color-mix(in oklab, var(--es-bg) 18%, transparent); }
.toast .x { border: 0; background: transparent; color: color-mix(in oklab, var(--es-bg) 80%, transparent);
  cursor: pointer; font-size: 15px; width: 24px; height: 24px; border-radius: 5px; }
.toast .x:hover { color: var(--es-bg); }
@media (pointer: coarse) { .toast .undo { min-height: 44px; } .toast .x { width: 44px; height: 44px; } }
.toast .ttext b { font-weight: 600; }

/* LibraryBrowser \xB7 compact \u2014 narrow rails (Serpe/MIDIcurator sidebars):
   single column; facets collapse into a bar above the list. */
.lib.compact { display: block; overflow: auto; flex: none; max-height: 480px; min-height: 0; }
.lib.compact .lib-main { height: auto; }
.lib.compact .lib-toolbar { padding: 8px 4px; gap: 7px; }
.lib.compact .lib-title { font-size: var(--es-text-md); }
.lib.compact .search-wrap { flex: 1 1 140px; min-width: 120px; }
.lib.compact .lib-list { overflow: visible; padding: 4px 0 8px; }
.lib.compact .lib-row { grid-template-columns: 1fr auto; gap: 8px; padding: 6px 8px; }
.lib.compact.no-fav .lib-row { grid-template-columns: 1fr auto; }
.lib.compact .kebab { opacity: 1; width: 26px; height: 26px; font-size: 15px; }
@media (pointer: coarse) {
  .facet-row, .facet-group > summary, .row-open, .menu button, .fd, .sort-sel, .search-input, .chips-clear, .sg-item { min-height: 44px; }
  .row-open { display: flex; align-items: center; }
  .lib .kebab, .lib.compact .kebab, .fav-btn, .fchip button, .search-wrap .clr { width: 44px; height: 44px; opacity: 1; }
  .lib .lib-row { padding-block: 4px; }
}
.lib.compact .chips-row { padding: 6px 2px; }
.lib-filters { border: 1px solid var(--es-border); border-radius: var(--es-radius-sm);
  background: var(--es-bg-raised); margin-bottom: 8px; }
.lib-filters > summary {
  list-style: none; cursor: pointer; padding: 8px 12px; font-size: 11px;
  letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--es-fg-muted);
  display: flex; align-items: center; gap: 6px;
}
.lib-filters > summary::-webkit-details-marker { display: none; }
.lib-filters > summary::before { content: "\u25B8"; font-size: 11px; transition: transform var(--es-motion-fast); }
.lib-filters[open] > summary::before { transform: rotate(90deg); }
.lib-filters > summary:focus-visible { outline: var(--es-focus-ring); outline-offset: -2px; border-radius: 6px; }
.lib-filters-body { padding: 2px 10px 10px; }
.lib-filters-body .facet-search-hint { display: none; }

/* \u2500\u2500 Tabs \u2014 the ONE tab idiom (components/tabs.js) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Pill tabs from Vane: a sunken well, the chosen tab raised. The classes also work
   on a page's own tablist (PitchFold). .es-tabs-bar: a bar along the bottom of a
   phone's window. */
.es-tabs {
  display: inline-flex; gap: 4px; box-sizing: border-box; max-width: 100%; padding: 4px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border); border-radius: 22px;
}
.es-tabs-wrap { flex-wrap: wrap; } /* createTabs asks for it; in PitchFold's one-line header it would stack the tabs in a column */
.es-tab {
  flex: 0 1 auto; min-height: var(--es-ctl-h); margin: 0; padding: 0 16px; border: 0; border-radius: 999px; background: transparent;
  color: var(--es-fg-2); font: 600 14px/1.2 var(--es-font-sans); cursor: pointer; transition: background var(--es-motion-fast);
}
.es-tab:hover { color: var(--es-fg); }
.es-tab[aria-selected="true"] { background: var(--es-bg-raised); color: var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .1), inset 0 0 0 1px var(--es-border-strong); }
.es-tab:disabled { color: var(--es-fg-faint); cursor: default; }
.es-tab:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
@media (max-width: 860px) {
  :root { --es-tabs-bar-h: calc(61px + env(safe-area-inset-bottom, 0px)); }
  .es-tabs-bar {
    position: fixed; z-index: 18; left: 0; right: 0; bottom: 0; flex-wrap: nowrap; height: var(--es-tabs-bar-h);
    padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px)); border-width: 1px 0 0; border-radius: 0; background: var(--es-bg-raised);
  }
  .es-tabs-bar .es-tab { flex: 1 1 0; min-width: 0; min-height: 44px; padding: 0 6px; }
  .es-tabs-bar .es-tab[aria-selected="true"] { background: var(--es-bg-sunken); }
  /* the page ends above the bar and scrolls focused controls clear of it (WCAG 2.2, 2.4.11) */
  :root:has(.es-tabs-bar:not([hidden])) { scroll-padding-bottom: calc(var(--es-tabs-bar-h) + 12px); }
  :root:has(.mtf-foot):has(.es-tabs-bar:not([hidden])) { scroll-padding-bottom: calc(var(--es-tabs-bar-h) + 68px); }
  :root:has(.es-tabs-bar:not([hidden])) body { padding-bottom: var(--es-tabs-bar-h); }
  .mtf:has(.es-tabs-bar:not([hidden])) .mtf-foot { bottom: var(--es-tabs-bar-h); }
}

/* \u2500\u2500 Segmented strip (components/segmented.js), Vane's .seg: real radio buttons on
   a sunken well, the chosen one raised. */
.es-seg-field { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-width: 0; max-width: 100%; }
.es-seg-label { font-size: 13px; font-weight: 600; color: var(--es-fg-2); }
.es-seg {
  display: inline-flex; flex-wrap: wrap; gap: 3px; box-sizing: border-box; min-width: 0; max-width: 100%; padding: 3px;
  background: var(--es-bg-sunken); border: 1px solid var(--es-border-soft); border-radius: var(--es-radius-md);
}
/* One row (oneRow): slides sideways where its choices don't fit, and fades at the end that has more. */
.es-seg.es-one-row { position: relative; flex-wrap: nowrap; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; }
.es-seg.es-one-row::-webkit-scrollbar { display: none; }
.es-one-row > .es-seg-item { flex: none; }
.es-one-row .es-seg-face { white-space: nowrap; }
.es-one-row .es-seg-item input:focus-visible + .es-seg-face { outline-offset: -2px; }
.es-one-row[data-more="right"] { -webkit-mask-image: linear-gradient(to left, transparent, #000 28px); mask-image: linear-gradient(to left, transparent, #000 28px); }
.es-one-row[data-more="left"] { -webkit-mask-image: linear-gradient(to right, transparent, #000 28px); mask-image: linear-gradient(to right, transparent, #000 28px); }
.es-one-row[data-more="both"] { -webkit-mask-image: linear-gradient(to right, transparent, #000 28px calc(100% - 28px), transparent); mask-image: linear-gradient(to right, transparent, #000 28px calc(100% - 28px), transparent); }
.es-seg-item { position: relative; display: inline-flex; cursor: pointer; }
.es-seg-item input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
.es-seg-face {
  display: inline-flex; align-items: center; justify-content: center; min-height: var(--es-ctl-h); padding: 0 12px; border-radius: 10px;
  font: 600 13px/1.2 var(--es-font-sans); color: var(--es-fg-2);
}
@media (pointer: coarse) { .es-seg .es-seg-face { box-sizing: border-box; min-width: 44px; } } /* a short word like \xB1 1 is still a finger wide */
.es-seg-item:hover .es-seg-face { color: var(--es-fg); }
.es-seg-item input:checked + .es-seg-face { background: var(--es-bg-raised); color: var(--es-fg); box-shadow: 0 1px 3px rgba(0, 0, 0, .08), inset 0 0 0 1px var(--es-border-strong); }
.es-seg-item input:focus-visible + .es-seg-face { outline: var(--es-focus-ring); outline-offset: 1px; }
.es-seg-item input:disabled + .es-seg-face { color: var(--es-fg-faint); }
.es-seg-item input:disabled:checked + .es-seg-face { box-shadow: inset 0 0 0 1px var(--es-border); }
.es-seg-item:has(input:disabled) { cursor: default; }

/* \u2500\u2500 Title pill (components/title-pill.js), Vane's preset pill: \u2039 name \u25CF \u203A \u2500\u2500 */
.es-title {
  display: inline-flex; align-items: center; gap: 2px; box-sizing: border-box; min-width: 0; max-width: 100%; padding: 3px 4px;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: 26px; color: var(--es-fg);
}
.es-title-arrow {
  display: inline-grid; place-items: center; flex: none; width: var(--es-ctl-h); height: var(--es-ctl-h); margin: 0; padding: 0;
  border: 0; border-radius: 50%; background: transparent; color: var(--es-fg-2); font: 400 20px/1 var(--es-font-sans); cursor: pointer;
}
.es-title-arrow:hover:not(:disabled), .es-title-open:hover:not(:disabled) { background: var(--es-bg-sunken); color: var(--es-fg); }
.es-title-arrow:disabled { color: var(--es-fg-faint); cursor: default; }
.es-title-name { display: flex; align-items: center; justify-content: center; gap: 7px; padding: 0 8px; font: 700 16px/1.25 var(--es-font-sans); letter-spacing: -.01em; text-align: center; }
.es-title .es-title-name { min-width: 8rem; }
.es-title-text { min-width: 0; overflow-wrap: anywhere; }
.es-title-open { display: inline-flex; align-items: center; gap: 7px; min-width: 0; min-height: var(--es-ctl-h); margin: 0; padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; }
.es-title-open:disabled { color: var(--es-fg-faint); cursor: default; }
.es-title.es-disabled .es-title-name { color: var(--es-fg-faint); }
.es-title-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--es-accent); }
.es-title-arrow:focus-visible, .es-title-open:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

/* \u2500\u2500 Pill toggle (components/toggle.js): ink when on, its state a word in its name \u2500\u2500 */
.es-toggle {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: var(--es-ctl-h); max-width: 100%; margin: 0; padding: 4px 14px;
  border: 1px solid var(--es-border-strong); border-radius: 999px; background: var(--es-bg-raised); color: var(--es-fg-2);
  font: 600 14px/1.2 var(--es-font-sans); text-align: left; cursor: pointer; transition: background var(--es-motion-fast), color var(--es-motion-fast);
}
.es-toggle:hover:not(:disabled) { background: var(--es-bg-sunken); color: var(--es-fg); }
.es-toggle-state { font: 500 12px/1.2 var(--es-font-mono); }
.es-toggle[aria-pressed="true"] { background: var(--es-fg); border-color: var(--es-fg); color: var(--es-bg-raised); }
.es-toggle[aria-pressed="true"]:hover:not(:disabled) { background: var(--es-fg-2); color: var(--es-bg-raised); }
.es-toggle:disabled { background: transparent; border-color: var(--es-border); color: var(--es-fg-faint); cursor: default; }
.es-toggle[aria-pressed="true"]:disabled { background: var(--es-bg-sunken); }
.es-toggle:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }

/* \u2500\u2500 Meter (components/meter.js), from Vane's. It shows and never takes a touch, so it
   has no thumb and no control's edge. The dot keeps the dimension's own colour; the bar
   is a thin stroke on a sunken track, so it takes the darker ink (3:1, checked by
   tools/contrast-audit.mjs). .es-meters: a group, two abreast where there is room. */
.es-meters { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: 8px 24px; }
.es-meter { display: grid; grid-template-columns: 84px minmax(0, 1fr) auto auto; gap: 8px; align-items: center; min-width: 0; font: 400 12px/1.4 var(--es-font-sans); color: var(--es-fg-2); }
.es-meter-name { display: flex; align-items: center; gap: 7px; min-width: 0; font-weight: 600; color: var(--es-fg); }
.es-meter-label { min-width: 0; overflow-wrap: anywhere; }
.es-meter-dot { flex: none; width: 9px; height: 9px; border-radius: 50%; background: var(--es-meter-dot, var(--es-fg-muted)); }
.es-meter-bar { position: relative; height: 8px; border-radius: 999px; background: var(--es-bg-sunken); box-shadow: inset 0 0 0 1px var(--es-border); overflow: hidden; }
.es-meter-fill { position: absolute; top: 0; bottom: 0; background: var(--es-meter-ink, var(--es-fg-muted)); transition: left .04s linear, width .04s linear; }
.es-meter-centre { position: absolute; top: 0; bottom: 0; width: 2px; transform: translateX(-50%); background: var(--es-fg-muted); }
.es-meter-target { position: absolute; top: 0; bottom: 0; width: 3px; transform: translateX(-50%); background: var(--es-fg); box-shadow: 0 0 0 1px var(--es-bg-raised); }
.es-meter-value, .es-meter-cc { font-family: var(--es-font-mono); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: right; }
.es-meter-value { color: var(--es-fg); }
.es-meter .es-meter-cc { min-width: 5ch; text-align: left; color: var(--es-fg-muted); } /* its place is kept without a CC, so the bars line up */
@media (prefers-reduced-motion: reduce) { .es-meter-fill { transition: none; } } /* it steps */

/* \u2500\u2500 Ribbons (components/ribbons.js), from Swoop's playing surface on paper and ink. They share the width, 44 px each
   at the least, and never scroll. Swoop's own curves and colours come from its page, through .es-ribbon-look. */
.es-ribbons { font-family: var(--es-font-sans); color: var(--es-fg); }
.es-ribbons-board {
  display: grid; grid-template: auto minmax(0, 1fr) / repeat(var(--es-ribbons-n, 1), minmax(44px, 1fr)); gap: 0 clamp(4px, 1.2vw, 8px); height: var(--es-ribbons-h, 340px);
  user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-ribbon { position: relative; display: flex; flex-direction: column; box-sizing: border-box; border: 1.5px solid var(--es-fg-2); border-radius: var(--es-radius-md); background: var(--es-bg); }
.es-ribbons-board .es-ribbon { min-width: 44px; display: grid; grid-row: span 2; grid-template: subgrid / minmax(0, 1fr); } /* heads as tall as the tallest, so the notes stay level */
.es-ribbon.es-aside { border-style: dashed; }
.es-ribbon:has(.es-ribbon-finger) { z-index: 1; } /* what it reads may be wider than the ribbon */
.es-ribbon-head {
  display: flex; flex-wrap: wrap; align-items: baseline; align-content: center; justify-content: space-between; gap: 0 8px; box-sizing: border-box; width: 100%; min-height: 44px; margin: 0; padding: 4px min(12px, 5%); container-type: inline-size;
  border: 0; border-bottom: 1px solid var(--es-border); border-radius: calc(var(--es-radius-md) - 1.5px) calc(var(--es-radius-md) - 1.5px) 0 0; background: var(--es-bg-raised); color: inherit; font-family: inherit; text-align: left;
}
button.es-ribbon-head { cursor: pointer; }
button.es-ribbon-head:hover { background: var(--es-bg-sunken); }
button.es-ribbon-head:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-ribbon-name, .es-ribbon-set { min-width: 0; max-width: 100%; overflow-wrap: anywhere; line-height: 1.2; } /* a name wraps, and is never cut */
.es-ribbon-name { font-size: 14px; font-weight: 700; }
.es-ribbon-set { font-size: 12px; color: var(--es-fg-muted); }
.es-ribbon-surface { container-type: inline-size; position: relative; flex: 1; min-height: 0; border-radius: 0 0 calc(var(--es-radius-md) - 1.5px) calc(var(--es-radius-md) - 1.5px); touch-action: none; cursor: ns-resize; }
.es-ribbon-surface:focus { outline: none; }
.es-ribbons .es-ribbon-surface.es-by-keys:focus { outline: var(--es-focus-ring); outline-offset: -4px; } /* inside, so a neighbour never covers it */
.es-ribbon-back { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.es-ribbon-thread path { fill: none; stroke: var(--es-fg-muted); stroke-width: 2; }
.es-ribbon-tick { position: absolute; left: 0; right: 0; transform: translateY(-50%); background: color-mix(in srgb, var(--es-fg) 7%, transparent); pointer-events: none; }
.es-ribbon-tick::after { content: ""; position: absolute; left: 14%; right: 14%; top: 50%; height: 1.5px; transform: translateY(-50%); background: var(--es-fg-muted); }
.es-ribbon-tick.es-tonic::after { left: 6%; right: 6%; height: 2.5px; background: var(--es-fg); }
.es-ribbon-pill {
  position: absolute; z-index: 1; left: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; gap: 2px; box-sizing: border-box; height: 22px; padding: 0 8px;
  border: 1px solid var(--es-fg-2); border-radius: 999px; background: var(--es-bg-raised); color: var(--es-fg); font-size: 13px; line-height: 1; white-space: nowrap; pointer-events: none;
}
.es-ribbon-pill b { font-weight: 650; }
.es-ribbon-pill small { font: 500 11px var(--es-font-mono); color: var(--es-fg-muted); }
.es-ribbon-pill.es-chosen { outline: 2px solid var(--es-accent); outline-offset: 1px; }
.es-ribbon-tick.es-chosen::after { height: 3px; background: var(--es-accent); }
.es-ribbon-tick:is(.es-held, .es-ghost)::after { height: 3px; background: var(--es-accent); }
.es-ribbon-pill:is(.es-held, .es-ghost) { border-color: var(--es-accent); background: var(--es-accent); color: var(--es-accent-fg); }
.es-ribbon-pill:is(.es-held, .es-ghost) small { color: inherit; }
.es-ribbon-more { position: absolute; z-index: 1; left: 50%; transform: translateX(-50%); padding: 1px 6px; border-radius: 999px; background: var(--es-bg); font-size: 11px; font-weight: 600; white-space: nowrap; color: var(--es-fg-muted); pointer-events: none; }
.es-ribbon-more.es-up { top: 3px; }
.es-ribbon-more.es-down { bottom: 3px; }
.es-ribbon-finger { position: absolute; z-index: 2; box-sizing: border-box; width: 26px; height: 26px; border: 3px solid var(--es-bg-raised); border-radius: 50%; transform: translate(-50%, -50%); background: var(--es-accent); box-shadow: 0 0 0 1.5px var(--es-accent); pointer-events: none; }
.es-ribbon-finger.es-quiet { opacity: .42; }
.es-ribbon-read { position: absolute; z-index: 3; left: 50%; transform: translate(-50%, calc(-100% - 20px)); padding: 2px 7px; border-radius: 8px; background: var(--es-fg); color: var(--es-bg-raised); font: 600 12px/1.4 var(--es-font-mono); white-space: nowrap; pointer-events: none; }
@container (max-width: 90px) {
  .es-ribbon-name, .es-ribbon-set { width: 100%; text-align: center; }
  .es-ribbon-name { font-size: 12px; }
  .es-ribbon-set { font-size: 11px; }
  .es-ribbon-pill { padding: 0 5px; }
  .es-steps .es-ribbon-pill small { display: none; } /* a step's sign says it already */
}
/* one slider a ribbon, under the board: lined up with the ribbons where they are wide enough, wrapped where not */
.es-ribbons-stability { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 8px clamp(4px, 1.2vw, 8px); margin-top: 12px; }
.es-ribbons-stability > * { padding-inline: 8px; }
.es-ribbons-stability .es-slider-top { flex-wrap: wrap; row-gap: 2px; } /* a narrow one puts its value under its name, instead of breaking "stability" */

/* \u2500\u2500 .es-sr-only \u2014 visually hidden, still in the accessibility tree \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   For the page's structural heading when the visible design has no room for
   one (WCAG 1.3.1 / axe \`page-has-heading-one\`). NOT \`display:none\` and NOT
   \`visibility:hidden\` \u2014 both remove the element from the a11y tree, which is
   the opposite of the point. The clip+1px technique keeps it announced.
   Paired with a landmark (\`<header class="es-sr-only"><h1>\u2026\`) so the heading
   itself doesn't then land outside any landmark (axe \`region\`). */
.es-sr-only{
  position:absolute;width:1px;height:1px;padding:0;margin:-1px;
  overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);
  white-space:nowrap;border:0;
}

/* Piano roll's notes as text (components/piano-roll.js): a quiet disclosure
   under the roll. The summary is a real control, so it keeps the suite's
   touch-target height. */
.es-piano-roll-notes { margin-top: 4px; font-size: var(--es-text-sm); color: var(--es-fg-muted); }
.es-piano-roll-notes > summary {
  cursor: pointer; min-height: var(--es-touch-target);
  display: flex; align-items: center; gap: 4px; width: max-content;
}
.es-piano-roll-notes > summary:focus-visible, .es-piano-roll-list:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.es-piano-roll-list { margin: 0; padding-left: 1.5em; max-height: 12em; overflow: auto; }
/* What each note does: the switch and the key. The marks are the canvas's own
   (drawPart): solid, solid with a flag, hatched and outlined, an empty outline. */
.es-piano-roll-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-bottom: 8px; }
.es-piano-roll-key { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; font: 400 12px/1.4 var(--es-font-sans); color: var(--es-fg-2); }
.es-piano-roll-key > li { display: inline-flex; align-items: center; gap: 6px; }
.es-piano-roll-mark { flex: none; box-sizing: border-box; width: 24px; height: 10px; background: var(--es-fg-2); }
.es-piano-roll-mark[data-role="root"] { background: linear-gradient(to right, var(--es-accent) 4px, transparent 4px 5.5px, var(--es-fg) 5.5px); }
.es-piano-roll-mark[data-role="nct"] { border: 1.5px solid var(--es-accent); background: repeating-linear-gradient(135deg, var(--es-accent) 0 1px, transparent 1px 3px); }
.es-piano-roll-mark[data-role="none"] { border: 1.5px solid var(--es-fg-2); background: none; }

/* \u2500\u2500 Chord pads (components/chord-pads.js), from Swoop's chart: a well of pads of one
   size, each as wide as the longest chord needs; the chosen one is ink. The grid's
   own font is the chord's, so its ch measures the chord; the rest is the key and the edges. */
.es-chords {
  display: grid; grid-auto-rows: 1fr; gap: 6px; padding: 6px; border: 1px solid var(--es-border-soft); border-radius: var(--es-radius-md); background: var(--es-bg-sunken);
  font: 700 22px/1.1 var(--es-font-mono); grid-template-columns: repeat(auto-fit, minmax(min(100%, calc((var(--es-chords-ch, 5) + .5) * 1ch + var(--es-chords-rest, 79px))), 1fr));
}
.es-chords-plain { --es-chords-rest: 31px; } /* no digits, no room kept for them */
.es-chords > .es-chord {
  display: flex; align-items: center; gap: 12px; box-sizing: border-box; min-width: 44px; min-height: 64px; margin: 0; padding: 6px 16px 6px 12px;
  border: 1.5px solid var(--es-border-strong); border-radius: var(--es-radius-md); background: var(--es-bg-raised); color: var(--es-fg);
  font: inherit; letter-spacing: -.01em; text-align: left; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.es-chord:hover:not(:disabled) { background: var(--es-bg); }
.es-chord-key { flex: none; display: grid; place-items: center; box-sizing: border-box; width: 36px; height: 36px; border: 1.5px solid var(--es-border-strong); border-radius: 50%; font-size: 18px; line-height: 1; color: var(--es-fg-2); }
.es-chord-name { min-width: 0; overflow-wrap: anywhere; }
.es-chord-detail { display: block; margin-top: 3px; font-size: 13px; font-weight: 400; color: var(--es-fg-2); }
.es-chord-detail[hidden] { display: none; }
.es-chord[aria-pressed="true"] .es-chord-detail { color: inherit; }
.es-chords > .es-chord[aria-pressed="true"] { background: var(--es-fg); border-color: var(--es-fg); color: var(--es-bg-raised); }
.es-chord[aria-pressed="true"] .es-chord-key { border-color: currentColor; color: inherit; }
.es-chord:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); position: relative; z-index: 1; } /* over its neighbours */
.es-chords > .es-chord:disabled { background: transparent; border-color: var(--es-border); color: var(--es-fg-faint); cursor: default; }
.es-chord:disabled .es-chord-key { border-color: var(--es-border); color: inherit; }

/* \u2500\u2500 Transport \u2014 the suite's one playback control (components/transport.js) \u2500\u2500
   DrawnQurve's direction-and-play segments: ink-filled lit segment, a dot
   that is green while playing and muted otherwise. The state is never the
   dot alone: a visible word sits beside it and each segment's name says it.
   Segments keep the touch-target height on coarse pointers. */
.es-transport {
  display: inline-flex; flex-wrap: wrap; align-items: center;
  gap: var(--es-space-2); font-size: var(--es-text-sm); color: var(--es-fg);
}
.es-transport-seg {
  display: inline-flex; border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-sm); overflow: hidden; background: var(--es-bg-raised);
}
.es-transport-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center;
  min-width: 36px; min-height: var(--es-ctl-h); padding: 0 10px;
  border: none; background: transparent; color: var(--es-fg-muted);
  cursor: pointer; font: inherit;
}
.es-transport-btn + .es-transport-btn { border-left: 1px solid var(--es-border-strong); }
.es-transport-btn:hover { background: var(--es-bg-sunken); color: var(--es-fg); }
.es-transport-btn.es-active { background: var(--es-fg); color: var(--es-bg-raised); }
.es-transport-btn:focus-visible { outline: var(--es-focus-ring); outline-offset: -3px; }
.es-transport-dot {
  display: none; position: absolute; right: 2px; bottom: 2px;
  width: 9px; height: 9px; border-radius: 50%;
  border: 1.5px solid var(--es-bg-raised);
  background: var(--es-playing-off, oklch(78% 0.05 60));
}
.es-transport-btn.es-active .es-transport-dot { display: block; }
.es-transport[data-status="playing"] .es-transport-dot {
  background: var(--es-playing, oklch(78% 0.15 140));
}
.es-transport-word { min-width: 4.5em; color: var(--es-fg-muted); }
.es-transport[data-status="playing"] .es-transport-word { color: var(--es-fg); }
.es-transport-clock, .es-transport-loop, .es-transport-tempo {
  display: inline-flex; align-items: center; gap: var(--es-space-1);
}
.es-transport-tempo input { width: 4.5em; }
.es-transport-length { width: 9em; accent-color: var(--es-accent); }
.es-transport-loop output { min-width: 4.5em; }
.es-transport [hidden] { display: none; }
@media (pointer: coarse) {
  .es-transport-btn { min-width: var(--es-touch-target); min-height: var(--es-touch-target); }
}
.es-transport-pos { min-width: 8.5em; color: var(--es-fg-2); }

/* \u2500\u2500 PresetBrowser (2026-12-24, LIBRARY_SPEC \xA713) \u2014 the one way to choose a sound.
   Finding as the library browser does, choosing by playing as Vane does.
   createPresetBrowser(el, { presets, \u2026 }) in components/preset-browser.js.
   Only tokens here: a piece keeps its look by setting the --es-* it overrides. */
.pb { display: flex; flex-direction: column; gap: 8px; min-height: 0; color: var(--es-fg); font-size: var(--es-text-sm); }
.pb-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.pb-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pb-title { font-weight: 600; font-size: var(--es-text-md); }
.pb-count, .pb-n { font-family: var(--es-font-mono); font-variant-numeric: tabular-nums; color: var(--es-fg-muted); font-size: var(--es-text-xs); }
.pb-search { position: relative; flex: 1 1 12rem; min-width: 0; }
.pb-q, .pb-sort, .pb-tagin, .pb-newset-name {
  font: inherit; color: var(--es-fg); background: var(--es-bg-sunken); border: 1px solid var(--es-border-strong);
  border-radius: var(--es-radius-sm); min-height: var(--es-ctl-h); padding: 4px 10px; }
.pb-q { width: 100%; box-sizing: border-box; }
.pb-ac { position: absolute; z-index: 5; left: 0; right: 0; top: calc(100% + 4px); margin: 0; padding: 4px; list-style: none;
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-sm); box-shadow: var(--es-shadow); }
.pb-ac li { display: flex; gap: 8px; align-items: baseline; padding: 6px 8px; border-radius: 6px; cursor: pointer; }
.pb-ac li.active, .pb-ac li:hover { background: var(--es-bg-sunken); }
.pb-ac .pb-k { color: var(--es-fg-muted); font-size: var(--es-text-xs); flex: 1; }
.pb-btn, .pb-set, .pb-val, .pb-qp, .pb-r {
  font: inherit; color: var(--es-fg); background: var(--es-bg-raised); border: 1px solid var(--es-border-strong);
  border-radius: 999px; min-height: var(--es-ctl-h); padding: 2px 12px; cursor: pointer; }
.pb-btn.quiet { border-color: transparent; background: transparent; }
.pb-set[aria-pressed="true"], .pb-val[aria-pressed="true"] { background: var(--es-accent); color: var(--es-accent-fg); border-color: var(--es-accent); }
.pb-set[aria-pressed="true"] .pb-n, .pb-val[aria-pressed="true"] .pb-n { color: inherit; }
.pb-val:disabled { color: var(--es-fg-faint); cursor: default; }
.pb-sets, .pb-chips, .pb-qrow, .pb-vals, .pb-rate, .pb-inset, .pb-words, .pb-newset { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.pb-glabel { font-size: 11px; letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--es-fg-muted); margin-right: 4px; }
.pb-filters > summary { cursor: pointer; font-weight: 600; padding: 4px 2px; }
.pb-rail { display: grid; gap: 10px; padding: 8px 2px; }
.pb-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 4px 2px 10px; border-radius: 999px; background: var(--es-bg-sunken); border: 1px solid var(--es-border); }
.pb-chip .pb-k { color: var(--es-fg-muted); }
.pb-chip button { font: inherit; border: 0; background: transparent; color: var(--es-fg); cursor: pointer; min-width: 24px; min-height: 24px; border-radius: 999px; }
.pb-qp[aria-current="true"] { border-color: var(--es-accent); }
.pb-list { list-style: none; margin: 0; padding: 4px; overflow: auto; flex: 1 1 auto; min-height: 8rem;
  border: 1px solid var(--es-border); border-radius: var(--es-radius-sm); background: var(--es-bg); }
.pb-row { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 8px 10px; border-radius: var(--es-radius-sm); border: 1px solid transparent; cursor: pointer; }
.pb-row:hover { background: var(--es-bg-raised); }
.pb-row.active { border-color: var(--es-border-strong); background: var(--es-bg-raised); }
.pb-list:focus-visible .pb-row.active { outline: var(--es-focus-ring); outline-offset: -2px; }
.pb-row.cur { border-color: var(--es-accent); }
.pb-grp { display: block; }
.pb-grp + .pb-grp { margin-top: 6px; }
@media (pointer: coarse) { .pb summary { min-height: 44px; display: flex; align-items: center; } }
.pb-ghead { position: sticky; top: -4px; z-index: 1; padding: 6px 10px 4px; background: var(--es-bg); font-size: 11px; letter-spacing: 0.13em;
  text-transform: uppercase; font-weight: 700; color: var(--es-fg-muted); border-bottom: 1px solid var(--es-border); }
.pb-sub { list-style: none; margin: 0; padding: 0; }
.pb-name { font-weight: 500; font-size: var(--es-text-md); overflow-wrap: anywhere; }
.pb-name mark { background: color-mix(in srgb, var(--es-dim-bend) 32%, transparent); color: inherit; border-radius: 3px; }
.pb-fav, .pb-stars, .pb-r.on, .pb-star.on { color: var(--es-dim-bend); }
.pb-fav { margin-right: 4px; }
.pb-stars { grid-row: 1; grid-column: 2; letter-spacing: 1px; font-size: 12px; }
.pb-stars .off { color: var(--es-border-strong); }
.pb-facts { grid-column: 1 / -1; color: var(--es-fg-muted); font-size: var(--es-text-xs); }
.pb-tags { grid-column: 1 / -1; display: flex; gap: 4px; flex-wrap: wrap; }
.pb-tag { display: inline-flex; align-items: center; gap: 2px; font-size: var(--es-text-xs); padding: 0 8px; border-radius: 999px; background: var(--es-bg-sunken); color: var(--es-fg-2); }
.pb-tag button { border: 0; background: transparent; color: inherit; cursor: pointer; min-width: 24px; min-height: 24px; }
.pb-edited { font-size: var(--es-text-xs); color: var(--es-danger); font-weight: 600; }
.pb-empty { padding: 16px; color: var(--es-fg-muted); }
.pb-now { border-top: 1px solid var(--es-border); padding-top: 8px; display: grid; gap: 6px; }
.pb-now-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pb-now-name { font-weight: 600; font-size: var(--es-text-md); }
.pb-now-facts, .pb-hint { margin: 0; color: var(--es-fg-muted); }
.pb-r { min-width: var(--es-ctl-h); padding: 0; color: var(--es-border-strong); }
.pb-terms { margin: 0; display: grid; gap: 4px; }
.pb-terms dt { font-weight: 600; display: inline; }
.pb-terms dd { display: inline; margin: 0 0 0 6px; color: var(--es-fg-2); }
.pb-comparing .pb-now-name::after { content: " (hearing the one before)"; color: var(--es-fg-muted); font-weight: 400; }
.pb :is(button, input, select, summary):focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
.pb-list:focus-visible { outline: var(--es-focus-ring); outline-offset: var(--es-focus-offset); }
@media (pointer: coarse) { .pb-btn, .pb-set, .pb-val, .pb-qp, .pb-r, .pb-q { min-height: var(--es-touch-target); } }
`,mn={"chord-dictionary":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <rect x="232" y="200" width="560" height="624" rx="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <line x1="312" y1="640" x2="712" y2="640" stroke="#ddd6ca" stroke-width="14"/>
  <line x1="312" y1="720" x2="600" y2="720" stroke="#ddd6ca" stroke-width="14"/>
  <text x="512" y="500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="300" fill="#2d2b27">C<tspan fill="#7a4cff">\u2206</tspan></text>
</svg>`,consort:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <line x1="200" y1="512" x2="420" y2="512" stroke="#2d2b27" stroke-width="34" stroke-linecap="round"/>
  <g fill="none" stroke-width="30" stroke-linecap="round">
    <path d="M 420 512 C 520 512 520 300 620 300 L 790 300" stroke="#c39529" stroke-width="38"/>
    <path d="M 420 512 C 520 512 520 442 620 442 L 790 442" stroke="#2d2b27"/>
    <path d="M 420 512 C 520 512 520 582 620 582 L 790 582" stroke="#2d2b27"/>
    <path d="M 420 512 C 520 512 520 724 620 724 L 790 724" stroke="#2d2b27"/>
  </g>
  <circle cx="420" cy="512" r="40" fill="#2d2b27" stroke="#2d2b27" stroke-width="0"/>
  <circle cx="800" cy="300" r="56" fill="#c39529" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="442" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="582" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="724" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,cushion:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <!-- Cushion: a cushion, and the room's reflections rising from it, fading as they come later (the MTILT Suite
       icon family: paper tile, ink outline, the suite's colours; render with the suite's render-icon.swift) -->
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <line x1="236" y1="372" x2="236" y2="186" stroke="#2f66a5" stroke-opacity="1.00" stroke-width="20" stroke-linecap="round"/>
  <line x1="282" y1="372" x2="282" y2="216" stroke="#2f66a5" stroke-opacity="0.96" stroke-width="20" stroke-linecap="round"/>
  <line x1="318" y1="372" x2="318" y2="222" stroke="#2f66a5" stroke-opacity="0.92" stroke-width="20" stroke-linecap="round"/>
  <line x1="352" y1="372" x2="352" y2="250" stroke="#2f66a5" stroke-opacity="0.88" stroke-width="20" stroke-linecap="round"/>
  <line x1="380" y1="372" x2="380" y2="269" stroke="#2f66a5" stroke-opacity="0.85" stroke-width="20" stroke-linecap="round"/>
  <line x1="410" y1="372" x2="410" y2="272" stroke="#2f66a5" stroke-opacity="0.81" stroke-width="20" stroke-linecap="round"/>
  <line x1="436" y1="372" x2="436" y2="271" stroke="#2f66a5" stroke-opacity="0.77" stroke-width="20" stroke-linecap="round"/>
  <line x1="462" y1="372" x2="462" y2="286" stroke="#2f66a5" stroke-opacity="0.73" stroke-width="20" stroke-linecap="round"/>
  <line x1="486" y1="372" x2="486" y2="297" stroke="#2f66a5" stroke-opacity="0.69" stroke-width="20" stroke-linecap="round"/>
  <line x1="510" y1="372" x2="510" y2="316" stroke="#2f66a5" stroke-opacity="0.65" stroke-width="20" stroke-linecap="round"/>
  <line x1="532" y1="372" x2="532" y2="318" stroke="#2f66a5" stroke-opacity="0.62" stroke-width="20" stroke-linecap="round"/>
  <line x1="556" y1="372" x2="556" y2="329" stroke="#2f66a5" stroke-opacity="0.58" stroke-width="20" stroke-linecap="round"/>
  <line x1="578" y1="372" x2="578" y2="335" stroke="#2f66a5" stroke-opacity="0.54" stroke-width="20" stroke-linecap="round"/>
  <line x1="600" y1="372" x2="600" y2="340" stroke="#2f66a5" stroke-opacity="0.50" stroke-width="20" stroke-linecap="round"/>
  <line x1="620" y1="372" x2="620" y2="343" stroke="#2f66a5" stroke-opacity="0.46" stroke-width="20" stroke-linecap="round"/>
  <line x1="642" y1="372" x2="642" y2="341" stroke="#2f66a5" stroke-opacity="0.42" stroke-width="20" stroke-linecap="round"/>
  <line x1="662" y1="372" x2="662" y2="346" stroke="#2f66a5" stroke-opacity="0.38" stroke-width="20" stroke-linecap="round"/>
  <line x1="684" y1="372" x2="684" y2="349" stroke="#2f66a5" stroke-opacity="0.35" stroke-width="20" stroke-linecap="round"/>
  <line x1="704" y1="372" x2="704" y2="352" stroke="#2f66a5" stroke-opacity="0.31" stroke-width="20" stroke-linecap="round"/>
  <line x1="724" y1="372" x2="724" y2="357" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <line x1="744" y1="372" x2="744" y2="359" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <line x1="764" y1="372" x2="764" y2="359" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <line x1="784" y1="372" x2="784" y2="361" stroke="#2f66a5" stroke-opacity="0.30" stroke-width="20" stroke-linecap="round"/>
  <path d="M 196 452 Q 512 520 828 452 Q 772 640 828 828 Q 512 760 196 828 Q 252 640 196 452 Z"
        fill="#d28330" stroke="#2d2b27" stroke-width="16" stroke-linejoin="round"/>
  <path d="M 512 640 L 300 530 M 512 640 L 724 530 M 512 640 L 300 750 M 512 640 L 724 750" stroke="#2d2b27" stroke-opacity="0.28" stroke-width="10" stroke-linecap="round"/>
  <circle cx="512" cy="640" r="26" fill="#fcfbf7" stroke="#2d2b27" stroke-width="12"/>
</svg>`,drawnqurve:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 216 736 C 340 736 330 420 470 420 C 610 420 570 620 700 560 C 762 531 790 452 800 372"
        fill="none" stroke="#2d2b27" stroke-width="34" stroke-linecap="round"/>
  <circle cx="216" cy="736" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="800" cy="372" r="58" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
</svg>`,"exquisite-fingerings":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="16" stroke-linejoin="round">
    <polygon points="512,180 688,282 688,486 512,588 336,486 336,282" fill="#fcfbf7"/>
    <polygon points="336,486 512,588 512,792 336,894 160,792 160,588" fill="#fcfbf7" transform="translate(0,-102)"/>
    <polygon points="688,486 864,588 864,792 688,894 512,792 512,588" fill="#c39529" transform="translate(0,-102)"/>
  </g>
  <circle cx="688" cy="690" r="56" fill="#2d2b27" stroke="#2d2b27" stroke-width="0"/>
</svg>`,fieldwork:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g transform="translate(-6 11)">
  <polyline points="150,512 186,512 210,430 240,600 270,446 300,578 330,470 360,512 410,512" fill="none" stroke="#2d2b27" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 410 512 C 520 512 540 316 660 316 L 700 316" fill="none" stroke="#2d9d8a" stroke-width="32" stroke-linecap="round"/>
  <path d="M 410 512 C 520 512 540 708 660 708 L 680 708" fill="none" stroke="#2d2b27" stroke-width="22" stroke-linecap="round"/>
  <circle cx="790" cy="316" r="92" fill="#fcfbf7" stroke="#2d9d8a" stroke-width="30"/>
  <rect x="700" y="624" width="176" height="168" rx="36" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <circle cx="788" cy="708" r="30" fill="#2d2b27" stroke="#2d2b27" stroke-width="14"/>
  </g>
</svg>`,flue:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <polyline points="176,560 222,560 248,420 276,636 304,444 332,612 360,470 388,580 420,512" fill="none" stroke="#2d2b27" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="420" y="372" width="152" height="280" rx="48" fill="#fcfbf7" stroke="#2d2b27" stroke-width="16"/>
  <path d="M 572 512 C 664 512 660 360 752 360 C 778 360 794 352 806 346" fill="none" stroke="#3b79be" stroke-width="38" stroke-linecap="round"/>
  <circle cx="818" cy="340" r="60" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
</svg>`,gloriarp:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <line x1="256" y1="352" x2="256" y2="672" stroke="#2d2b27" stroke-width="26" stroke-linecap="round"/>
  <path d="M 256 512 C 320 512 340 612 404 612 C 468 612 452 452 516 452 C 584 452 560 660 628 660 C 708 660 676 400 732 368 C 756 354 770 336 784 324"
        fill="none" stroke="#2d2b27" stroke-width="26" stroke-linecap="round"/>
  <circle cx="256" cy="352" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="256" cy="512" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="256" cy="672" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="404" cy="612" r="30" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="516" cy="452" r="38" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="628" cy="660" r="30" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="796" cy="316" r="60" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <g stroke="#2d2b27" stroke-width="22" stroke-linecap="round">
    <line x1="796" y1="192" x2="796" y2="226"/>
    <line x1="884" y1="228" x2="860" y2="252"/>
    <line x1="920" y1="316" x2="886" y2="316"/>
  </g>
</svg>`,lab:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 420 208 L 420 420 L 236 744 C 216 780 240 816 280 816 L 744 816 C 784 816 808 780 788 744 L 604 420 L 604 208" fill="#fcfbf7" stroke="#2d2b27" stroke-width="30" stroke-linejoin="round"/>
  <line x1="372" y1="208" x2="652" y2="208" stroke="#2d2b27" stroke-width="30" stroke-linecap="round"/>
  <path d="M 300 640 C 360 580 400 580 452 640 C 504 700 544 700 596 640 C 648 580 688 580 724 630" fill="none" stroke="#d28330" stroke-width="34" stroke-linecap="round"/>
  <circle cx="480" cy="500" r="30" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="552" cy="440" r="22" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,menagerie:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="14">
    <rect x="232" y="232" width="264" height="264" rx="56" fill="#fcfbf7"/>
    <rect x="528" y="232" width="264" height="264" rx="56" fill="#fcfbf7"/>
    <rect x="232" y="528" width="264" height="264" rx="56" fill="#fcfbf7"/>
    <rect x="528" y="528" width="264" height="264" rx="56" fill="#7a4cff"/>
  </g>
  <path d="M 272 364 C 302 284 332 284 364 364 C 396 444 426 444 456 364" fill="none" stroke="#2d2b27" stroke-width="20" stroke-linecap="round"/>
  <path d="M 568 424 L 660 304 L 660 424 L 752 304" fill="none" stroke="#2d2b27" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 272 720 L 272 600 L 364 600 L 364 720 L 456 720 L 456 600" fill="none" stroke="#2d2b27" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 568 660 C 590 580 606 580 622 660 C 638 720 650 720 662 660 C 674 620 684 620 694 660 C 704 690 714 690 724 660 L 752 660" fill="none" stroke="#fcfbf7" stroke-width="20" stroke-linecap="round"/>
</svg>`,"midi-din5":`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
  <circle cx="12" cy="12" r="9.2"/>
  <circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/>
  <circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/>
</svg>`,midicurator:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <rect x="232" y="312" width="384" height="96" rx="48" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <rect x="312" y="464" width="480" height="96" rx="48" fill="#2d9d8a" stroke="#2d2b27" stroke-width="14"/>
  <rect x="232" y="616" width="288" height="96" rx="48" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <path d="M 696 632 l 44 52 84 -104" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,mtilt:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- MTILT: a ball resting on a tilted line, in the suite's ink and rust. Drawn for 16 px first. -->
  <rect x="1" y="1" width="62" height="62" rx="14" fill="#f5f2eb"/>
  <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#ddd6ca" stroke-width="1.5"/>
  <path d="M12 47L52 27" stroke="#2d2b27" stroke-width="7" stroke-linecap="round" fill="none"/>
  <circle cx="25" cy="29.5" r="9" fill="#c2683a"/>
</svg>`,pickpcs:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <circle cx="512.0" cy="244.0" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="279.9" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="378.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="780.0" cy="512.0" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="646.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="744.1" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512.0" cy="780.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="744.1" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="646.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="244.0" cy="512.0" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="378.0" r="46" fill="#d28330" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="279.9" r="46" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512" cy="512" r="96" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,pitchfold:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <circle cx="512.0" cy="244.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="279.9" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="378.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="780.0" cy="512.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="744.1" cy="646.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="646.0" cy="744.1" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512.0" cy="780.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="744.1" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="646.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="244.0" cy="512.0" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="279.9" cy="378.0" r="42" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="378.0" cy="279.9" r="42" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="512" cy="512" r="30" fill="#2d2b27" stroke="#2d2b27" stroke-width="0"/>
  <path d="M 776 240 Q 668 276 600 348" fill="none" stroke="#2d2b27" stroke-width="26" stroke-linecap="round"/>
  <path d="M 596 296 L 600 348 L 652 350" fill="none" stroke="#2d2b27" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="800" cy="222" r="34" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,practice:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 268 448 C 300 300 420 224 540 232 C 660 240 744 316 764 400" fill="none" stroke="#2d2b27" stroke-width="32" stroke-linecap="round"/>
  <polygon points="720,384 772,452 812,376" fill="#2d2b27"/>
  <path d="M 756 576 C 724 724 604 800 484 792 C 364 784 280 708 260 624" fill="none" stroke="#a35bbf" stroke-width="32" stroke-linecap="round"/>
  <polygon points="304,640 252,572 212,648" fill="#a35bbf"/>
  <circle cx="540" cy="232" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="484" cy="792" r="40" fill="#a35bbf" stroke="#2d2b27" stroke-width="14"/>
</svg>`,proggenie:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <polyline points="240,672 460,560 686,604 814,432" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="240" cy="672" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="240" cy="520" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="460" cy="560" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="460" cy="408" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="686" cy="604" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="686" cy="452" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="814" cy="432" r="56" fill="#3b79be" stroke="#2d2b27" stroke-width="14"/>
  <circle cx="814" cy="280" r="40" fill="#fcfbf7" stroke="#2d2b27" stroke-width="14"/>
</svg>`,"style-gallery":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="14">
    <rect x="260" y="260" width="220" height="220" rx="48" fill="#3b79be"/>
    <rect x="544" y="260" width="220" height="220" rx="48" fill="#d28330"/>
    <rect x="260" y="544" width="220" height="220" rx="48" fill="#2d9d8a"/>
    <rect x="544" y="544" width="220" height="220" rx="48" fill="#fcfbf7"/>
  </g>
</svg>`,"swoop-dark":`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#202329"/>
  <path d="M 196 557 C 489 557 467 219 805 219" fill="none" stroke="#ffc0ab" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 715 C 489 715 467 377 805 377" fill="none" stroke="#dfff81" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 873 C 489 873 467 535 805 535" fill="none" stroke="#ada6ff" stroke-width="90" stroke-linecap="round"/>
</svg>`,swoop:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 196 557 C 489 557 467 219 805 219" fill="none" stroke="#c4513b" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 715 C 489 715 467 377 805 377" fill="none" stroke="#55861b" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 873 C 489 873 467 535 805 535" fill="none" stroke="#6a5cd3" stroke-width="90" stroke-linecap="round"/>
</svg>`,takeplayer:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"></rect>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"></rect>
  <!-- The Take Player: lanes side by side from one start line, and a play button (after the plugin's icon.png) -->
  <line x1="164" y1="245" x2="164" y2="735" stroke="#9c4423" stroke-width="30" stroke-linecap="round"/>
  <rect x="170" y="300" width="560" height="80" rx="40" fill="#3f76bd"/>
  <rect x="170" y="450" width="700" height="80" rx="40" fill="#d4873b"/>
  <rect x="170" y="600" width="450" height="80" rx="40" fill="#7a7066"/>
  <circle cx="720" cy="720" r="160" fill="#9c4423"/>
  <path d="M 680 630 L 820 720 L 680 810 Z" fill="#fbf6ee"/>
</svg>`,trace:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <path d="M 176 668 L 336 668 L 336 572 L 512 572 L 512 428 L 688 428 L 688 380 L 848 380" fill="none" stroke="#cfc7b8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 176 700 C 260 700 280 640 336 620 C 392 600 440 600 480 560 C 520 520 540 440 600 420 C 640 406 652 446 680 446 C 708 446 716 362 744 362 C 772 362 780 420 808 420 C 830 420 838 392 848 390" fill="none" stroke="#2d2b27" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="848" cy="390" r="40" fill="#c39529" stroke="#2d2b27" stroke-width="16"/>
</svg>`,twirl:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"></rect>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"></rect>
  <!-- A spiral stroke, as drawn on Twirl's sheet: one glyph per voice (pluck \u25CF, bell \u25CB, drum \u25A0, blip \u25B2), and the playhead -->
  <path d="M 572.0 512.0 L 573.8 518.4 L 574.9 525.2 L 575.3 532.2 L 574.8 539.5 L 573.5 546.9 L 571.3 554.3 L 568.3 561.6 L 564.3 568.7 L 559.5 575.5 L 553.8 581.9 L 547.2 587.8 L 539.9 593.0 L 531.9 597.6 L 523.3 601.3 L 514.1 604.1 L 504.4 606.0 L 494.4 606.8 L 484.1 606.5 L 473.7 605.1 L 463.3 602.6 L 453.0 598.8 L 443.0 593.9 L 433.3 587.9 L 424.3 580.7 L 415.8 572.4 L 408.2 563.1 L 401.5 552.9 L 395.8 541.8 L 391.2 530.0 L 387.8 517.6 L 385.8 504.6 L 385.1 491.3 L 385.8 477.8 L 388.0 464.2 L 391.7 450.7 L 396.9 437.5 L 403.5 424.7 L 411.5 412.4 L 421.0 401.0 L 431.7 390.4 L 443.7 380.9 L 456.8 372.5 L 470.9 365.5 L 485.8 360.0 L 501.5 355.9 L 517.7 353.5 L 534.3 352.8 L 551.1 353.9 L 567.9 356.8 L 584.5 361.4 L 600.8 367.9 L 616.5 376.1 L 631.4 386.0 L 645.4 397.6 L 658.2 410.7 L 669.7 425.3 L 679.8 441.2 L 688.3 458.2 L 695.0 476.2 L 699.8 495.1 L 702.7 514.6 L 703.5 534.5 L 702.3 554.5 L 698.9 574.6 L 693.4 594.4 L 685.8 613.8 L 676.2 632.4 L 664.5 650.1 L 650.9 666.7 L 635.4 681.9 L 618.3 695.6 L 599.7 707.5 L 579.8 717.5 L 558.7 725.5 L 536.7 731.3 L 514.0 734.8 L 490.8 736.0 L 467.4 734.7 L 444.1 731.0 L 421.0 724.8 L 398.6 716.2 L 376.9 705.2 L 356.3 691.8 L 337.0 676.3 L 319.3 658.7 L 303.4 639.2 L 289.5 617.9 L 277.7 595.2 L 268.3 571.1 L 261.4 545.9 L 257.1 520.0 L 255.5 493.6 L 256.7 466.8 L 260.6 440.2 L 267.4 413.9 L 276.9 388.2 L 289.1 363.4 L 304.0 339.9 L 321.3 317.8 L 341.0 297.6 L 362.8 279.3 L 386.6 263.2 L 412.2 249.6 L 439.2 238.7 L 467.4 230.5 L 496.5 225.3 L 526.3 223.1 L 556.3 224.0 L 586.3 228.0 L 615.9 235.1 L 644.8 245.4 L 672.7 258.7 L 699.3 274.9 L 724.2 294.0 L 747.2 315.6 L 768.0 339.7 L 786.3 366.0 L 801.8 394.2 L 814.5 424.1 L 824.0 455.4 L 830.4 487.7 L 833.3 520.7 L 832.8 554.0 L 828.9 587.3 L 821.5 620.3 L 810.6 652.5 L 796.4 683.6 L 778.9 713.3 L 758.3 741.2 L 734.8 767.0 L 708.5 790.3 L 679.9 811.0 L 649.0 828.6 L 616.3 843.1 L 582.1 854.2 L 546.6 861.7 L 510.4 865.6 L 473.8 865.7 L 437.1 861.9 L 400.8 854.4" fill="none" stroke="#2d2b27" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"></path>
  <circle cx="386" cy="505" r="34" fill="#3f7cc0"/><circle cx="702" cy="555" r="30" fill="none" stroke="#23887a" stroke-width="18"/><rect x="248" y="565" width="60" height="60" fill="#c27424"/><path d="M 699 239 L 735 305 L 663 305 Z" fill="#9a4fb6"/><circle cx="401" cy="854" r="44" fill="#2f66a5" opacity="0.2"/><circle cx="401" cy="854" r="22" fill="#2f66a5"/>
</svg>`,vane:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"></rect>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"></rect>
  <path d="M 180 512 C 260 340 340 340 420 512 S 580 684 660 512 S 820 340 900 512" fill="none" stroke="#2d2b27" stroke-width="32" stroke-linecap="round"></path>
  <path d="M 180 392 C 260 250 340 250 420 392 S 580 534 660 392 S 820 250 900 392" fill="none" stroke="#3b79be" stroke-width="22" stroke-linecap="round" opacity="0.8"></path>
  <path d="M 180 640 C 260 540 340 540 420 640 S 580 740 660 640 S 820 540 900 640" fill="none" stroke="#c2683a" stroke-width="22" stroke-linecap="round" opacity="0.8"></path>
</svg>`,workspace:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#f5f2eb"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="#ddd6ca" stroke-width="12"/>

  <g stroke="#2d2b27" stroke-width="16">
    <line x1="496" y1="332" x2="560" y2="332"/>
    <line x1="332" y1="432" x2="332" y2="496"/>
    <line x1="676" y1="552" x2="676" y2="616"/>
    <line x1="432" y1="704" x2="496" y2="704"/>
  </g>
  <g stroke="#2d2b27" stroke-width="16">
    <rect x="232" y="232" width="264" height="200" rx="40" fill="#fcfbf7"/>
    <rect x="560" y="232" width="232" height="320" rx="40" fill="#fcfbf7"/>
    <rect x="232" y="496" width="200" height="296" rx="40" fill="#3b79be"/>
    <rect x="496" y="616" width="296" height="176" rx="40" fill="#fcfbf7"/>
  </g>
</svg>`};var bt="enkerli.prefs.v1",Je="enkerli.theme",ut="enkerli:prefs",qe=Object.freeze({colorScheme:Object.freeze(["system","light","dark"]),textSize:Object.freeze(["system","large","larger"]),spacing:Object.freeze(["comfortable","compact","spacious"]),motion:Object.freeze(["system","reduced","still"])}),bn=Object.freeze(Object.fromEntries(Object.entries(qe).map(([t,e])=>[t,e[0]]))),Re=()=>{try{return globalThis.localStorage??null}catch{return null}},je=null,Qe=null;function vt(){try{let t=Re();if(!t)return je?{...je}:{};let e=t.getItem(bt),n=e?JSON.parse(e):{};return n&&typeof n=="object"&&!Array.isArray(n)?n:{}}catch{return je?{...je}:{}}}function vn(t){je={...t};try{Re()?.setItem(bt,JSON.stringify(t))}catch{}}function xn(){try{let t=Re(),e=t?t.getItem(Je):Qe;return e==="light"||e==="dark"?e:null}catch{return Qe}}function Hs(t){Qe=t==="light"||t==="dark"?t:null;try{Qe?Re()?.setItem(Je,t):Re()?.removeItem(Je)}catch{}}var mt=(()=>{try{let t=new URLSearchParams(globalThis.location?.search??"").get("theme");return t==="light"||t==="dark"?t:null}catch{return null}})(),xt=(t,e)=>qe[t]?.includes(e)??!1;function fe(){let t=vt(),e={...bn};for(let r of Object.keys(qe))xt(r,t[r])&&(e[r]=t[r]);let n=xn();return n&&(e.colorScheme=n),mt&&(e.colorScheme=mt),e}function Xe(t={}){let e=vt(),n={};for(let[s,o]of Object.entries(t))xt(s,o)&&(e[s]=o,n[s]=o);"colorScheme"in n&&(mt=null,Hs(n.colorScheme)),vn(e);let r=fe();return gt(r),yn(n),r}function wn(){return Xe({...bn})}function _s(){let t=vt();if(xt("colorScheme",t.colorScheme))return!1;let e=xn();return e?(t.colorScheme=e,vn(t),!0):!1}var Vs=t=>{try{return!!globalThis.matchMedia?.(t).matches}catch{return!1}};function He(t=fe()){return t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:Vs("(prefers-color-scheme: dark)")?"dark":"light"}function Ze(t,e,n){n==null?t.removeAttribute(e):t.setAttribute(e,n)}function gt(t=fe(),e=globalThis.document?.documentElement){e&&(Ze(e,"data-theme",t.colorScheme==="light"||t.colorScheme==="dark"?t.colorScheme:null),Ze(e,"data-es-text-size",t.textSize==="system"?null:t.textSize),Ze(e,"data-es-spacing",t.spacing==="comfortable"?null:t.spacing),Ze(e,"data-es-motion",t.motion==="system"?null:t.motion))}function yn(t){try{globalThis.dispatchEvent?.(new CustomEvent(ut,{detail:{...t}}))}catch{}}var gn=!1;function kn(){_s(),gt(),!(gn||typeof globalThis.addEventListener!="function")&&(gn=!0,globalThis.addEventListener("storage",t=>{t.key!==bt&&t.key!==Je&&t.key!==null||(gt(),yn(fe()))}))}function Mn(t){let e=()=>t(fe());return globalThis.addEventListener?.(ut,e),()=>globalThis.removeEventListener?.(ut,e)}var Gs="mtilt:first-sounds:seen",An="mtilt:first-sounds:nudge-closed",Us=/(^|\.)mtilt\.ca$|^enkerli\.github\.io$/,Sn=()=>{try{return globalThis.localStorage??null}catch{return null}};function Ws(t,e=Sn()){if(!t||!/^https?:$/.test(t.protocol)||!Us.test(t.hostname))return null;let n=t.pathname.indexOf("/apps/");if(n<0||t.pathname.slice(n).startsWith("/apps/first-sounds/"))return null;try{if(e?.getItem(Gs)||e?.getItem(An))return null}catch{}return t.pathname.slice(0,n)+"/apps/first-sounds/"}function zn(t,{location:e=globalThis.location,store:n=Sn()}={}){let r=Ws(e,n);if(!r||!t||!globalThis.document)return null;let s=document.createElement("span");s.className="es-first-run",s.style.cssText="display:inline-flex;align-items:center;gap:2px";let o=document.createElement("a");o.className="es-btn es-small",o.href=r,o.textContent="New here? First sounds",o.title="A one-minute start: touch, draw, listen, keep it. No music words needed.";let a=document.createElement("button");return a.type="button",a.className="es-btn es-small",a.textContent="\xD7",a.setAttribute("aria-label","Hide the First sounds link"),a.addEventListener("click",()=>{try{n?.setItem(An,new Date().toISOString().slice(0,10))}catch{}s.remove()}),s.append(o,a),t.appendChild(s),s}var Ks={colorScheme:{legend:"Colour scheme",system:"System",light:"Light",dark:"Dark"},textSize:{legend:"Text size",system:"System",large:"Large",larger:"Larger"},spacing:{legend:"Spacing",comfortable:"Comfortable",compact:"Compact",spacious:"Spacious"},motion:{legend:"Motion",system:"System",reduced:"Reduced",still:"Still"}},Ln={spacing:"Spacious keeps large targets with a mouse too.",motion:"Still: nothing moves on its own."},Ys=0,Tn='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="7.2" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="16.8" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="14.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="14.8" r="1.15" fill="currentColor" stroke="none"/></svg>',Zs='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V5a1 1 0 0 1 1-1h3v16H5a1 1 0 0 1-1-1Z"/><path d="M8 4h4v16H8z"/><path d="m13.3 5.2 3.8-1 4.2 15.5-3.9 1z"/></svg>';function R(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.innerHTML=n),r}function Cn({label:t,kind:e,ports:n,selectedId:r,sysex:s,noneOption:o,onSelect:a}){let i=n.some(c=>c.id===r),d=n.length>0&&(o?i:!0),h=R("div","es-device-select");h.dataset.state=n.length?d?"connected":"available":"empty";let u=R("div","es-device-select-head");u.append(R("span","es-device-icon",Tn),Object.assign(R("span","es-device-name"),{textContent:t}));let m=R("span","es-device-status");if(m.append(R("span","es-device-led")),m.append(document.createTextNode(n.length&&d?s?"Connected \xB7 SysEx":"Connected":"None")),u.append(m),h.append(u),n.length){let c=R("select","es-control");c.setAttribute("aria-label",t);let b=(l,g)=>Object.assign(document.createElement("option"),{textContent:l,value:g});o&&c.append(b(o,""));for(let l of n)c.append(b(l.name,l.id));c.value=i?r:"",c.addEventListener("change",()=>a?.(c.value||null)),h.append(c)}else h.append(R("div","es-device-empty",`No ${e==="in"?"input":"output"} \u2014 connect a device`));return h}function Js(t,{onColorScheme:e,onSpacing:n}={}){let r=`es-display-panel-${t}`,s=R("div","pop-anchor es-display"),o=R("button","es-btn es-small es-display-toggle");o.id="display-toggle",o.type="button",o.setAttribute("aria-expanded","false"),o.setAttribute("aria-controls",r),o.innerHTML='<span class="glyph" aria-hidden="true">\u25D0</span>Display and play';let a=R("div","es-popover es-prefs");a.id=r,a.hidden=!0,a.setAttribute("role","group"),a.setAttribute("aria-labelledby",`${r}-title`);let i=R("div","pop-head"),d=R("span","es-eyebrow es-prefs-title");d.id=`${r}-title`,d.textContent="Display and play",i.append(d),a.append(i);let h={};for(let[A,y]of Object.entries(qe)){let C=Ks[A],E=R("fieldset","es-prefs-field"),q=R("legend","es-prefs-legend");q.textContent=C.legend,E.append(q);let H=R("div","es-prefs-choices");h[A]={};for(let N of y){let v=R("label","es-prefs-choice"),S=R("input");S.type="radio",S.name=`es-pref-${A}-${t}`,S.value=N,S.addEventListener("change",()=>{S.checked&&(Xe({[A]:N}),b(),A==="colorScheme"&&e?.(He()),A==="spacing"&&n?.(N))});let L=R("span","es-prefs-choice-text");L.textContent=C[N],v.append(S,L),H.append(v),h[A][N]={input:S,text:L}}if(E.append(H),Ln[A]){let N=R("p","es-prefs-hint");N.id=`${r}-${A}-hint`,N.textContent=Ln[A],E.setAttribute("aria-describedby",N.id),E.append(N)}a.append(E)}let u=R("div","es-prefs-foot"),m=R("p","es-prefs-note");m.textContent="Saved on this device for every app in the suite. Nothing is sent anywhere.";let c=R("button","es-btn es-small es-prefs-reset");c.type="button",c.textContent="Reset to System",c.addEventListener("click",()=>{let A=fe(),y=wn();b(),A.colorScheme!==y.colorScheme&&e?.(He()),A.spacing!==y.spacing&&n?.(y.spacing)}),u.append(m,c),a.append(u),s.append(o,a);function b(){let A=fe();for(let[C,E]of Object.entries(h))for(let[q,{input:H}]of Object.entries(E))H.checked=A[C]===q;let y=h.colorScheme.system.text;y.textContent=`System (${He({...A,colorScheme:"system"})==="dark"?"Dark":"Light"})`}function l(){a.style.left="0",a.style.right="auto";let A=a.getBoundingClientRect?.(),y=globalThis.innerWidth||globalThis.document?.documentElement?.clientWidth||0;if(!A||!y||!A.width)return;let C=8,E=0;A.right>y-C&&(E=y-C-A.right),A.left+E<C&&(E=C-A.left),E&&(a.style.left=`${E}px`)}function g(){b(),a.hidden=!1,o.setAttribute("aria-expanded","true"),l()}function M({focus:A=!0}={}){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),A&&o.focus())}o.addEventListener("click",()=>a.hidden?g():M({focus:!1})),s.addEventListener("focusout",A=>{!a.hidden&&A.relatedTarget&&!s.contains(A.relatedTarget)&&M({focus:!1})});let x=Mn(()=>b()),z=()=>{a.hidden||l()};return globalThis.addEventListener?.("resize",z),b(),{anchor:s,isOpen:()=>!a.hidden,open:g,close:M,sync:b,destroy(){x(),globalThis.removeEventListener?.("resize",z)}}}function En(t,e={}){let n={...e},r=++Ys,s=R("div","es-cluster");s.setAttribute("role","group"),s.setAttribute("aria-label","Global controls"),t.appendChild(s),zn(t);let o=null,a=()=>{o?.remove(),o=null},i=Js(r,{onColorScheme:c=>n.onThemeChange?.(c),onSpacing:c=>d(c)});s.append(i.anchor);function d(c,b=!1){let l=n.densityTarget;l&&(c==="compact"?l.classList.add("es-dense"):b||l.classList.remove("es-dense"))}d(fe().spacing,!0);let h=c=>{o&&!s.contains(c.target)&&a(),i.isOpen()&&!i.anchor.contains(c.target)&&i.close({focus:!1})},u=c=>{if(c.key==="Escape"&&(a(),i.isOpen())){let b=i.anchor.contains(globalThis.document?.activeElement);i.close({focus:b})}};document.addEventListener("mousedown",h,!0),document.addEventListener("keydown",u);function m(){a();for(let c of[...s.children])c!==i.anchor&&c.remove();if(n.midi){let c=n.midi,b=c.inputs??null,l=c.outputs??null,g=(b?.length??0)+(l?.length??0),M=c.native?"connected":c.unavailable?"unavailable":g>0?"connected":"none",x=R("div","pop-anchor"),z=R("button","es-btn es-small midi-chip");z.id="midi-chip",z.dataset.state=M,z.title="MIDI devices",z.setAttribute("aria-haspopup","dialog"),z.setAttribute("aria-expanded","false"),z.innerHTML=`<span class="midi-led"></span>${Tn}${c.native?"MIDI \xB7 native":c.unavailable?"No Web MIDI":`MIDI \xB7 ${g}`}`,z.addEventListener("click",()=>{if(o){a(),z.setAttribute("aria-expanded","false");return}o=R("div","es-popover"),o.setAttribute("role","dialog"),o.setAttribute("aria-label","MIDI devices");let A=R("div","pop-head");A.append(R("span","es-eyebrow","MIDI Devices")),c.badge&&A.append(R("span","feat-badge standalone",c.badge)),o.append(A);let y=R("div","es-device-bar");if(c.native)y.append(R("div","es-device-empty","MIDI is handled by the app itself \u2014 choose devices in its audio/MIDI settings (standalone) or route in the host (plugin)."));else if(c.unavailable){let E=R("div","es-device-empty","MIDI unavailable \u2014 use Chrome, Edge or Brave");E.style.borderColor="var(--es-danger)",y.append(E)}else b&&y.append(Cn({label:"MIDI In",kind:"in",ports:b,selectedId:c.selectedInId,sysex:c.sysex,onSelect:c.onSelectIn})),l&&y.append(Cn({label:"MIDI Out",kind:"out",ports:l,selectedId:c.selectedOutId,sysex:c.sysex,noneOption:c.noneOption,onSelect:c.onSelectOut}));o.append(y),x.append(o);let C=o.getBoundingClientRect?.();C&&C.left<8&&(o.style.right="auto",o.style.left="0"),z.setAttribute("aria-expanded","true")}),x.append(z),s.append(x)}if(n.library){let c=R("button","es-btn es-small");c.id="library-toggle",c.title="Your saved things",c.setAttribute("aria-haspopup","dialog"),c.innerHTML=`${Zs}<span class="lib-word">Library</span>${n.library.count!=null?`<span class="lib-count-badge">${n.library.count}</span>`:""}`,c.addEventListener("click",()=>n.library.onToggle?.()),s.append(c)}if(n.build){let c=R("span","es-btn es-small es-build-chip");c.id="build-chip",c.title="Build id",c.setAttribute("aria-label",`Build ${n.build}`),c.style.cursor="default",c.style.pointerEvents="none",c.style.opacity="0.75",c.textContent=n.build,s.append(c)}}return m(),{root:s,update(c={}){n={...n,...c},m()},destroy(){i.destroy(),document.removeEventListener("mousedown",h,!0),document.removeEventListener("keydown",u),s.remove()}}}function In(){kn()}var wt="mtilt:handoff:",et="mtilt-handoff",Qs={midi:"clip","menagerie-preset":"preset","fieldwork-study":"preset",audio:"clip"},Xs=3600*1e3,Te=Object.freeze({trace:{slug:"trace",name:"Trace",reads:["audio"]},fieldwork:{slug:"fieldwork",name:"Fieldwork",reads:["audio","fieldwork-study"]},lab:{slug:"lab",name:"Lab",reads:["audio","fieldwork-study","menagerie-preset"]},menagerie:{slug:"menagerie",name:"Menagerie",reads:["midi","menagerie-preset","fieldwork-study"]},practice:{slug:"practice",name:"Practice",reads:["midi"]},swoop:{slug:"swoop",name:"Swoop",reads:["midi"]}});function yt(t=globalThis){return!!(t.__ENKERLI__&&typeof t.__ENKERLI__=="object"&&Object.keys(t.__ENKERLI__).length)||!!t.__ENKERLI_SHELL__}function kt(t=globalThis){try{return t.localStorage??null}catch{return null}}function Pn(t){let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode.apply(null,t.subarray(n,n+32768));return btoa(e)}function er(t){let e=atob(t),n=new Uint8Array(e.length);for(let r=0;r<e.length;r++)n[r]=e.charCodeAt(r);return n}function tr(t=kt(),e=Date.now()){if(t)for(let n=t.length-1;n>=0;n--){let r=t.key(n);if(!(!r||!r.startsWith(wt)))try{e-(JSON.parse(t.getItem(r)).at??0)>Xs&&t.removeItem(r)}catch{t.removeItem(r)}}}function nr(t,e,{store:n=kt(),now:r=Date.now(),base:s=globalThis.location?.href}={}){let o=Te[t];if(!o)return{ok:!1,reason:`There is no piece called ${t}.`};if(!o.reads.includes(e.kind))return{ok:!1,reason:`${o.name} can't read ${e.kind} yet.`};if(!n)return{ok:!1,reason:"This browser keeps nothing between pages here."};tr(n,r);let a=r.toString(36)+Math.random().toString(36).slice(2,7),i={v:1,id:a,to:t,at:r,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};e.bytes?i.b64=Pn(e.bytes):i.text=e.text??"";try{n.setItem(wt+a,JSON.stringify(i))}catch{return{ok:!1,reason:"It is too large to carry between pages: save it as a file instead."}}let d=s?new URL(`../${o.slug}/#handoff=${a}`,s).href:`../${o.slug}/#handoff=${a}`;return{ok:!0,id:a,url:d}}function Fn(t,e,{saveFile:n,library:r=null,open:s=a=>globalThis.open?.(a,"_blank"),shell:o=yt()}={}){let a=Te[t];if(!a)return{ok:!1,text:`There is no piece called ${t}.`};if(o&&r)return ar(t,e,r);if(o)return n?(n(e.filename,e.mime??"application/octet-stream",e.bytes??e.text??""),{ok:!0,saved:!0,text:`Exported ${e.name} as ${e.filename} \xB7 open it in ${a.name}`}):{ok:!1,text:`Export it as a file, then open the file in ${a.name}.`};let i=nr(t,e);return i.ok?(!s(i.url)&&globalThis.location&&(globalThis.location.href=i.url),{ok:!0,id:i.id,url:i.url,text:`Opened a copy of ${e.name} in ${a.name} \xB7 the original stays here`}):{ok:!1,text:i.reason}}function $n(t,{store:e=kt(),loc:n=globalThis.location,history:r=globalThis.history}={}){let s=/(?:^#|&)handoff=([a-z0-9]+)/i.exec(n?.hash??"");if(!s||!e)return null;let o=wt+s[1],a=null;try{a=JSON.parse(e.getItem(o))}catch{a=null}e.removeItem(o);try{r?.replaceState?.(null,"",(n.pathname??"")+(n.search??""))}catch{}return!a||a.to!==t?null:On(a)}function On(t){let e=t.b64!=null?er(t.b64):new TextEncoder().encode(t.text??""),n={name:t.filename,type:t.mime,size:e.length,text:async()=>new TextDecoder().decode(e),arrayBuffer:async()=>e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)};return{from:t.from,fromName:Te[t.from]?.name??t.from,kind:t.kind,name:t.name,detail:t.detail??"",filename:t.filename,mime:t.mime,file:n}}function sr(){try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch{}let t=()=>Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`${t()}${t()}-${t()}-4${t().slice(1)}-${t()}-${t()}${t()}${t()}`}function rr(t,e,{now:n=new Date,id:r=sr()}={}){let s={to:t,from:e.from,kind:e.kind,name:e.name,detail:e.detail??"",filename:e.filename,mime:e.mime??"application/octet-stream"};return e.bytes?s.b64=Pn(e.bytes):s.text=e.text??"",{envelope:"enkerli-library-item",envelopeVersion:1,id:r,kind:Qs[e.kind]??"clip",format:et,formatVersion:1,title:e.name||e.filename,creator:"user",app:e.from,savedAt:n.toISOString(),provenance:{license:"NOASSERTION",generator:{app:e.from}},facets:{handoffTo:t,handoffFrom:e.from,carries:e.kind,localOnly:!0},tags:["handoff",`for ${Te[t]?.name??t}`],payload:s}}function or(t){return`${String(t.title??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"handoff"}-${String(t.id).replace(/[^A-Za-z0-9]/g,"").slice(0,8)}.json`}async function ar(t,e,n,r={}){let s=Te[t];if(!s)return{ok:!1,text:`There is no piece called ${t}.`};if(!s.reads.includes(e.kind))return{ok:!1,text:`${s.name} can't read ${e.kind} yet.`};let o=rr(t,e,r),a=or(o),i;try{i=await n.save(a,JSON.stringify(o,null,1))}catch(d){i={ok:!1,error:d.message}}return i?.ok?{ok:!0,kept:!0,id:o.id,file:a,text:`Kept ${e.name} in the library for ${s.name} \xB7 ${s.name} offers it when it next opens`}:{ok:!1,text:`Couldn't keep ${e.name} in the library: ${i?.error??"no answer"}`}}async function ir(t,e){return((await e.list({formats:[et]}))?.items??[]).filter(r=>r.format===et&&r.facets?.handoffTo===t&&!r.facets?.handoffTaken)}async function lr(t,e){let n=await e.load(t.file);if(!n||n.error||!n.text)throw new Error(n?.error||"it is no longer in the library");let r=JSON.parse(n.text);if(r.format!==et||!r.payload)throw new Error("it isn't a copy left for a piece");try{await e.change({items:[r.id],facets:{handoffTaken:!0}})}catch{}return On(r.payload)}async function Nn(t,{library:e,frame:n,take:r}){if(!e||!n)return[];let s;try{s=await ir(t,e)}catch{return[]}if(!s.length)return s;let o=s[0],a=s.length-1,i=Te[o.facets?.handoffFrom]?.name??o.facets?.handoffFrom??"Another piece",d=Te[t]?.name??t;return n.confirm(`${i} left ${o.title} for ${d} in the library${a?` \xB7 ${a} more waiting`:""}`,[{label:"Open it",run:async()=>{try{r(await lr(o,e))}catch(h){n.say(`Couldn't open ${o.title}: ${h.message}`)}}},{label:"Not now",run:()=>{}}]),s}function Bn(t){if(typeof t!="string")return"unknown";let e=t.trimStart();if(!e.startsWith("{"))return"unknown";try{let n=JSON.parse(e);return n?.format==="fieldwork-study"||n?.kind==="fieldwork-study"||n?.study&&n?.notes?"fieldwork-study":n?.format==="menagerie-preset"||n?.engine&&n?.params?"menagerie-preset":n?.format?String(n.format):"json"}catch{return"unknown"}}var cr=Object.freeze({menagerie:{name:"Menagerie",kind:"Synthesizer",side:"play",icon:"menagerie"},trace:{name:"Trace",kind:"Pitch tracker",side:"study",icon:"trace"},fieldwork:{name:"Fieldwork",kind:"Sound studies",side:"study",icon:"fieldwork"},practice:{name:"Practice",kind:"Practice partner",side:"study",icon:"practice"},lab:{name:"Lab",kind:"Sound maker",side:"study",icon:"lab"},swoop:{name:"Swoop",kind:"Ribbon instrument",side:"play",icon:"swoop"},vane:{name:"Vane",kind:"Wind synthesizer",side:"play",icon:"vane"},drawnqurve:{name:"DrawnQurve",kind:"Drawn curves",side:"play",icon:"drawnqurve"},pitchfold:{name:"PitchFold",kind:"Pitch folder",side:"play",icon:"pitchfold"},twirl:{name:"Twirl",kind:"Gesture instrument",side:"play",icon:"twirl"},takeplayer:{name:"Take Player",kind:"Takes",side:"play",icon:"takeplayer"},flue:{name:"Flue",kind:"Breath controller",side:"play",icon:"flue"},midicurator:{name:"MIDIcurator",kind:"Clip library",side:"study",icon:"midicurator"},consort:{name:"Consort",kind:"Arranger",side:"play",icon:"consort"},gloriarp:{name:"GloriArp",kind:"Accompanist",side:"play",icon:"gloriarp"},proggenie:{name:"ProgGenie",kind:"Chord progressions",side:"play",icon:"proggenie"},"exquisite-fingerings":{name:"Exquisite Fingerings",kind:"Fingerings on the pads",side:"study",icon:"exquisite-fingerings"},serpe:{name:"Serpe",kind:"Rhythm patterns",side:"play",icon:"mtilt"},workspace:{name:"Workspace",kind:"The suite on one bench",side:"play",icon:"workspace"},"chord-dictionary":{name:"Chord Dictionary",kind:"Chords and scales",side:"study",icon:"chord-dictionary"},pickpcs:{name:"PickPCS",kind:"Pitch class sets",side:"study",icon:"pickpcs"},"rnd-companion":{name:"R&D Companion",kind:"Seeds for the RND",side:"play",icon:"mtilt"},"first-sounds":{name:"First sounds",kind:"A first lesson",side:"study",icon:"mtilt"},"write-a-role":{name:"Write a role",kind:"A lesson with Consort",side:"study",icon:"consort"}}),dr={play:"Play",study:"Study"},hr=`
body:has(> .mtf) { margin: 0; } /* the frame reaches the window's edges, with no browser margin around it */
.mtf { --mtf-accent: var(--es-accent); min-height: 100vh; display: flex; flex-direction: column; background: var(--es-bg); color: var(--es-fg);
  font-family: var(--es-font-sans, system-ui, sans-serif); }
.mtf[data-app="trace"] { --es-accent: #7d5c0f; --es-accent-fg: #fff; }
.mtf[data-app="fieldwork"] { --es-accent: #1d6a4d; --es-accent-fg: #fff; }
.mtf[data-app="practice"] { --es-accent: #6a3f8e; --es-accent-fg: #fff; }
.mtf[data-app="menagerie"] { --es-accent: #5a3cc4; --es-accent-fg: #fff; }
.mtf[data-app="lab"] { --es-accent: #9a5413; --es-accent-fg: #fff; }
.mtf[data-app="swoop"] { --es-accent: #a8432e; --es-accent-fg: #fff; }
:root[data-theme="dark"] .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
}
.mtf-head { position: sticky; top: 0; z-index: 20; border-bottom: 1px solid var(--es-border); box-shadow: inset 0 3px 0 var(--es-accent); }
.mtf-icon { width: 32px; height: 32px; flex: none; display: block; }
.mtf-icon svg { width: 100%; height: 100%; display: block; }
.mtf-head .brand .nm { font-size: 1.15rem; font-weight: 700; }
.mtf-current { flex: 1 1 12rem; min-width: 0; display: flex; align-items: baseline; gap: .45rem; flex-wrap: wrap; }
.mtf-cur-label { font-weight: 600; overflow-wrap: anywhere; }
.mtf-cur-label:empty, .mtf-cur-detail:empty { display: none; }
.mtf-cur-detail { color: var(--es-fg-muted); font-size: var(--es-text-sm, .875rem); font-variant-numeric: tabular-nums; }
.mtf-dot { width: .55rem; height: .55rem; border-radius: 50%; background: var(--es-accent); align-self: center; }
.mtf-dot[hidden] { display: none; }
.mtf-slot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.mtf-slot:empty { display: none; }
.mtf-cont { position: relative; }
.mtf-cont[hidden] { display: none; }
.mtf-menu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 40; min-width: min(20rem, calc(100vw - 16px)); max-width: calc(100vw - 16px);
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-md, 8px); box-shadow: var(--es-shadow);
  padding: 6px; display: grid; gap: 2px; }
.mtf-menu[hidden] { display: none; }
.mtf-menu button { text-align: left; justify-content: flex-start; width: 100%; min-height: 44px; white-space: normal; display: grid; gap: 1px; }
.mtf-menu button small { color: var(--es-fg-muted); font-weight: 400; }
.mtf-menu button:disabled small { color: var(--es-fg-faint); }
.mtf-status { display: flex; flex-wrap: wrap; gap: 4px 18px; align-items: center; padding: 6px 14px; background: var(--es-bg-sunken);
  border-bottom: 1px solid var(--es-border); font: 500 var(--es-text-xs, .75rem)/1.4 var(--es-font-mono, ui-monospace, monospace); color: var(--es-fg-2); }
.mtf-status:empty { display: none; }
.mtf-status .it { display: inline-flex; gap: .4em; align-items: center; min-height: 24px; }
.mtf-status .it b { font-weight: 700; color: var(--es-fg-muted); text-transform: uppercase; letter-spacing: .08em; }
.mtf-status button.it { font: inherit; color: inherit; background: none; border: 0; border-bottom: 1px dotted var(--es-border-strong); padding: 0; cursor: pointer; }
.mtf-status .led { width: 8px; height: 8px; border-radius: 50%; background: var(--es-border-strong); }
.mtf-status .led.on { background: var(--es-dim-expr, #2a8a6e); }
.mtf-level .bar { position: relative; width: 72px; height: 8px; border: 1px solid var(--es-border-strong); border-radius: 2px; background: var(--es-bg); overflow: hidden; }
.mtf-level .rms { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: var(--es-accent); }
.mtf-level .pk { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; left: 0; background: var(--es-fg); }
.mtf-level .v { min-width: 7ch; font-variant-numeric: tabular-nums; }
.mtf-level.clip .v { color: var(--es-danger); font-weight: 700; }
.mtf-body { flex: 1; width: 100%; max-width: 72rem; margin: 0 auto; padding: 14px clamp(10px, 2vw, 22px) 18px; box-sizing: border-box; min-width: 0; }
:where(.mtf-body *) { min-width: 0; }
.mtf-arrival { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; margin: 0 0 12px; padding: 8px 12px;
  border: 1px solid var(--es-accent); border-left-width: 6px; border-radius: var(--es-radius-md, 8px); background: var(--es-bg-raised); }
.mtf-arrival p { margin: 0; flex: 1 1 16rem; }
.mtf-foot { position: sticky; bottom: 0; z-index: 15; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; min-height: 44px;
  padding: 6px 14px; border-top: 1px solid var(--es-border); background: var(--es-bg-raised); }
/* what Tab reaches scrolls clear of the head and the foot, which stay put over the page */
:root:has(.mtf-foot) { scroll-padding: 84px 0 64px; }
@media (max-width: 560px) { :root:has(.mtf-foot) { scroll-padding-top: 190px; } }
.mtf-msg { margin: 0; flex: 1 1 16rem; font-size: var(--es-text-sm, .875rem); }
.mtf-msg:empty::before { content: attr(data-idle); color: var(--es-fg-muted); }
.mtf-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.mtf .es-btn { min-height: max(var(--es-ctl-h, 32px), 32px); }
@media (pointer: coarse) { .mtf .es-btn { min-height: 44px; min-width: 44px; } }
.mtf .mtf-transport .es-btn, .mtf button.mtf-big { min-height: 44px; min-width: 44px; }
.mtf :focus-visible { outline: 3px solid var(--es-accent); outline-offset: 2px; }
.mtf .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 560px) {
  .mtf-head .brand .k { display: none; }
  .mtf-current { order: 5; flex-basis: 100%; }
  .mtf-status { gap: 2px 12px; }
}
@media (prefers-reduced-motion: reduce) { .mtf * { transition: none !important; animation: none !important; } }
`;function O(t,e,n){let r=document.createElement(t);return e&&(r.className=e),n!=null&&(r.textContent=n),r}function pr(t){if(t.getElementById("mtf-styles"))return;let e=t.createElement("style");e.id="mtf-styles",e.textContent=un+`
`+hr,t.head.appendChild(e)}function jn(t={}){let e=globalThis.document,n={...cr[t.app]??{name:t.app,kind:"",side:"play",icon:t.app},...fr(t,["name","kind","side"])},r=t.shell??yt();pr(e);try{In()}catch{}let s=O("div","mtf es-app");s.dataset.app=t.app,s.dataset.side=n.side,s.dataset.context=r?"shell":"site";let o=O("header","mtf-head es-shellbar"),a=O("div","brand"),i=O("span","mtf-icon");i.setAttribute("aria-hidden","true"),i.innerHTML=mn[n.icon]??"";let d=O("div"),h=O("h1","nm",n.name);h.style.margin="0",d.append(h,O("div","k",[n.kind,dr[n.side]].filter(Boolean).join(" \xB7 "))),a.append(i,d);let u=O("div","mtf-current");u.setAttribute("aria-label","Now open");let m=O("span","mtf-cur-label"),c=O("span","mtf-dot");c.hidden=!0,c.title="Changed since you chose it",c.setAttribute("role","img"),c.setAttribute("aria-label","changed");let b=O("span","mtf-cur-detail");u.append(m,c,b);let l=O("div","mtf-slot"),g=O("div","mtf-cont");g.hidden=!0;let M=O("button","es-btn","Continue with\u2026");M.type="button",M.setAttribute("aria-haspopup","true"),M.setAttribute("aria-expanded","false");let x=O("div","mtf-menu");x.hidden=!0,x.setAttribute("role","group"),x.setAttribute("aria-label","Continue with another piece");let z=`mtf-menu-${t.app}`;x.id=z,M.setAttribute("aria-controls",z),g.append(M,x);let A=O("div","mtf-cluster");o.append(a,u,l,g,A);let y=O("div","mtf-status");y.setAttribute("role","group"),y.setAttribute("aria-label","Where sound and time come from");let C=O("main","mtf-body");C.id="mtf-body";let E=O("footer","mtf-foot"),q=O("p","mtf-msg");q.setAttribute("role","status"),q.setAttribute("aria-live","polite"),q.dataset.idle=t.idle??"";let H=O("div","mtf-actions");if(E.append(q,H),s.append(o,y,C,E),t.content)C.append(t.content);else for(let T of[...e.body.childNodes])T.nodeType===1&&/^(SCRIPT|STYLE|TEMPLATE)$/.test(T.tagName)||C.append(T);e.body.prepend(s);for(let T of C.querySelectorAll("h1"))T.closest(".mtf-keep-h1")||(T.setAttribute("role","heading"),T.setAttribute("aria-level","2"));let N=null;try{N=En(A,{midi:t.midi??null,library:t.library??null,densityTarget:s})}catch{}let v=[],S=T=>{x.hidden=!0,M.setAttribute("aria-expanded","false"),T&&M.focus()};M.addEventListener("click",()=>{if(!x.hidden)return S(!1);L(),x.hidden=!1,M.setAttribute("aria-expanded","true"),x.querySelector("button:not(:disabled)")?.focus()}),x.addEventListener("keydown",T=>{let B=[...x.querySelectorAll("button:not(:disabled)")],w=B.indexOf(e.activeElement);T.key==="Escape"?(T.preventDefault(),S(!0)):T.key==="ArrowDown"?(T.preventDefault(),B[(w+1)%B.length]?.focus()):T.key==="ArrowUp"&&(T.preventDefault(),B[(w-1+B.length)%B.length]?.focus())}),e.addEventListener("mousedown",T=>{!x.hidden&&!g.contains(T.target)&&S(!1)},!0);function L(){x.replaceChildren();for(let T of v){let B=typeof T.unavailable=="function"?T.unavailable():T.unavailable,w=O("button","es-btn");w.type="button";let I=r&&T.shellLabel?T.shellLabel:T.label;w.append(O("span",null,I));let $=B||(r?T.shellNote??T.note:T.note);$&&w.append(O("small",null,$)),w.disabled=!!B,w.addEventListener("click",async()=>{S(!0);try{let D=await T.run();D?.text&&ne.confirm(D.text)}catch(D){ne.say(D?.message||String(D))}}),x.append(w)}}let Z=-60,j=null,se=T=>T<=Z?"silent":`${T<-.5?"\u2212":""}${Math.abs(Math.round(T))} dB`;function J(){if(!j)return;let T=y.querySelector(".it[data-key=input]");T?T.after(j):y.prepend(j)}let ne={root:s,head:o,slot:l,body:C,status:y,foot:E,shell:r,cluster:N,setCurrent({label:T="",detail:B="",changed:w=!1}={}){m.textContent=T,b.textContent=B,c.hidden=!w},setStatus(T={}){y.replaceChildren();for(let[B,w]of[["input","Input"],["output","Output"],["clock","Clock"],["extra",null]]){let I=T[B];if(I==null||I==="")continue;let $=typeof I=="string"?{text:I}:I,D=O($.open?"button":"span","it");if($.open&&(D.type="button",D.addEventListener("click",$.open)),$.on!=null){let P=O("span","led"+($.on?" on":""));P.setAttribute("aria-hidden","true"),D.append(P)}(w||$.word)&&D.append(O("b",null,$.word??w)),D.append(O("span",null,$.text)),D.dataset.key=B,y.append(D)}J()},setLevel(T){if(T==null){j?.remove(),j=null;return}if(!j){j=O("span","it mtf-level"),j.setAttribute("role","meter"),j.setAttribute("aria-label","Input level"),j.setAttribute("aria-valuemin",String(Z)),j.setAttribute("aria-valuemax","0");let P=O("span","bar");P.setAttribute("aria-hidden","true"),P.append(O("span","rms"),O("span","pk")),j.append(O("b",null,"Level"),P,O("span","v")),J()}let B=Number.isFinite(T.peak)?Math.min(0,T.peak):Z,w=Number.isFinite(T.rms)?Math.min(B,T.rms):B,I=P=>`${Math.max(0,P-Z)/-Z*100}%`;j.querySelector(".rms").style.width=I(w),j.querySelector(".pk").style.left=I(B);let $=B>-.1;j.classList.toggle("clip",$);let D=$?"0 dB, clip":se(B);j.querySelector(".v").textContent=D,j.setAttribute("aria-valuenow",String(Math.max(Z,Math.round(B)))),j.setAttribute("aria-valuetext",B<=Z?"silent":`peak ${D}`)},setContinue(T=[]){v=T,g.hidden=!T.length,x.hidden||L()},say(T){H.replaceChildren(),q.textContent="",q.textContent=T??""},confirm(T,B=[]){ne.say(T);for(let w of B){let I=O("button","es-btn es-small",w.label);I.type="button",I.addEventListener("click",()=>{w.run(),w.once!==!1&&I.remove()}),H.append(I)}},arrival(T,B=[]){C.querySelector(".mtf-arrival")?.remove();let w=O("div","mtf-arrival");w.setAttribute("role","region"),w.setAttribute("aria-label","What arrived"),w.append(O("p",null,T));for(let $ of B){let D=O("button","es-btn es-small",$.label);D.type="button",D.addEventListener("click",()=>{$.run?.(),$.close!==!1&&w.remove()}),w.append(D)}let I=O("button","es-btn es-small","Close");return I.type="button",I.addEventListener("click",()=>w.remove()),w.append(I),C.prepend(w),w}};return ne}function fr(t,e){let n={};for(let r of e)t[r]!=null&&(n[r]=t[r]);return n}var oe=2*Math.PI,W=t=>440*2**((t-69)/12);var V=(t,e,n)=>t<e?e:t>n?n:t;var Q=class{constructor(e=1){this.s=e>>>0||2654435769}nextU32(){let e=this.s;return e^=e<<13,e^=e>>>17,e^=e<<5,this.s=e>>>0,this.s}next(){return this.nextU32()/4294967296}noise(){return this.next()*2-1}gauss(){let e=Math.max(1e-12,this.next()),n=this.next();return Math.sqrt(-2*Math.log(e))*Math.cos(oe*n)}},tt=class{constructor(e){this.sr=e,this.v=0,this.stage=0,this.set(.005,.3,.7,.3)}set(e,n,r,s){this.a=Math.max(1e-4,e),this.d=Math.max(.001,n),this.s=V(r,0,1),this.r=Math.max(.001,s),this.aInc=1/(this.a*this.sr),this.dK=Math.exp(-4.6/(this.d*this.sr)),this.rK=Math.exp(-4.6/(this.r*this.sr))}gate(e,n=!0){e?(n||this.stage===0||this.stage===4)&&(this.stage=1):this.stage&&(this.stage=4)}next(){switch(this.stage){case 1:this.v+=this.aInc,this.v>=1&&(this.v=1,this.stage=2);break;case 2:this.v=this.s+(this.v-this.s)*this.dK,this.v-this.s<1e-4&&(this.v=this.s,this.stage=3);break;case 3:this.v=this.s;break;case 4:this.v*=this.rK,this.v<1e-5&&(this.v=0,this.stage=0);break;default:this.v=0}return this.v}get idle(){return this.stage===0}},re=class{constructor(e){this.sr=e,this.v=0,this.k=1}set(e){this.k=Math.exp(-6.9/(Math.max(.001,e)*this.sr))}strike(e=1){this.v=e}next(){let e=this.v;return this.v*=this.k,e}},X=class{constructor(e){this.sr=e,this.ic1=0,this.ic2=0,this.set(1e3,.2)}set(e,n){let r=V(e,10,this.sr*.45),s=Math.tan(Math.PI*r/this.sr),o=2-2*V(n,0,.985);this.g=s,this.k=o,this.a1=1/(1+s*(s+o)),this.a2=s*this.a1,this.a3=s*this.a2}run(e){let n=e-this.ic2,r=this.a1*this.ic1+this.a2*n,s=this.ic2+this.a2*this.ic1+this.a3*n;return this.ic1=2*r-this.ic1,this.ic2=2*s-this.ic2,this.bp=r,this.hp=e-this.k*r-s,s}reset(){this.ic1=this.ic2=0}},ke=class{constructor(){this.y=0,this.c=1}setHz(e,n){this.c=1-Math.exp(-oe*V(e,1,n*.49)/n)}run(e){return this.y+=this.c*(e-this.y),this.y}};function Mt(t,e){return t<e?(t/=e,t+t-t*t-1):t>1-e?(t=(t-1)/e,t*t+t+t+1):0}var Ae=class{constructor(){this.ph=0,this.tri=0}next(e,n=0,r=.5){let s=this.ph,o=2*s-1-Mt(s,e),a=s+1-r;a>=1&&(a-=1);let i=(s<r?1:-1)+Mt(s,e)-Mt(a,e);return this.ph+=e,this.ph>=1&&(this.ph-=1),o+(i-o)*n}},Ee=class{constructor(e){this.buf=new Float32Array(e+4),this.w=0}write(e){this.buf[this.w]=e,this.w=(this.w+1)%this.buf.length}read(e){let n=this.buf.length,r=this.w-e;for(;r<0;)r+=n;let s=Math.floor(r),o=r-s,a=this.buf[s%n],i=this.buf[(s+1)%n];return a+(i-a)*o}clear(){this.buf.fill(0)}},_e=class{constructor(){this.x1=0,this.y1=0,this.a=0}setDelay(e){this.a=(1-e)/(1+e)}run(e){let n=this.a*e+this.x1-this.a*this.y1;return this.x1=e,this.y1=n,n}},St=2048,Rn=11;function ur(t,e=null,n=""){let r=[],s=St;for(let o=0;o<Rn;o++){let a=Math.max(1,Math.floor(s/2/2**o)),i=new Float64Array(s),d=new Float64Array(s);for(let m=0;m<Math.min(t.length,a,s/2-1);m++){let c=t[m];if(!c)continue;let b=e?e[m]:0,l=m+1;i[l]=c/2*Math.sin(b),d[l]=-(c/2)*Math.cos(b),i[s-l]=i[l],d[s-l]=-d[l]}for(let m=0;m<s;m++)d[m]=-d[m];qn(i,d);let h=new Float32Array(s+1),u=0;for(let m=0;m<s;m++)h[m]=i[m],u=Math.max(u,Math.abs(i[m]));if(u>0)for(let m=0;m<s;m++)h[m]/=u;h[s]=h[0],r.push(h)}return{name:n,amps:t.slice(),levels:r}}function qn(t,e){let n=t.length;for(let r=1,s=0;r<n;r++){let o=n>>1;for(;s&o;o>>=1)s^=o;if(s^=o,r<s){let a=t[r];t[r]=t[s],t[s]=a,a=e[r],e[r]=e[s],e[s]=a}}for(let r=2;r<=n;r<<=1){let s=-2*Math.PI/r,o=Math.cos(s),a=Math.sin(s);for(let i=0;i<n;i+=r){let d=1,h=0;for(let u=0;u<r/2;u++){let m=i+u,c=m+r/2,b=t[c]*d-e[c]*h,l=t[c]*h+e[c]*d;t[c]=t[m]-b,e[c]=e[m]-l,t[m]+=b,e[m]+=l;let g=d*o-h*a;h=d*a+h*o,d=g}}}}function Hn(t){let e=.5/Math.max(t,1e-9),n=0;for(;n<Rn-1&&St/2/2**n>e;)n++;return n}function zt(t,e,n){let r=t.levels[e],s=n*St,o=Math.floor(s),a=s-o;return r[o]+(r[o+1]-r[o])*a}function _n(){let e=[],n=(r,s)=>e.push({name:r,amps:Array.from({length:256},(o,a)=>s(a+1))});return n("sine",r=>r===1?1:0),n("soft",r=>r<=4?1/r**2:0),n("triangle",r=>r%2?1/r**2:0),n("flute",r=>r===1?1:r===2?.35:r===3?.18:r<=8?.04/r:0),n("organ",r=>({1:1,2:.7,3:.5,4:.4,6:.25,8:.3,16:.12})[r]??0),n("hollow",r=>r%2?1/r:.08/r),n("clarinet",r=>(r%2?1/r**.9:.02)*Math.exp(-r/20)),n("vowel ah",r=>Math.exp(-(((r*110-700)/260)**2))+.6*Math.exp(-(((r*110-1150)/300)**2))+.2/r),n("vowel ee",r=>Math.exp(-(((r*110-300)/120)**2))+.5*Math.exp(-(((r*110-2300)/400)**2))+.1/r),n("saw",r=>1/r),n("square",r=>r%2?1/r:0),n("pulse 25",r=>Math.abs(Math.sin(Math.PI*r/4))/r),n("nasal",r=>1/r*(1+2*Math.exp(-(((r-7)/2.5)**2)))),n("reed",r=>1/r**.7*(r%3===0?.4:1)),n("glass",r=>r===1?1:r%5===0?.5/Math.sqrt(r):r%7===0?.35/Math.sqrt(r):0),n("buzz",r=>1/r**.5),e}var At=null;function Vn(){return At||(At=_n().map(t=>ur(t.amps,null,t.name))),At}var ue=_n().map(t=>t.name);function Gn(t){let e=V(t,0,1)*(Math.PI/2);return[Math.cos(e),Math.sin(e)]}function f(t,e,n,r,s,o={}){return{id:t,label:e,min:n,max:r,def:s,curve:o.curve??"lin",ends:o.ends??null,group:o.group??"sound",choices:o.choices??null,morph:o.morph??(o.curve==="int"?"switch":"glide")}}var ee=[f("attack","Attack",.001,2,.005,{curve:"exp",ends:["sudden","slow"],group:"shape"}),f("decay","Decay",.02,8,.6,{curve:"exp",ends:["short","long"],group:"shape"}),f("sustain","Sustain",0,1,.7,{ends:["fades away","holds"],group:"shape"}),f("release","Release",.01,4,.25,{curve:"exp",ends:["stops","lingers"],group:"shape"}),f("velocity","Velocity",0,1,.6,{ends:["even","touchy"],group:"shape"})];function Lt(t,e){return t.curve==="exp"?V(Math.log(e/t.min)/Math.log(t.max/t.min),0,1):V((e-t.min)/(t.max-t.min),0,1)}function mr(t,e){if(e=V(e,0,1),t.curve==="exp")return t.min*(t.max/t.min)**e;let n=t.min+e*(t.max-t.min);return t.curve==="int"?Math.round(n):n}function te(t,e={}){let n={};for(let r of t.params){let s=e[r.id];(typeof s!="number"||!Number.isFinite(s))&&(s=r.def),s=V(s,r.min,r.max),n[r.id]=r.curve==="int"?Math.round(s):s}return n}var me=(t,e)=>t.params.map(n=>Lt(n,e[n.id]??n.def));function Ne(t,e){let n={};return t.params.forEach((r,s)=>{n[r.id]=mr(r,e[s])}),n}var K=class{constructor(e){this.sr=e,this.env=new tt(e),this.note=60,this.vel=.8,this.gain=1,this.press=0,this.mod=0,this.bend=0,this.p=null,this.on=!1}setParams(e){this.p=e,e.attack!==void 0&&this.env.set(e.attack,e.decay,e.sustain,e.release)}velGain(e){let n=this.p.velocity??.6;return 1-n+n*e**1.5}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,r||(this.gain=this.velGain(n),this.env.gate(!0,!0),this.strike?.())}noteOff(){this.on=!1,this.env.gate(!1)}setExpr(e,n){e==="press"?this.press=n:e==="mod"?this.mod=n:e==="bend"&&(this.bend=n)}get pitch(){return this.note+this.bend}get active(){return!this.env.idle}},nt=class{constructor(e,n,{voices:r=8,legato:s=!1}={}){this.engine=e,this.sr=n,this.legato=s,this.voices=Array.from({length:r},()=>({v:new e.Voice(n),note:-1,ch:0,age:0})),this.params=te(e),this.clock=0,this.held=[];for(let o of this.voices)o.v.setParams(this.params);this.chan=Array.from({length:16},()=>({range:2,bend:0,press:0,rpn:[127,127]})),this.members=0}setParams(e){this.params=te(this.engine,e);for(let n of this.voices)n.v.setParams(this.params)}setAssets(e){this.assets=e;for(let n of this.voices)n.v.setAssets?.(e)}isMember(e){return this.members>0&&e>=1&&e<=this.members}exprFor(e){let n=this.chan[0];return this.isMember(e)?{bend:n.bend+this.chan[e].bend,press:this.chan[e].press}:null}noteOn(e,n=.8,r=0){this.held=this.held.filter(a=>!(a.note===e&&a.ch===r)),this.held.push({note:e,vel:n,ch:r});let s=this.exprFor(r);if(this.legato){let a=this.voices[0],i=a.v.on;s&&(a.v.setExpr("bend",s.bend),a.v.setExpr("press",s.press)),a.v.noteOn(e,n,i),a.note=e,a.ch=r;return}let o=this.voices.find(a=>!a.v.active)??this.voices.reduce((a,i)=>a.age<i.age?a:i);s&&(o.v.setExpr("bend",s.bend),o.v.setExpr("press",s.press)),o.v.noteOn(e,n,!1),o.note=e,o.ch=r,o.age=++this.clock}noteOff(e,n=0){let r=this.members>0;if(this.held=this.held.filter(s=>!(s.note===e&&(!r||s.ch===n))),this.legato){let s=this.voices[0];if(s.note!==e)return;let o=this.held.at(-1);o?(s.v.noteOn(o.note,o.vel,!0),s.note=o.note,s.ch=o.ch):s.v.noteOff();return}for(let s of this.voices)s.note===e&&s.v.on&&(!r||s.ch===n)&&s.v.noteOff()}setExpr(e,n){for(let r of this.voices)r.v.setExpr(e,n)}allOff(){this.held=[];for(let e of this.voices)e.v.on&&e.v.noteOff()}sendExpr(e,n){if(this.members>0&&n===0){if(e!=="bend"){for(let r of this.voices)this.isMember(r.ch)||r.v.setExpr(e,this.chan[0][e]);return}for(let r of this.voices)r.v.setExpr("bend",this.chan[0].bend+(this.isMember(r.ch)?this.chan[r.ch].bend:0))}else if(this.isMember(n))for(let r of this.voices)r.ch===n&&r.v.setExpr(e,e==="bend"?this.chan[0].bend+this.chan[n].bend:this.chan[n].press);else this.setExpr(e,this.chan[n][e])}dataEntry(e,n,r){let s=this.chan[e],[o,a]=s.rpn;if(o===0){if(a===0)s.range=n+(r??0)/100;else if(a===6&&e===0){this.members=Math.min(15,n);for(let i=1;i<16;i++)this.chan[i].range=this.isMember(i)?48:2}}}midi([e,n=0,r=0]){let s=e&240,o=e&15,a=this.chan[o];s===144&&r>0?this.noteOn(n,r/127,o):s===128||s===144&&r===0?this.noteOff(n,o):s===176&&n===1?this.setExpr("mod",r/127):s===176&&(n===2||n===11)?(a.press=r/127,this.sendExpr("press",o)):s===208?(a.press=n/127,this.sendExpr("press",o)):s===224?(a.bend=((r<<7|n)-8192)/8192*a.range,this.sendExpr("bend",o)):s===176&&n===101?a.rpn[0]=r:s===176&&n===100?a.rpn[1]=r:s===176&&n===6?(a.msb=r,this.dataEntry(o,r,0)):s===176&&n===38?this.dataEntry(o,a.msb??0,r):s===176&&(n===123||n===120)&&this.allOff()}render(e,n=0,r=e.length){for(let s of this.voices)(s.v.active||s.v.on)&&s.v.render(e,n,r)}};function Ct(t,e,n,{sampleRate:r=44100,tail:s=1,voices:o=8,legato:a=!1,press:i=null,mod:d=null,gain:h=.5,assets:u=null}={}){let m=new nt(t,r,{voices:o,legato:a});u&&m.setAssets(u),m.setParams(e);let c=Math.max(0,...n.map(x=>x.t+x.dur))+s,b=Math.ceil(c*r),l=new Float32Array(b),g=[];for(let x of n)g.push({f:Math.round(x.t*r),on:!0,x}),g.push({f:Math.round((x.t+x.dur)*r),on:!1,x});for(let[x,z]of[["press",i],["mod",d]])for(let A of z??[])g.push({f:Math.round(A.t*r),expr:x,v:A.v});g.sort((x,z)=>x.f-z.f||(x.on===!1?-1:1));let M=0;for(let x=0;x<b;x+=64){let z=Math.min(b,x+64),A=x;for(;M<g.length&&g[M].f<z;){let y=g[M++],C=Math.max(A,y.f);C>A&&(m.render(l,A,C),A=C),y.expr?m.setExpr(y.expr,y.v):y.on?m.noteOn(y.x.n,y.x.vel??.8):m.noteOff(y.x.n)}A<z&&m.render(l,A,z)}for(let x=0;x<b;x++)l[x]*=h;return l}var gr=[f("shape","Wave",0,1,.2,{ends:["saw","pulse"]}),f("width","Pulse width",.05,.5,.5,{ends:["thin","square"]}),f("detune","Second oscillator",-24,24,.1,{ends:["below","above"],group:"colour"}),f("osc2","Second level",0,1,.4,{ends:["off","equal"]}),f("sub","Sub octave",0,1,.2,{ends:["off","heavy"]}),f("noise","Noise",0,1,.02,{ends:["clean","breathy"]}),f("cutoff","Cutoff",40,16e3,1800,{curve:"exp",ends:["dark","open"],group:"filter"}),f("resonance","Resonance",0,.95,.25,{ends:["smooth","ringing"],group:"filter"}),f("envAmount","Filter sweep",-4,6,2,{ends:["closes","opens"],group:"filter"}),f("fdecay","Sweep time",.01,4,.35,{curve:"exp",ends:["snap","slow"],group:"filter"}),f("keytrack","Key follow",0,1,.5,{ends:["fixed","follows"],group:"filter"}),f("drive","Drive",0,1,.1,{ends:["clean","saturated"]}),...ee],Tt=class extends K{constructor(e){super(e),this.o1=new Ae,this.o2=new Ae,this.so=new Ae,this.f=new X(e),this.fe=new re(e),this.rng=new Q(7)}setParams(e){super.setParams(e),this.fe.set(e.fdecay*3)}strike(){this.fe.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch),i=a/o,d=a*2**(s.detune/12)/o,h=a/2/o,u=s.cutoff*(a/261.6)**s.keytrack,m=this.gain,c=1+s.drive*6,b=1/(1+s.osc2+s.sub);for(let l=n;l<r;l++){if((l&15)===0){let x=s.envAmount*this.fe.v*(.4+.6*this.vel)+this.press*1.5+this.mod;this.f.set(u*2**x,s.resonance)}this.fe.next();let g=(this.o1.next(i,s.shape,s.width)+s.osc2*this.o2.next(d,s.shape,s.width)+s.sub*this.so.next(h,1,.5))*b;g+=s.noise*this.rng.noise();let M=this.f.run(g);s.drive>0&&(M=Math.tanh(M*c)/Math.tanh(c)),e[l]+=M*this.env.next()*m*.7}}},Un={id:"subtractive",name:"Subtractive",family:"subtractive",summary:"Bright oscillators carved by a resonant filter with its own sweep.",lesson:"Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.",params:gr,Voice:Tt,presets:{"Round bass":{shape:0,detune:-12,osc2:.5,sub:.6,cutoff:260,resonance:.3,envAmount:2.5,fdecay:.18,attack:.002,decay:.4,sustain:.6,release:.08},"Soft brass":{shape:0,detune:.08,osc2:.7,cutoff:500,resonance:.1,envAmount:2.2,fdecay:.5,attack:.06,sustain:.85,release:.25},"Hollow lead":{shape:1,width:.32,detune:12,osc2:.25,cutoff:2400,resonance:.45,envAmount:.8,fdecay:.3,attack:.01,sustain:.9,release:.2}}};var It=[{name:"stack",carriers:[0],mods:[[1],[2],[3],[]]},{name:"two into one",carriers:[0],mods:[[1],[2,3],[],[]]},{name:"branch",carriers:[0],mods:[[1,2],[],[3],[]]},{name:"three into one",carriers:[0],mods:[[1,2,3],[],[],[]]},{name:"two pairs",carriers:[0,2],mods:[[1],[],[3],[]]},{name:"one into three",carriers:[0,1,2],mods:[[3],[3],[3],[]]},{name:"pair and two",carriers:[0,1,2],mods:[[3],[],[],[]]},{name:"organ",carriers:[0,1,2,3],mods:[[],[],[],[]]}],br=[f("algorithm","Algorithm",0,7,0,{curve:"int",choices:It.map(t=>t.name)}),f("r1","Op 1 ratio",.5,4,1,{curve:"exp",group:"ratios"}),f("r2","Op 2 ratio",.5,16,1,{curve:"exp",group:"ratios"}),f("r3","Op 3 ratio",.5,16,2,{curve:"exp",group:"ratios"}),f("r4","Op 4 ratio",.5,16,3,{curve:"exp",group:"ratios"}),f("l2","Op 2 depth",0,1,.45,{ends:["pure","biting"],group:"depths"}),f("l3","Op 3 depth",0,1,.2,{group:"depths"}),f("l4","Op 4 depth",0,1,.1,{group:"depths"}),f("d2","Op 2 fall",.02,8,1,{curve:"exp",ends:["quick","lasting"],group:"falls"}),f("d3","Op 3 fall",.02,8,.5,{curve:"exp",group:"falls"}),f("d4","Op 4 fall",.02,8,.3,{curve:"exp",group:"falls"}),f("modSustain","Brightness that stays",0,1,.3,{ends:["settles","stays bright"],group:"falls"}),f("feedback","Op 4 feedback",0,1,0,{ends:["sine","saw-like"]}),f("velIndex","Velocity to brightness",0,1,.6,{ends:["even","harder is brighter"]}),...ee],Et=t=>8*t*t,Pt=class extends K{constructor(e){super(e),this.ph=new Float64Array(4),this.y=new Float64Array(4),this.fb=[0,0],this.me=[new re(e),new re(e),new re(e)]}setParams(e){super.setParams(e),this.me[0].set(e.d2),this.me[1].set(e.d3),this.me[2].set(e.d4),this.alg=It[e.algorithm]??It[0]}strike(){for(let e of this.me)e.strike(1);this.ph.fill(0)}render(e,n,r){let s=this.p,o=W(this.pitch),a=this.sr,i=this.alg,d=[s.r1,s.r2,s.r3,s.r4].map((x,z)=>o*(z===0?x:x*s.r1)/a),h=1-s.velIndex+s.velIndex*this.vel*1.4,u=1+this.press*.8+this.mod*.5,m=[0,Et(s.l2),Et(s.l3),Et(s.l4)],c=[3,2,1,0],b=s.modSustain,l=i.carriers,g=1/l.length,M=[0,1,2,3].map(x=>l.includes(x));for(let x=n;x<r;x++){let z=[1,0,0,0];for(let y=1;y<4;y++)z[y]=M[y]?Math.min(1,m[y]*.5+.2):m[y]*(b+(1-b)*this.me[y-1].next())*h*u;for(let y of c){let C=0;for(let q of i.mods[y])C+=this.y[q];y===3&&(C+=s.feedback*1.6*(this.fb[0]+this.fb[1])*.5);let E=Math.sin(oe*this.ph[y]+C);y===3&&(this.fb[1]=this.fb[0],this.fb[0]=E),this.y[y]=E*(M[y]?1:z[y]),this.ph[y]+=d[y],this.ph[y]>=1&&(this.ph[y]-=1)}let A=0;for(let y of l)A+=this.y[y]*(y===0?1:z[y]);e[x]+=A*g*this.env.next()*this.gain*.6}}},Wn={id:"fm",name:"FM",family:"frequency modulation",summary:"Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.",lesson:"Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.",params:br,Voice:Pt,presets:{"Struck tine":{algorithm:4,r1:1,r2:1,r3:7,r4:14,l2:.35,l4:.3,d2:1.5,d4:.25,modSustain:.05,attack:.001,decay:3,sustain:0,release:.3},Bell:{algorithm:0,r1:1,r2:3.5,r3:1.41,r4:1,l2:.55,l3:.3,l4:0,d2:4,d3:2,modSustain:0,attack:.001,decay:6,sustain:0,release:1.5},"FM bass":{algorithm:0,r1:.5,r2:1,r3:1,l2:.5,l3:.25,d2:.25,d3:.15,modSustain:.2,feedback:.3,attack:.001,decay:.6,sustain:.5,release:.08},"Reedy pad":{algorithm:2,r1:1,r2:2,r3:1,r4:3,l2:.3,l3:.25,l4:.2,d2:2,d3:3,d4:2,modSustain:.7,attack:.3,decay:1,sustain:.9,release:.8}}};var he=48,vr=[f("tilt","Slope",-18,0,-6,{ends:["dark","bright"]}),f("oddEven","Odd against even",-1,1,0,{ends:["even only","odd only"]}),f("formant","Resonance at",150,6e3,1200,{curve:"exp",ends:["low","high"],group:"colour"}),f("formantGain","Resonance",0,30,6,{ends:["none","strong"],group:"colour"}),f("formantWidth","Resonance width",.15,3,.8,{curve:"exp",ends:["narrow","wide"],group:"colour"}),f("stretch","Stretch",0,1,0,{ends:["harmonic","stretched like a piano"],group:"colour"}),f("upperFade","Upper partials fade",0,1,.2,{ends:["together","upper first"],group:"shape"}),f("partials","Partials",1,he,32,{ends:["few","many"]}),f("shimmer","Shimmer",0,1,.05,{ends:["still","alive"]}),...ee];function xr(t,e){let n=new Float64Array(he);for(let o=1;o<=he;o++){let a=10**(t.tilt*Math.log2(o)/20),i=o%2===1;o>1&&(a*=i?Math.min(1,1+t.oddEven):Math.min(1,1-t.oddEven));let d=Math.log2(o*e/t.formant)/t.formantWidth;a*=10**(t.formantGain*Math.exp(-d*d)/20);let h=t.partials-o+1;a*=h>=1?1:Math.max(0,h),n[o-1]=a}let r=0;for(let o of n)r+=o*o;let s=1/Math.sqrt(r||1);for(let o=0;o<he;o++)n[o]*=s;return n}var Ft=class extends K{constructor(e){super(e),this.ph=new Float64Array(he),this.fade=new Float64Array(he),this.rng=new Q(11),this.drift=new Float64Array(he)}strike(){this.fade.fill(1);for(let e=0;e<he;e++)this.ph[e]=this.rng.next()}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch),i=xr(s,a),d=.0012*s.stretch*s.stretch,h=1+this.press*.5+this.mod*.3,u=new Float64Array(he),m=new Float64Array(he),c=0;for(let l=1;l<=he;l++){let g=l*a*Math.sqrt(1+d*l*l);if(g>o*.45||i[l-1]<1e-5)break;c=l,u[l-1]=g/o;let M=Math.max(.03,s.decay/(1+s.upperFade*6*Math.log2(l)));m[l-1]=l===1||s.upperFade===0?1:Math.exp(-6.9/(M*o)),i[l-1]*=h**Math.log2(l)}for(let l=0;l<c;l++)this.drift[l]+=(this.rng.noise()*.5-this.drift[l])*.05;let b=this.gain*.5;for(let l=n;l<r;l++){let g=0;for(let M=0;M<c;M++)g+=Math.sin(oe*this.ph[M])*i[M]*this.fade[M],this.fade[M]*=m[M],this.ph[M]+=u[M]*(1+s.shimmer*.0015*this.drift[M]),this.ph[M]>=1&&(this.ph[M]-=1);e[l]+=g*this.env.next()*b}}},Kn={id:"additive",name:"Additive",family:"additive",summary:"Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.",lesson:"Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.",params:vr,Voice:Ft,presets:{"Hollow wood":{tilt:-9,oddEven:.85,formant:900,formantGain:4,upperFade:.4,attack:.02,decay:1.5,sustain:.8},"Glass bowl":{tilt:-4,stretch:.8,upperFade:.6,partials:12,attack:.003,decay:5,sustain:0,release:1.5},"Choir ah":{tilt:-10,formant:750,formantGain:18,formantWidth:.5,shimmer:.5,attack:.25,sustain:.9,release:.6}}};var Ve=ue.length-1,Se=class{constructor(e=Vn()){this.tables=e,this.ph=0}next(e,n){let r=this.tables,s=Hn(e),o=V(Math.floor(n),0,r.length-1),a=n-o,i=zt(r[o],s,this.ph);return a>1e-4&&o+1<r.length&&(i+=(zt(r[o+1],s,this.ph)-i)*a),this.ph+=e,this.ph>=1&&(this.ph-=1),i}},wr=[f("position","Wave",0,Ve,4,{ends:[ue[0],ue[Ve]]}),f("sweep","Wave sweep",-Ve,Ve,3,{ends:["sweeps down","sweeps up"],group:"motion"}),f("sweepTime","Sweep time",.02,6,.6,{curve:"exp",ends:["quick","slow"],group:"motion"}),f("velPos","Velocity to wave",-6,6,1.5,{group:"motion"}),f("lfoRate","Wobble rate",.05,12,.8,{curve:"exp",group:"motion"}),f("lfoDepth","Wobble depth",0,4,0,{ends:["still","wide"],group:"motion"}),f("unison","Second voice detune",0,40,6,{ends:["one voice","wide chorus"]}),f("cutoff","Cutoff",80,18e3,9e3,{curve:"exp",ends:["dark","open"],group:"filter"}),f("resonance","Resonance",0,.9,.1,{group:"filter"}),...ee],$t=class extends K{constructor(e){super(e),this.a=new Se,this.b=new Se,this.b.ph=.37,this.sw=new re(e),this.f=new X(e),this.lfo=0}setParams(e){super.setParams(e),this.sw.set(e.sweepTime*3)}strike(){this.sw.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch),i=a/o,d=2**(s.unison/1200),h=s.unison>.5?.5:0,u=s.position+s.velPos*(this.vel-.6)+this.press*3+this.mod*2;this.f.set(s.cutoff*(1+this.press),s.resonance);let m=s.lfoRate/o;for(let c=n;c<r;c++){this.lfo+=m,this.lfo>=1&&(this.lfo-=1);let b=V(u+s.sweep*(1-this.sw.next())+s.lfoDepth*Math.sin(2*Math.PI*this.lfo),0,Ve),l=this.a.next(i,b);h&&(l=(l+this.b.next(i*d,b))*.6),e[c]+=this.f.run(l)*this.env.next()*this.gain*.5}}},Yn={id:"wavetable",name:"Wavetable",family:"wavetable",summary:"A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.",lesson:"A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.",params:wr,Voice:$t,presets:{"Opening vowel":{position:6,sweep:2,sweepTime:.8,velPos:1,attack:.02,sustain:.8},"Glass sweep":{position:10,sweep:4,sweepTime:2.5,lfoDepth:.4,lfoRate:.3,unison:9,attack:.15,sustain:.9,release:1.2}}};var st=ue.length,yr=[f("start","First wave",0,st-1,9,{curve:"int",choices:ue}),f("stride","Step between waves",-7,7,3,{curve:"int"}),f("steps","Steps",2,8,4,{curve:"int"}),f("rate","Steps a second",.3,40,4,{curve:"exp",ends:["slow","a buzz"],group:"motion"}),f("glide","Glide between steps",0,1,.5,{ends:["hard cuts","smooth"],group:"motion"}),f("loop","Loop",0,2,1,{curve:"int",choices:["once","around","back and forth"],group:"motion"}),f("velRate","Velocity to rate",0,1,.3,{group:"motion"}),f("cutoff","Cutoff",80,18e3,7e3,{curve:"exp",group:"filter"}),f("resonance","Resonance",0,.9,.15,{group:"filter"}),...ee];function kr(t){let e=[];for(let n=0;n<t.steps;n++)e.push(((t.start+n*t.stride)%st+st)%st);return e}function Zn(t,e){let n=t.steps;if(t.loop===0)return Math.min(e,n-1);if(t.loop===1)return e%n;let r=2*(n-1)||1,s=e%r;return s<n-1?s:r-s}var Ot=class extends K{constructor(e){super(e),this.r=new Se,this.f=new X(e),this.t=0}setParams(e){super.setParams(e),this.seq=kr(e)}strike(){this.t=0}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch)/o,i=this.seq,d=s.rate*(1+s.velRate*(this.vel-.5)*2)*(1+this.mod)/o;this.f.set(s.cutoff*(1+this.press*2),s.resonance);let h=1/Math.max(.02,s.glide);for(let u=n;u<r;u++){this.t+=d;let m=Math.floor(this.t),c=this.t-m,b=i[Zn(s,m)],l=i[Zn(s,m+1)],g=s.loop===0&&m>=s.steps-1?0:Math.min(1,Math.max(0,(c-(1-1/h))*h)),M=this.r.ph,x=this.r.next(a,b),z=x;if(g>0&&l!==b){let A=this.r.ph;this.r.ph=M;let y=this.r.next(a,l);this.r.ph=A,z=x+(y-x)*g}e[u]+=this.f.run(z)*this.env.next()*this.gain*.5}}},Jn={id:"wavesequence",name:"Wavesequence",family:"wavesequence",summary:"Steps through a list of waves as the note holds, gliding or cutting between them.",lesson:"Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.",params:yr,Voice:Ot,presets:{"Shifting organ":{start:4,stride:1,steps:4,rate:.8,glide:.9,attack:.05,sustain:.9,release:.5},"Glass rhythm":{start:14,stride:-5,steps:6,rate:8,glide:.1,loop:1,attack:.002,decay:1.5,sustain:.4}}};var Mr=ue.length,rt=(t,e,n)=>f(t,e,0,Mr-1,n,{curve:"int",choices:ue,group:"corners"}),Ar=[rt("a","Corner A",0),rt("b","Corner B",9),rt("c","Corner C",7),rt("d","Corner D",14),f("x","Left to right",0,1,.3,{ends:["A and C","B and D"],group:"place"}),f("y","Top to bottom",0,1,.3,{ends:["A and B","C and D"],group:"place"}),f("pathX","Path across",-1,1,.4,{group:"motion"}),f("pathY","Path down",-1,1,.2,{group:"motion"}),f("pathTime","Path time",.05,8,1.2,{curve:"exp",group:"motion"}),f("orbitRate","Orbit rate",.03,6,.3,{curve:"exp",group:"motion"}),f("orbit","Orbit size",0,.5,.05,{group:"motion"}),f("cutoff","Cutoff",80,18e3,8e3,{curve:"exp",group:"filter"}),f("resonance","Resonance",0,.9,.1,{group:"filter"}),...ee],Nt=class extends K{constructor(e){super(e),this.r=[0,1,2,3].map(n=>{let r=new Se;return r.ph=n*.25,r}),this.path=new re(e),this.f=new X(e),this.lfo=0}setParams(e){super.setParams(e),this.path.set(e.pathTime*3)}strike(){this.path.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch)/o,i=[s.a,s.b,s.c,s.d];this.f.set(s.cutoff,s.resonance);let d=s.orbitRate/o;for(let h=n;h<r;h++){let u=1-this.path.next();this.lfo+=d,this.lfo>=1&&(this.lfo-=1);let m=V(s.x+s.pathX*u+s.orbit*Math.cos(2*Math.PI*this.lfo)+this.mod*.5,0,1),c=V(s.y+s.pathY*u+s.orbit*Math.sin(2*Math.PI*this.lfo)+this.press*.5,0,1),b=[(1-m)*(1-c),m*(1-c),(1-m)*c,m*c],l=0;for(let g=0;g<4;g++)l+=this.r[g].next(a,i[g])*b[g];e[h]+=this.f.run(l)*this.env.next()*this.gain*.55}}},Qn={id:"vector",name:"Vector",family:"vector",summary:"Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.",lesson:"Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.",params:Ar,Voice:Nt,presets:{"Journey pad":{a:3,b:7,c:12,d:14,x:.1,y:.1,pathX:.7,pathY:.6,pathTime:3,orbit:.1,attack:.4,sustain:.9,release:1.5},"Breathing reed":{a:6,b:13,c:3,d:15,x:.2,y:.5,pathX:.3,pathY:-.3,pathTime:.4,orbit:.03,orbitRate:5,attack:.05,sustain:.85}}};var ot=["saw","square","pulse","resonant saw","resonant triangle"],Sr=[f("wave","Wave",0,ot.length-1,0,{curve:"int",choices:ot}),f("dcw","Bend",0,1,.4,{ends:["cosine","fully bent"]}),f("dcwEnv","Bend on strike",0,1,.5,{group:"motion"}),f("dcwTime","Bend settle",.01,6,.5,{curve:"exp",group:"motion"}),f("line2","Second line",0,1,0,{ends:["off","equal"]}),f("detune","Second line detune",0,30,8,{ends:["unison","wide"]}),f("line2Wave","Second line wave",0,ot.length-1,1,{curve:"int",choices:ot}),...ee];function Xn(t,e,n){let r=.5-.49*n,s=o=>o<r?o*.5/r:.5+(o-r)*.5/(1-r);switch(t){case 0:return-Math.cos(oe*s(e));case 1:{let o=e*2%1,a=s(o);return Math.cos(Math.PI*a)*(e<.5?1:-1)}case 2:{let o=1-.95*n;return e<o?-Math.cos(oe*e/o):-1}case 3:return(1-e)*Math.cos(oe*e*(1+n*14))*1.2;default:return(e<.5?2*e:2-2*e)*Math.cos(oe*e*(1+n*14))*1.2}}var Bt=class extends K{constructor(e){super(e),this.ph=0,this.ph2=.3,this.de=new re(e)}setParams(e){super.setParams(e),this.de.set(e.dcwTime*3)}strike(){this.de.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch),i=a/o,d=i*2**(s.detune/1200),h=Math.min(1,1800/a);for(let u=n;u<r;u++){let m=Math.min(1,(s.dcw+s.dcwEnv*this.de.next()*this.vel+this.press*.4+this.mod*.3)*h),c=Xn(s.wave,this.ph,m);s.line2>0&&(c=(c+s.line2*Xn(s.line2Wave,this.ph2,m))/(1+s.line2)),this.ph+=i,this.ph>=1&&(this.ph-=1),this.ph2+=d,this.ph2>=1&&(this.ph2-=1),e[u]+=c*this.env.next()*this.gain*.5}}},es={id:"phasedist",name:"Phase distortion",family:"phase distortion",summary:"A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.",lesson:"Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.",params:Sr,Voice:Bt,presets:{"CZ-ish brass":{wave:0,dcw:.2,dcwEnv:.7,dcwTime:.4,line2:.6,detune:9,attack:.04,sustain:.8},"Resonant pluck":{wave:3,dcw:.1,dcwEnv:.9,dcwTime:.25,attack:.001,decay:.8,sustain:.1,release:.15}}};var zr=[f("fold","Fold",0,1,.35,{ends:["sine","folded many times"]}),f("symmetry","Symmetry",-1,1,0,{ends:["lopsided low","lopsided high"]}),f("foldEnv","Fold on strike",0,1,.4,{ends:["steady","bursts open"],group:"motion"}),f("foldTime","Fold settle",.01,4,.3,{curve:"exp",group:"motion"}),f("modRatio","Modulator ratio",.25,8,2,{curve:"exp",group:"source"}),f("modIndex","Modulator depth",0,1,.1,{group:"source"}),f("triangle","Triangle core",0,1,0,{ends:["sine","triangle"],group:"source"}),f("gate","Low-pass gate",0,1,.7,{ends:["loudness only","loudness and brightness"],group:"gate"}),f("gateRes","Gate resonance",0,.9,.2,{group:"gate"}),...ee],ts=(t,e,n)=>Math.sin(Math.PI/2*(t*e+n)),Dt=class extends K{constructor(e){super(e),this.ph=0,this.mph=0,this.fe=new re(e),this.lpg=new X(e)}setParams(e){super.setParams(e),this.fe.set(e.foldTime*3)}strike(){this.fe.strike(1)}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch),i=a/o,d=i*s.modRatio,h=Math.min(1,2500/a);for(let u=n;u<r;u++){let m=this.env.next(),c=this.fe.next()*this.vel,b=1+(s.fold+s.foldEnv*c+this.press*.5+this.mod*.3)*9*h,l=Math.sin(oe*this.mph)*s.modIndex*4,g=Math.sin(oe*this.ph+l),M=2/Math.PI*Math.asin(g),x=g+(M-g)*s.triangle,z=ts(x,b,s.symmetry*.5)-ts(0,b,s.symmetry*.5)*.5;(u&15)===0&&this.lpg.set(Math.min(o*.45,80+18e3*(1-s.gate+s.gate*m)**2),s.gateRes),z=this.lpg.run(z),this.ph+=i,this.ph>=1&&(this.ph-=1),this.mph+=d,this.mph>=1&&(this.mph-=1),e[u]+=z*m*this.gain*.5}}},ns={id:"wavefold",name:"Wavefolding",family:"waveshaping",summary:"A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.",lesson:"Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.",params:zr,Voice:Dt,presets:{"Bongo ping":{fold:.15,foldEnv:.8,foldTime:.08,gate:1,gateRes:.4,attack:.001,decay:.35,sustain:0,release:.2},"Rubber lead":{fold:.45,symmetry:.3,foldEnv:.3,modRatio:1,modIndex:.15,gate:.4,attack:.01,sustain:.85}}};var ss=[{name:"a",f:[730,1090,2440]},{name:"e",f:[530,1840,2480]},{name:"i",f:[270,2290,3010]},{name:"o",f:[570,840,2410]},{name:"u",f:[300,870,2240]}],Lr=[1,.5,.25],Cr=[f("vowel","Vowel",0,4,0,{ends:["a","u"]}),f("vowelEnv","Vowel move on strike",-2,2,0,{group:"motion"}),f("vowelTime","Vowel move time",.02,3,.3,{curve:"exp",group:"motion"}),f("shift","Mouth size",.6,1.8,1,{curve:"exp",ends:["large","small"]}),f("width","Resonance",.3,.97,.8,{ends:["broad","sharp"]}),f("buzz","Buzz",0,1,.6,{ends:["soft","pressed"]}),f("breathy","Breath",0,1,.1,{ends:["clear","whispered"]}),f("vibrato","Vibrato",0,1,.25,{group:"expression"}),f("vibRate","Vibrato rate",3,8,5.5,{group:"expression"}),...ee];function Tr(t){t=V(t,0,4);let e=Math.min(3,Math.floor(t)),n=t-e;return ss[e].f.map((r,s)=>r+(ss[e+1].f[s]-r)*n)}var jt=class extends K{constructor(e){super(e),this.o=new Ae,this.bp=[new X(e),new X(e),new X(e)],this.rng=new Q(13),this.vib=0,this.t=0}strike(){this.t=0}render(e,n,r){let s=this.p,o=this.sr,a=s.vibRate/o;for(let i=n;i<r;i++){if((i&31)===0){let c=s.vowelEnv*Math.exp(-this.t/s.vowelTime),b=Tr(s.vowel+s.vowelEnv-c+this.mod*2);for(let l=0;l<3;l++)this.bp[l].set(b[l]*s.shift,s.width)}this.t+=1/o,this.vib+=a,this.vib>=1&&(this.vib-=1);let d=1+Math.sin(2*Math.PI*this.vib)*s.vibrato*.008*Math.min(1,this.t*2),h=W(this.pitch)*d/o,u=this.o.next(h,s.buzz,.1+.3*(1-s.buzz))*(1-s.breathy)+this.rng.noise()*s.breathy*1.5,m=0;for(let c=0;c<3;c++)this.bp[c].run(u),m+=this.bp[c].bp*Lr[c];e[i]+=m*this.env.next()*this.gain*(.6+this.press*.4)}}},rs={id:"formant",name:"Formant",family:"source and filter",summary:"A buzz through three resonances that glide between vowels, with breath that keeps the vowel.",lesson:"Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.",params:Cr,Voice:jt,presets:{"Choir oo":{vowel:4,shift:1.1,width:.85,buzz:.3,breathy:.2,vibrato:.35,attack:.25,sustain:.9,release:.6},"Talking bass":{vowel:1,vowelEnv:-1,vowelTime:.15,shift:.8,buzz:.9,attack:.005,decay:.5,sustain:.6,release:.1}}};var Er=[f("bright","Brightness",0,1,.6,{ends:["nylon","steel"]}),f("t60","Ring",.1,20,3,{curve:"exp",ends:["muted","rings on"]}),f("pick","Pick position",.02,.5,.15,{ends:["by the bridge","mid string"]}),f("hardness","Pluck",0,1,.7,{ends:["finger","hard pick"]}),f("stretch","Stiffness",0,1,.1,{ends:["slack","stiff like a piano wire"]}),f("body","Body",0,1,.3,{ends:["bare string","boxy body"]}),f("bodyHz","Body size",80,800,200,{curve:"exp",ends:["large","small"]}),f("release","Damping on release",.01,2,.15,{curve:"exp",ends:["stops","rings"],group:"shape"}),f("velocity","Velocity",0,1,.7,{ends:["even","touchy"],group:"shape"})],Rt=class extends K{constructor(e){super(e),this.d=new Ee(Math.ceil(e/20)+8),this.lp=new ke,this.ap=[new _e,new _e],this.ex=new ke,this.rng=new Q(3),this.b1=new X(e),this.b2=new X(e),this.level=0,this.burst=null,this.k=0,this.y1=0}setParams(e){this.p=e,this.b1.set(e.bodyHz,.7),this.b2.set(e.bodyHz*4.3,.6)}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,!r&&(this.gain=this.velGain(n),this.level=1,this.strike())}noteOff(){this.on=!1}get active(){return this.level>1e-4||this.on}strike(){let e=this.p,n=this.sr,r=Math.max(2,Math.round(n/W(this.pitch)));this.ex.setHz(400+(e.hardness*(.5+this.vel*.5))**2*12e3,n);let s=new Float32Array(r),o=new Float32Array(r),a=Math.max(1,Math.round(e.pick*r));for(let d=0;d<r;d++)s[d]=this.ex.run(this.rng.noise());for(let d=0;d<r;d++)o[d]=s[d]-(d>=a?s[d-a]:0);let i=0;for(let d of o)i+=d;i/=r;for(let d=0;d<r;d++)o[d]-=i;this.burst=o,this.k=0}render(e,n,r){let s=this.p,o=this.sr,a=W(this.pitch),i=2*Math.PI*a/o,d=V(.05+s.bright*.94+this.press*.05,.02,.999),h=1-d,u=Math.atan2(h*Math.sin(i),1-h*Math.cos(i))/i,m=-.6*s.stretch,c=(1-m)/(1+m);for(let x of this.ap)x.a=m;let b=V(o/a-u-(s.stretch>0?2*c:0),2,this.d.buf.length-4),l=10**(-3/(s.t60*a)),g=10**(-3/(s.release*a)),M=this.on?l:Math.min(l,g);for(let x=n;x<r;x++){let z=0;this.burst&&this.k<this.burst.length&&(z=this.burst[this.k++]);let A=this.d.read(b);A=d*A+h*this.y1,this.y1=A,s.stretch>0&&(A=this.ap[1].run(this.ap[0].run(A))),A*=M,this.d.write(A+z),this.b1.run(A),this.b2.run(A);let y=A+s.body*(this.b1.bp*1.2+this.b2.bp*.6);this.level=this.level*.999+Math.abs(A)*.001,e[x]+=y*this.gain*.8}}},os={id:"karplus",name:"Karplus-Strong",family:"physical model",summary:"A plucked string: noise round a loop one period long, duller each time round.",lesson:"Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.",params:Er,Voice:Rt,presets:{Nylon:{bright:.35,t60:2.5,pick:.2,hardness:.4,body:.5,bodyHz:110},Steel:{bright:.75,t60:5,pick:.1,hardness:.85,body:.25,bodyHz:180},"Koto-ish":{bright:.6,t60:3,pick:.06,hardness:.9,stretch:.3,body:.15},"Muted bass":{bright:.2,t60:.6,pick:.25,hardness:.3,body:.6,bodyHz:90,release:.05}}};var at=[{name:"string",modes:Array.from({length:24},(t,e)=>e+1)},{name:"bar",modes:[1,2.756,5.404,8.933,13.344,18.64,24.81,31.87,39.81]},{name:"marimba bar",modes:[1,3.99,9.2,10.2,15,21.4,27.2]},{name:"bell",modes:[.5,1,1.19,1.5,2,2.51,2.66,3.01,4,4.24,5.42,6]},{name:"plate",modes:[1,2.5,4,5,6.5,8.5,9,10,12.5,13,16,17]},{name:"drum skin",modes:[1,1.594,2.136,2.296,2.653,2.918,3.156,3.501,3.6,4.06,4.15,4.6]},{name:"glass bowl",modes:[1,2.32,4.25,6.63,9.38,12.5]},{name:"pipe",modes:Array.from({length:12},(t,e)=>2*e+1)}],Ir=[f("material","Material",0,at.length-1,1,{curve:"int",choices:at.map(t=>t.name)}),f("spread","Mode spread",.6,1.4,1,{ends:["squeezed","spread"]}),f("bright","Brightness",-12,6,-3,{ends:["dark","bright"]}),f("t60","Ring",.05,15,2,{curve:"exp",ends:["dead","rings on"]}),f("damping","Upper modes fade",0,1,.5,{ends:["together","upper first"]}),f("position","Strike position",.02,.5,.2,{ends:["edge","centre"]}),f("hardness","Mallet",0,1,.6,{ends:["soft felt","hard"]}),f("noise","Strike noise",0,1,.1,{ends:["clean","scraped"]}),f("bow","Held rubbing",0,1,0,{ends:["struck","bowed"]}),f("release","Damping on release",.01,3,.3,{curve:"exp",group:"shape"}),f("velocity","Velocity",0,1,.7,{group:"shape"})],qt=class extends K{constructor(e){super(e),this.n=0,this.c1=new Float64Array(24),this.c2=new Float64Array(24),this.amp=new Float64Array(24),this.y1=new Float64Array(24),this.y2=new Float64Array(24),this.rng=new Q(5),this.mallet=0,this.malletLen=1,this.noiseLp=new ke,this.level=0}setParams(e){this.p=e}noteOn(e,n,r=!1){this.note=e,this.vel=n,this.on=!0,r||(this.gain=this.velGain(n),this.mallet=0,this.level=1)}noteOff(){this.on=!1}get active(){return this.on||this.level>1e-4}setup(){let e=this.p,n=this.sr,r=W(this.pitch),s=at[e.material]??at[1],o=this.on?1/0:e.release,a=0;for(let d=0;d<s.modes.length&&a<24;d++){let h=1+(s.modes[d]-1)*e.spread,u=r*h;if(u>n*.45||u<20)continue;let m=Math.min(o,e.t60/(1+e.damping*4*Math.log2(Math.max(1,h)))),c=10**(-3/(Math.max(.005,m)*n)),b=2*Math.PI*u/n;this.c1[a]=2*c*Math.cos(b),this.c2[a]=-c*c;let l=Math.abs(Math.sin(Math.PI*(d+1)*e.position));this.amp[a]=10**(e.bright*Math.log2(Math.max(1,h))/20)*(.25+.75*l)*Math.sin(b)*(1-c*c)*40,a++}this.n=a;let i=e.hardness*(.6+.4*this.vel);this.malletLen=Math.max(2,Math.round(n*(.004-.0037*i))),this.noiseLp.setHz(500+i*8e3,n)}render(e,n,r){this.setup();let s=this.p,o=this.n,a=(s.bow+this.press*.6)*(this.on?1:0);for(let i=n;i<r;i++){let d=0;this.mallet<this.malletLen&&(d=.5-.5*Math.cos(2*Math.PI*this.mallet/this.malletLen),this.mallet++,d+=s.noise*this.rng.noise()*d),a>0&&(d+=a*.02*this.noiseLp.run(this.rng.noise()));let h=0;for(let u=0;u<o;u++){let m=this.c1[u]*this.y1[u]+this.c2[u]*this.y2[u]+d*this.amp[u];this.y2[u]=this.y1[u],this.y1[u]=m,h+=m}this.level=this.level*.999+Math.abs(h)*.001,e[i]+=h*this.gain*1.6}}},as={id:"modal",name:"Modal",family:"physical model",summary:"An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.",lesson:"A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.",params:Ir,Voice:qt,presets:{Marimba:{material:2,bright:-6,t60:1.2,damping:.7,position:.22,hardness:.45},"Church bell":{material:3,bright:-2,t60:9,damping:.4,position:.1,hardness:.9,noise:.05},Tom:{material:5,bright:-8,t60:.6,damping:.6,position:.3,hardness:.5,noise:.4},"Bowed glass":{material:6,bright:-2,t60:6,damping:.2,hardness:.1,bow:.6}}};var Pr=[f("mouth","Mouth",0,1,0,{curve:"int",choices:["reed (clarinet)","air jet (flute)"]}),f("breath","Breath",.2,1,.65,{ends:["soft","forced"]}),f("velBreath","Velocity to breath",0,1,.4,{ends:["even","harder blows harder"]}),f("noise","Air noise",0,1,.15,{ends:["pure","airy"]}),f("stiffness","Reed or jet stiffness",0,1,.5,{ends:["loose","stiff"]}),f("aperture","Reed opening or jet length",0,1,.5,{ends:["closed","open"]}),f("loss","Bore brightness",0,1,.5,{ends:["dark wood","bright metal"]}),f("vibrato","Vibrato",0,1,.1,{group:"expression"}),f("vibRate","Vibrato rate",3,8,5.2,{group:"expression"}),...ee],Ht=class extends K{constructor(e){super(e),this.bore=new Ee(Math.ceil(e/20)+8),this.jet=new Ee(Math.ceil(e/20)+8),this.lp=new ke,this.dc=0,this.dcx=0,this.rng=new Q(9),this.vib=0,this.out1=0,this.hp=0}strike(){this.bore.clear(),this.jet.clear(),this.lp.y=0}render(e,n,r){let s=this.p,o=this.sr,a=s.mouth>=1;this.lp.setHz(1500+s.loss**2*9e3,o);let i=2*Math.PI*W(this.pitch)/o,d=1-this.lp.c,h=Math.atan2(d*Math.sin(i),1-d*Math.cos(i))/i,u=V(s.breath*(1-s.velBreath+s.velBreath*(.5+this.vel))+this.press*.3,0,1.4),m=s.vibRate/o;for(let c=n;c<r;c++){this.vib+=m,this.vib>=1&&(this.vib-=1);let b=Math.sin(2*Math.PI*this.vib)*(s.vibrato*.006+this.mod*.01),l=W(this.pitch)*(1+b),g=this.env.next(),x=u*g*(1+s.noise*.25*this.rng.noise()),z;if(a){let y=V(o/(l*2/3)-h+1.2,4,this.bore.buf.length-4),C=-this.lp.run(this.bore.read(y)),E=C-this.dcx+.995*this.dc;this.dcx=C,this.dc=E,C=E;let q=x-.5*C;this.jet.write(q),q=this.jet.read(V(y*(.2+s.aperture*.3),2,this.jet.buf.length-4));let H=1+s.stiffness,N=q*H;N=V(N*(N*N-1),-1,1),this.bore.write(N+.5*C),z=this.bore.read(y)}else{let y=V(o/l/2-h,2,this.bore.buf.length-4),E=-.95*this.lp.run(this.bore.read(y))-x*.7,q=-.2-s.stiffness*.4,H=.55+s.aperture*.3,N=V(H+q*E,-1,1);this.bore.write(x*.7+E*N),z=this.bore.read(y)}let A=z-this.out1*.6;this.out1=z,e[c]+=A*this.gain*(a?.6:2.4)}}},is={id:"waveguide",name:"Waveguide wind",family:"physical model",summary:"A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.",lesson:"A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.",params:Pr,Voice:Ht,presets:{Clarinet:{mouth:0,breath:.6,stiffness:.5,aperture:.5,loss:.4,noise:.08,attack:.03,sustain:.95,release:.06},Flute:{mouth:1,breath:.75,noise:.35,stiffness:.3,aperture:.45,loss:.55,vibrato:.3,attack:.06,sustain:.95,release:.08}}};var it=null;function Fr(){if(it)return it;let t=44100,e=t*2,n=new Float32Array(e),r=W(60);for(let o=1;o<=24;o++){let a=(o%2?1:.5)/o,i=2.5/o**.6,d=1+4e-4*o*o;for(let h=0;h<e;h++)n[h]+=a*Math.sin(oe*r*o*d*h/t)*Math.exp(-6.9*h/(i*t))}let s=0;for(let o of n)s=Math.max(s,Math.abs(o));for(let o=0;o<e;o++)n[o]/=s;return it={data:n,sampleRate:t,root:60,lo:0,hi:127,velLo:0,velHi:127,name:"made here"},it}function ls(t,e,n){let r=t?.length?t:[Fr()],s=Math.round(n*127),o=r.filter(i=>e>=(i.lo??0)&&e<=(i.hi??127)&&s>=(i.velLo??0)&&s<=(i.velHi??127));return(o.length?o:r).reduce((i,d)=>Math.abs(d.root-e)<Math.abs(i.root-e)?d:i)}var cs=(t,e)=>{let n=Math.floor(e),r=e-n;return n+1<t.length?t[n]+(t[n+1]-t[n])*r:n<t.length?t[n]:0},$r=[f("start","Start later",0,.5,0,{ends:["from the attack","skip the attack"]}),f("tune","Tune",-100,100,0,{ends:["flat","sharp"]}),f("loop","Loop",0,1,0,{curve:"int",choices:["play through","loop the middle"]}),f("loopAt","Loop start",.05,.95,.4,{group:"loop"}),f("loopLen","Loop length",.01,.5,.15,{curve:"exp",group:"loop"}),f("cutoff","Cutoff",80,2e4,2e4,{curve:"exp",ends:["dark","as recorded"],group:"filter"}),f("velCutoff","Velocity to brightness",0,1,.3,{group:"filter"}),f("resonance","Resonance",0,.9,0,{group:"filter"}),...ee],_t=class extends K{constructor(e){super(e),this.f=new X(e),this.samples=[],this.zone=null,this.pos=0}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=ls(this.samples,this.note,this.vel),this.pos=this.p.start*this.zone.data.length}render(e,n,r){let s=this.p,o=this.zone??(this.strike(),this.zone),a=o.data,i=o.sampleRate/this.sr*2**((this.pitch-o.root)/12+s.tune/1200),d=Math.floor(o.loopStart??s.loopAt*a.length),h=Math.min(a.length-2,Math.floor(o.loopEnd??d+s.loopLen*a.length));this.f.set(s.cutoff*(1-s.velCutoff+s.velCutoff*this.vel)*(1+this.press),s.resonance);for(let u=n;u<r;u++){s.loop&&this.pos>=h&&h>d+8&&(this.pos-=h-d);let m=cs(a,this.pos);this.pos+=i,e[u]+=(s.cutoff>=19999?m:this.f.run(m))*this.env.next()*this.gain*.6}}},ds={id:"pcm",name:"PCM",family:"sample playback",needsSamples:!0,summary:"A recording played back at the note's pitch, looped or not, through a filter and an envelope.",lesson:"A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.",params:$r,Voice:_t,presets:{"As recorded":{},"Looped and soft":{start:.1,loop:1,loopAt:.3,loopLen:.2,cutoff:3e3,attack:.2,sustain:.9,release:.8}}},Or=[f("position","Where in the sound",0,1,.3,{ends:["the attack","the end"]}),f("scan","Travel",-1,1,.05,{ends:["backward","forward"],group:"motion"}),f("spread","Scatter",0,.5,.05,{ends:["one place","everywhere"],group:"motion"}),f("size","Grain size",.005,.4,.08,{curve:"exp",ends:["clicks","smears"]}),f("density","Grains a second",2,200,40,{curve:"exp",ends:["sparse","dense"]}),f("pitchJitter","Pitch scatter",0,100,5,{ends:["in tune","a cloud"]}),f("window","Grain edge",0,1,.2,{ends:["soft","hard"]}),f("cutoff","Cutoff",80,2e4,12e3,{curve:"exp",group:"filter"}),...ee],Vt=class extends K{constructor(e){super(e),this.samples=[],this.grains=[],this.acc=0,this.rng=new Q(17),this.f=new X(e),this.t=0,this.zone=null}setAssets(e){this.samples=e?.samples??[]}strike(){this.zone=ls(this.samples,this.note,this.vel),this.t=0,this.grains=[],this.acc=1}render(e,n,r){let s=this.p,o=this.sr,a=this.zone??(this.strike(),this.zone),i=a.data,d=a.sampleRate/o*2**((this.pitch-a.root)/12),h=Math.max(8,Math.round(s.size*o)),u=s.density*(1+this.press)/o;this.f.set(s.cutoff,.1);for(let m=n;m<r;m++){if(this.t+=1/o,this.acc+=u,this.acc>=1&&this.grains.length<64){this.acc-=1;let l=s.position+s.scan*this.t*.1+s.spread*this.rng.noise()+this.mod*.3;l=(l%1+1)%1;let g=s.pitchJitter*this.rng.noise();this.grains.push({pos:l*(i.length-h*2*d),inc:d*2**(g/1200),age:0,len:h})}let c=0;for(let l=this.grains.length-1;l>=0;l--){let g=this.grains[l],M=g.age/g.len,x=s.window*.45+.05,z=M<x?.5-.5*Math.cos(Math.PI*M/x):M>1-x?.5-.5*Math.cos(Math.PI*(1-M)/x):1;c+=cs(i,g.pos)*z,g.pos+=g.inc,g.age++,g.age>=g.len&&this.grains.splice(l,1)}let b=1/Math.sqrt(Math.max(1,s.density*s.size));e[m]+=this.f.run(c*b)*this.env.next()*this.gain*1.8}}},hs={id:"granular",name:"Granular",family:"granular",needsSamples:!0,summary:"Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.",lesson:"Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.",params:Or,Voice:Vt,presets:{"Frozen moment":{position:.25,scan:0,spread:.01,size:.12,density:60,attack:.3,sustain:.9,release:1},Cloud:{position:.5,scan:.3,spread:.3,size:.04,density:120,pitchJitter:40,attack:.5,sustain:.9,release:2}}};var Ie={body:.49,bell:.61,ratio:14,stretch:.18,strike:.52,decay:3.1,ring:.55,release:.34,shimmer:.32,space:.19,tremolo:.08,sustain:.06,slide:.8,press:.7,breath:.5,velocity:.75,trim:1},Wt={Clearwater:{...Ie},"Velvet Current":{...Ie,body:.68,bell:.23,strike:.27,ratio:7,stretch:.08,ring:.26,decay:2.5,shimmer:.16,tremolo:.49,space:.13,sustain:.04,trim:1.02},"Ice Lantern":{...Ie,body:.16,bell:.84,strike:.57,ratio:10,stretch:.52,ring:1.56,decay:3.9,shimmer:.52,space:.32,sustain:.02,release:.69,trim:.95},"Pocket Wire":{...Ie,body:.93,bell:.5,strike:.92,ratio:5,stretch:.04,ring:.19,decay:1.08,release:.14,shimmer:.06,space:.04,sustain:0,velocity:.62,trim:1.32},"Air Choir":{...Ie,body:.24,bell:.39,strike:.14,ratio:4,stretch:.25,ring:1.15,decay:3.7,release:.62,shimmer:.6,space:.34,sustain:.39,breath:.94,press:.94,trim:.86},"Orbit Glass":{...Ie,body:.39,bell:.82,strike:.68,ratio:6,stretch:.91,ring:1.25,decay:2.25,release:.52,shimmer:.35,space:.24,tremolo:.28,sustain:.12,trim:.99}},ps={body:[0,1],bell:[0,1],ratio:[1,18],stretch:[0,1],strike:[0,1],decay:[.25,9],ring:[.06,3],release:[.04,2],shimmer:[0,1],space:[0,1],tremolo:[0,1],sustain:[0,1],slide:[0,1],press:[0,1],breath:[0,1],velocity:[0,1],trim:[.2,1.5]};function Nr(t){return 440*2**((t-69)/12)}var ge=t=>Math.max(0,Math.min(1,t)),lt=new Float32Array(4097);for(let t=0;t<=4096;t++)lt[t]=Math.sin(t*Math.PI/2048);function be(t){t=(t-Math.floor(t))*4096;let e=t|0;return lt[e]+(t-e)*(lt[e+1]-lt[e])}function Gt(t=48){return{bend:0,range:t,y:0,z:0,damper:!1,msb:127,lsb:127,vol:1,exp:1}}var Ut=class{ch=0;n=0;down=!1;pedal=!1;live=!1;start=0;off=-1;lift=.5;poly=-1;baseHz=440;hz=440;target=440;vel=0;gain=0;y=0;z=0;v=1;a=0;m=0;h=0;b=0;e=1;t=1;hit=1;attack=0;gate=1;glide=!1;pan=0;level=1;last=0;toY=0;toZ=0;toV=1},ct=class{rate;p={...Ie};voices;channels=Array.from({length:16},(e,n)=>Gt(n?48:2));lower=15;upper=0;memberRange=48;legato=!1;glideMs=44;breath=-1;air=0;breathActive=0;volume=.78;frame=0;tuning=Float64Array.from({length:128},(e,n)=>Nr(n));dl;dr;w=0;wetL=0;wetR=0;phase=0;steal=0;sm;fast;tap1;tap2;constructor(e=48e3,n=32){this.rate=e,this.voices=Array.from({length:n},()=>new Ut),this.dl=new Float32Array(Math.ceil(e*.12)),this.dr=new Float32Array(this.dl.length),this.sm=1-Math.exp(-1/(e*.003)),this.fast=1-Math.exp(-1/(e*48e-5)),this.tap1=Math.round(.0713*e),this.tap2=Math.round(.0937*e)}zone(e){return this.lower&&e<=this.lower?0:this.upper&&e>=15-this.upper?15:e}zones(e,n,r=this.memberRange){if(!(!Number.isInteger(e)||!Number.isInteger(n)||e<0||n<0||e+n>(e&&n?14:15))){this.lower=e,this.upper=n,this.memberRange=r,this.panic();for(let s=0;s<16;s++)this.channels[s]=Gt(this.zone(s)===s?2:r)}}tune(e){if(e.length!==128&&e.length!==2048||Array.from(e).some(n=>!Number.isFinite(n)||n<0||n>1e6))throw Error("Expected 128 or 16 \xD7 128 non-negative Hz values");this.tuning=Float64Array.from(e);for(let n of this.voices)if(n.live&&n.pedal){let r=this.frequency(n.ch,n.n);r&&n.baseHz&&(n.target*=r/n.baseHz),r&&(n.baseHz=r)}}frequency(e,n){return this.tuning[n+(this.tuning.length===128?0:128*e)]}panic(){for(let e of this.voices)e.live=e.down=e.pedal=!1;for(let e of this.channels)e.damper=!1,e.bend=e.y=e.z=0,e.exp=e.vol=1;this.breath=-1,this.air=this.breathActive=0,this.dl.fill(0),this.dr.fill(0),this.wetL=this.wetR=this.steal=0}on(e,n,r,s,o=1){if(!this.frequency(e,n))return;let i;if(this.legato&&this.zone(e)!==e)for(let h of this.voices)h.live&&h.ch===e&&h.n!==n&&(h.down||!h.pedal&&this.frame-h.off<.032*this.rate&&h.gate>.3)&&(!i||h.start>i.start)&&(i=h);if(i){i.n=n,i.down=!0,i.off=-1,i.start=this.frame,i.pedal=!1,i.poly=-1,i.vel=r,i.glide=!0;return}let d=1/0;for(let h of this.voices){if(!h.live){i=h;break}let u=(h.down?4:h.pedal?2:0)+h.gate*(.1+h.e)*(.1+h.vel);u<d&&(d=u,i=h)}i&&(i.live&&(this.steal+=i.last),i.live=i.down=!0,i.pedal=i.glide=!1,i.ch=e,i.n=n,i.vel=r,i.poly=-1,i.start=this.frame,i.off=-1,i.a=i.m=i.h=i.b=i.attack=i.last=0,i.gate=i.e=i.t=i.hit=1,i.pan=s===void 0?Math.max(-.36,Math.min(.36,(n-60)*.009)):Math.max(-1,Math.min(1,s)),i.level=o,this.targets(i),i.hz=i.target)}targets(e){let n=this.channels[e.ch],r=this.zone(e.ch),s=this.channels[r],o=n!==s,a=this.frequency(e.ch,e.n);a&&(e.baseHz=a),a&&(e.target=Math.min(this.rate*.47,a*2**((n.bend*n.range+(o?s.bend*s.range:0))/12)));let i=n.y+(o?s.y:0),d=ge((e.poly>=0?e.poly:n.z)+(o?s.z:0)),h=n.vol*n.exp*(o?s.vol*s.exp:1);e.attack||(e.y=i,e.z=d,e.v=h,e.gain=e.vel),e.toY=i,e.toZ=d,e.toV=h}off(e,n){this.targets(e),e.down=!1,e.lift=n,e.off=this.frame,e.pedal=this.channels[e.ch].damper||this.channels[this.zone(e.ch)].damper}midi(e,n,r){let s=e[0],o=s&15,a=s>>4,i=e[1]&127,d=e[2]&127,h=this.channels[o];if(a===9&&d)return this.on(o,i,d/127,n,r);if(a===8||a===9){let u;for(let m of this.voices)m.live&&m.down&&m.ch===o&&m.n===i&&(!u||u.start>m.start)&&(u=m);u&&this.off(u,a===8?d/127:.5)}else if(a===14)h.bend=((d<<7)+i-8192)/8192;else if(a===13)h.z=i/127;else if(a===10)for(let u of this.voices)u.live&&u.down&&u.n===i&&u.ch===o&&(u.poly=d/127);else if(a===11){if(i===74&&(h.y=(d-64)/64),i===2&&(this.breath=d/127),i===7&&(h.vol=d/127),i===11&&(h.exp=d/127),i===101&&(h.msb=d),i===100&&(h.lsb=d),(i===98||i===99)&&(h.msb=127),h.msb===0&&h.lsb===0&&(i===6&&(h.range=d),i===38&&(h.range=Math.floor(h.range)+d/100)),i===6&&!h.msb&&h.lsb===6&&d<=15){let u=m=>d===0?m:Math.max(0,Math.min(m,14-d));o===0&&this.zones(d,u(this.upper)),o===15&&this.zones(u(this.lower),d)}if(i===121&&(this.channels[o]=Gt(h.range),this.breath=-1),i===64&&(h.damper=d>=64),i===64||i===121||i===120||i===123)for(let u of this.voices)!u.live||o!==u.ch&&o!==this.zone(u.ch)||(i===120&&(u.live=u.down=u.pedal=!1),i===123&&u.down&&this.off(u,.5),u.pedal&&!this.channels[u.ch].damper&&!this.channels[this.zone(u.ch)].damper&&(u.pedal=!1))}}render(e,n,r=0,s=e.length){let o=this.rate,a=this.p,i=this.sm;e.fill(0,r,s),n.fill(0,r,s);let d=Math.max(0,this.breath),h=this.air,u=1-Math.exp(-3/(o*Math.max(5e-4,this.glideMs*.001)));for(let l of this.voices){if(!l.live)continue;let g=l.toY,M=l.toZ,x=l.toV;l.down&&(this.targets(l),g=l.toY,M=l.toZ,x=l.toV);let z=2**((l.n-60)/57)/o,A=Math.exp(-3*z/a.decay),y=Math.exp(-3*z/a.ring),C=Math.exp(-z/.033),E=Math.exp(-6*(.57+l.lift)/(o*a.release)),q=l.glide?u:i,H=h,N=this.breathActive;for(let v=r;v<s;v++){l.hz+=(l.target-l.hz)*q,l.y+=(g-l.y)*i,l.z+=(M-l.z)*i,l.v+=(x-l.v)*i,l.gain+=(l.vel-l.gain)*i,H+=(d-H)*i,N+=((this.breath<0?0:1)-N)*i;let S=l.hz/o,L=l.z*a.press,Z=l.y*a.slide,j=H*a.breath,se=ge(.78*L+.76*j),J=1-a.velocity*(1-l.gain),ne=ge(.47+.55*Z+.29*se),T=ge((.46/S-1.3)/(a.ratio+1)),B=a.body*(.2+.66*ne+.7*J*(l.t+.48*l.hit)+.35*se)*ge((.47/S-1)/5),w=be(l.a+.159155*B*be(l.m)),I=ge(.21+.78*ne+.19*se)*a.bell,$=T*I*(.25+(1.02*J+1.03*J*J)*l.t+.59*J*l.hit+1.15*Math.max(0,Z)+.86*se),D=be(l.a+.159155*$*be(l.h)),ie=ge((.46/S-2)/5)*a.strike*l.hit*J*(.33*be(l.b)+.18*be(2*l.a)),xe=w*.56+D*.44+(.05+.19*ne)*a.body*be(2*l.a)*ge(.46/S-2),we=ge(a.sustain+.56*se+.14*Math.max(Z,0)),le=l.e+(1-l.e)*we;l.attack+=(1-l.attack)*this.fast,!l.down&&!l.pedal?l.gate*=E:l.gate+=(1-l.gate)*i;let We=.168*a.trim*l.level*Math.sqrt(J)*(.33+.67*J)*l.attack*l.gate*l.v,Ke=(1+.54*L)*(1+a.breath*(1.36*H-.86*N)),$e=(xe*le+ie)*We*Ke*ge(.48/S-1);if(l.last=$e,e[v]+=$e*(1-l.pan),n[v]+=$e*(1+l.pan),l.a+=S,l.a-=Math.floor(l.a),l.m+=S*2,l.m-=Math.floor(l.m),l.h+=S*(a.ratio+a.stretch*.071)+.47*a.stretch/o,l.h-=Math.floor(l.h),l.b+=S*(3.003+3.78*a.stretch),l.b-=Math.floor(l.b),l.e*=A,l.t*=y,l.hit*=C,l.gate<1e-4){l.live=!1;break}}Math.abs(l.target-l.hz)<.01&&(l.glide=!1)}let m=this.dl,c=this.dr,b=m.length;for(let l=r;l<s;l++){this.air+=(d-this.air)*i,this.breathActive+=((this.breath<0?0:1)-this.breathActive)*i;let g=e[l]+this.steal,M=n[l]+this.steal;this.steal*=.94;let x=this.w,z=this.phase,A=x+b-o*(.012+.0024*be(z)),y=x+b-o*(.015+.0027*be(z+.31)),C=A|0,E=y|0,q=m[C%b]*(1-A+C)+m[(C+1)%b]*(A-C),H=c[E%b]*(1-y+E)+c[(E+1)%b]*(y-E);this.wetL+=.31*(c[(x+b-this.tap1)%b]-this.wetL),this.wetR+=.31*(m[(x+b-this.tap2)%b]-this.wetR),m[x]=g+.56*this.wetL,c[x]=M+.51*this.wetR;let N=a.tremolo*be(z*11);g=(g+a.shimmer*.57*q+a.space*.77*this.wetL)*(1+.44*N)*this.volume,M=(M+a.shimmer*.57*H+a.space*.77*this.wetR)*(1-.44*N)*this.volume,e[l]=g/Math.sqrt(1+g*g),n[l]=M/Math.sqrt(1+M*M),this.w=(x+1)%b,this.phase+=.39/o,this.phase>=1&&this.phase--}this.frame+=s-r}};Ge();Be();Ge();Be();function Qt(t,e){let n=t.zones;if(e<=n[0].pitch)return[[n[0],1]];if(e>=n[n.length-1].pitch)return[[n[n.length-1],1]];let r=0;for(;n[r+1].pitch<e;)r++;let s=(e-n[r].pitch)/(n[r+1].pitch-n[r].pitch);return[[n[r],1-s],[n[r+1],s]]}Ge();Be();function fs(t,e,n=null){let r=Float64Array.from(e);return n&&n.push(r),t.layers.forEach((s,o)=>{let a=new Float64Array(s.nOut);for(let i=0;i<s.nOut;i++){let d=s.b[i],h=i*s.nIn;for(let u=0;u<s.nIn;u++)d+=s.w[h+u]*r[u];a[i]=o<t.layers.length-1?Math.tanh(d):d}r=a,n&&n.push(r)}),r}function us(t){return{sizes:t.sizes,layers:t.layers.map((e,n)=>({nIn:t.sizes[n],nOut:t.sizes[n+1],w:Float64Array.from(e.w),b:Float64Array.from(e.b)}))}}Ge();Be();var oi=Pe+ae.length,ms=30;function qr({pitch:t,velocity:e=90,t:n=.3,loudness:r=0,slurred:s=!1}){return[(t-60)/24,(e-64)/64,Math.log2(Math.max(0,n)+.01)/6,Math.max(-60,Math.min(6,r))/30,s?1:0]}var gs=new WeakMap;function bs(t,e){let n=gs.get(t);n||(n=us(t.net),gs.set(t,n));let r=fs(n,qr(e)),s=new Float64Array(Pe),o=new Float64Array(ae.length);for(let a=0;a<Pe;a++)s[a]=r[a]*ms;for(let a=0;a<ae.length;a++)o[a]=r[Pe+a]*ms;return{harm:s,noise:o}}var vs=64,ve=40,xs=t=>Math.exp(t*.11512925464970229),ws=t=>440*Math.pow(2,(t-69)/12);var en=class{constructor(e,n){this.g=Math.tan(Math.PI*Math.min(n,e*.45)/e),this.k=1/1.414,this.a1=1/(1+this.g*(this.g+this.k)),this.s1=0,this.s2=0,this.norm=1}tick(e){let n=this.a1*(this.s1+this.g*(e-this.s2)),r=this.s2+this.g*n;return this.s1=2*n-this.s1,this.s2=2*r-this.s2,n*this.k*2}},dt=class{constructor(e,n){this.sr=e,this.active=!1,this.rand=Jt(n),this.re=new Float64Array(ve),this.im=new Float64Array(ve),this.amp=new Float64Array(ve),this.target=new Float64Array(ve),this.bands=ae.map(r=>new en(e,r)),this.bandAmp=new Float64Array(ae.length),this.bandTarget=new Float64Array(ae.length),this.harmDb=new Float64Array(ve)}},ht=class{constructor(e,{voices:n=8,study:r=null}={}){this.sr=e,this.voices=Array.from({length:n},(a,i)=>new dt(e,101+i)),this.controls={brightness:0,breath:0,attack:0,release:0,vibrato:0,stretch:0},this.expression=1,this.mod=0,this.bend=0,this.legato=!1,this.held=[],this.gain=1,this.useShape=!0;let s=new dt(e,7),o=Math.round(e*.5);this.bandNorm=s.bands.map((a,i)=>{if(ae[i]>e*.45)return 0;let d=0;for(let h=0;h<o;h++){let u=a.tick(s.rand()*2-1);h>2e3&&(d+=u*u)}return 1/Math.sqrt(d/(o-2e3))}),r&&this.load(r)}load(e){this.study=e,this.legato=e.kind==="sustained"&&this.legato}setControl(e,n){e in this.controls&&(this.controls[e]=Math.max(-1,Math.min(1,n)))}midi(e){let n=e[0]&240,r=e[1]??0,s=e[2]??0;n===144&&s>0?this.noteOn(r,s):n===128||n===144&&s===0?this.noteOff(r):n===176?r===1?this.mod=s/127:r===2||r===11?this.expression=s/127:r===74?this.controls.brightness=(s-64)/63:r===68?this.legato=s>=64:(r===120||r===123)&&this.allOff(r===120):n===224&&(this.bend=((s<<7|r)-8192)/8192*2)}noteOn(e,n=100){if(!this.study)return;let r=this.study;if(this.legato&&this.held.length){let o=this.voices.find(a=>a.active&&!a.released&&a.note===this.held[this.held.length-1]);if(this.held.push(e),o){o.note=e,o.from=o.pitch,o.glideT=0,o.blip=0,o.slurred=!0;return}}else this.held.push(e);let s=this.voices.find(o=>!o.active)??this.voices.reduce((o,a)=>o.level<a.level?o:a);s.active=!0,s.released=!1,s.note=e,s.pitch=e,s.from=e,s.glideT=1e9,s.vel=n,s.t=0,s.relT=0,s.relLevel=1,s.level=0,s.blip=1e9,s.vibPhase=0,s.slurred=!1,s.env=0,s.scoop=r.scoop?.cents??0;for(let o=0;o<ve;o++)s.re[o]=1,s.im[o]=0,s.amp[o]=0;s.bandAmp.fill(0);for(let o of s.bands)o.s1=0,o.s2=0}noteOff(e){let n=this.held.lastIndexOf(e);if(n>=0&&this.held.splice(n,1),this.legato&&this.held.length){let r=this.voices.find(s=>s.active&&!s.released&&s.note===e);if(r){r.note=this.held[this.held.length-1],r.from=r.pitch,r.glideT=0;return}}for(let r of this.voices)r.active&&!r.released&&r.note===e&&(r.released=!0,r.relT=0,r.relLevel=r.env??1)}allOff(e=!1){this.held=[];for(let n of this.voices)e?n.active=!1:n.active&&(n.released=!0,n.relT=0,n.relLevel=n.env??1)}render(e,n=0,r=e.length){for(let s=n;s<r;s+=vs){let o=Math.min(r,s+vs),a=o-s;for(let i of this.voices)i.active&&this.block(i,e,s,a)}}block(e,n,r,s){let o=this.study,a=this.controls,i=this.sr,d=s/i;if(e.glideT<1e8){e.glideT+=d;let w=Math.max(.005,o.glide||.06),I=1-Math.exp(-e.glideT/(w/3));e.pitch=e.from+(e.note-e.from)*I,I>.999&&(e.glideT=1e9)}else e.pitch=e.note;let h=Math.max(.005,o.scoop?.seconds||.03),u=e.scoop*Math.exp(-e.t/(h/3)),m=o.vibrato||{rate:0,depth:0,delay:0},c=(m.depth||(this.mod>0?20:0))*Math.max(0,1+a.vibrato)*(1+this.mod)*Math.min(1,Math.max(0,(e.t-m.delay)/.3));e.vibPhase+=2*Math.PI*(m.rate||5.5)*d;let b=u+c*Math.sin(e.vibPhase)+this.bend*100,l=ws(e.pitch+b/100),g=Qt(o,e.pitch),M=g[0][0],x=g.reduce((w,[I,$])=>w+I.velocity*$,0),z=g.reduce((w,[I,$])=>w+I.levelDb*$,0),A=w=>g.reduce((I,[$,D])=>I+$.envelope[w]*D,0),y=e.vel-x,C=Math.max(.002,A("attack")*Math.exp((o.dynamics?.attackPerVelocity||0)*y)*Math.pow(4,a.attack)),E=Math.max(.01,A("release")*Math.pow(4,a.release)),q=M.kind==="struck",H;if(e.t<C){let w=e.t/C;H=1-(1-w)*(1-w)}else if(q)H=1;else{let w=A("sustain"),I=Math.max(.005,A("decay"));H=w+(1-w)*Math.exp(-(e.t-C)/I)}let N=!!(o.shape&&this.useShape);q&&!e.released&&(N||!M.harmDecay)&&(H*=Math.exp(-Math.max(0,e.t-C)/Math.max(.05,A("decay")))),e.env=H;let v=H;e.released&&(v=e.relLevel*Math.exp(-e.relT/E),e.relT+=d);let S=Math.max(.001,this.expression),L=(o.dynamics?.dbPerVelocity??.3)*y+20*Math.log10(S),Z=(N?0:(o.brightness?.perDb||0)*L)+a.brightness*6,j=N?bs(o.shape,{pitch:e.pitch,velocity:e.vel,t:e.t,loudness:20*Math.log10(Math.max(1e-6,v*S)),slurred:e.slurred}):null,se=Math.exp(-e.t/Math.max(.015,C)),J=Math.max(0,(o.inharmonicity||0)+a.stretch*(a.stretch>0?.002:0)+(a.stretch<0?a.stretch*(o.inharmonicity||0):0)),ne=z+L+20*Math.log10(Math.max(1e-6,v))+20*Math.log10(this.gain),T=i*.47,B=0;for(let w=1;w<=ve;w++){let I=w*l*Math.sqrt(1+J*w*w);if(I>=T)break;B=w;let $=0;if(j)$=w<=j.harm.length?j.harm[w-1]:j.harm[j.harm.length-1]-12*Math.log2(w/j.harm.length);else for(let[P,ie]of g){let xe=I/ws(P.pitch),we=Math.min(1,Math.abs(e.pitch-P.pitch)/12),le=w+(xe-w)*we;$+=ie*(Xt(P.harm,le)+Xt(P.attackDelta,le,!0)*se+(q&&P.harmDecay?Xt(P.harmDecay,le,!0)*Math.max(0,e.t-C):0))}$+=Z*Math.log2(w),e.target[w-1]=$>-100?xs($+ne):0;let D=2*Math.PI*I/i;e.c=e.c||new Float64Array(ve),e.s=e.s||new Float64Array(ve),e.c[w-1]=Math.cos(D),e.s[w-1]=Math.sin(D)}for(let w=0;w<ae.length;w++){let I=0;if(j)I=j.noise[w];else for(let[$,D]of g)I+=D*($.noise[w]+($.noiseAttack[w]-$.noise[w])*se);e.blip<.15&&(I+=6*(1-e.blip/.15)),I+=a.breath*18,e.bandTarget[w]=I>-100&&this.bandNorm[w]?xs(I+ne)*this.bandNorm[w]:0}e.blip<1e8&&(e.blip+=d);for(let w=0;w<s;w++){let I=0,$=(w+1)/s;for(let P=0;P<B;P++){let ie=e.re[P],xe=e.im[P],we=e.c[P],le=e.s[P];e.re[P]=ie*we-xe*le,e.im[P]=ie*le+xe*we,I+=(e.amp[P]+(e.target[P]-e.amp[P])*$)*e.im[P]}let D=e.rand()*2-1;for(let P=0;P<ae.length;P++){let ie=e.bandAmp[P]+(e.bandTarget[P]-e.bandAmp[P])*$;ie>0&&(I+=ie*e.bands[P].tick(D))}n[r+w]+=I}for(let w=0;w<ve;w++){e.amp[w]=w<B?e.target[w]:0;let I=Math.hypot(e.re[w],e.im[w])||1;e.re[w]/=I,e.im[w]/=I}for(let w=0;w<ae.length;w++)e.bandAmp[w]=e.bandTarget[w];e.t+=d,e.level=ne,(e.released&&(ne<-90||e.relT>E*12)||q&&e.t-d>C&&ne<-95)&&(e.active=!1)}};function Xt(t,e,n=!1){if(!t)return 0;let r=t.length;if(n){let h=Math.max(1,Math.min(r,e)),u=Math.floor(h)-1,m=h-Math.floor(h);return(t[u]??0)+((t[Math.min(r-1,u+1)]??0)-(t[u]??0))*m}if(e<=1)return t[0]??-120;let s=r;for(;s>1&&!(t[s-1]>-110);)s--;if(e>=s)return(t[s-1]??-120)-12*Math.log2(e/s);let o=Math.floor(e)-1,a=e-Math.floor(e),i=t[o],d=t[o+1];return i>-110?d>-110?i+(d-i)*a:a<.5?i:-120:a>.5?d:-120}var Hr={body:["Body","thin","full"],bell:["Bell","mellow","glassy"],ratio:["Tine ratio","low tine","high tine"],stretch:["Stretch","true","stretched"],strike:["Strike","soft","hammered"],decay:["Decay","short","long"],ring:["Tine ring","short","long"],release:["Release","stops","lingers"],shimmer:["Shimmer","dry","chorused"],space:["Space","close","roomy"],tremolo:["Tremolo","still","rocking"],sustain:["Sustain","decays","holds"],slide:["Slide response","",""],press:["Press response","",""],breath:["Breath response","",""],velocity:["Velocity","even","touchy"],trim:["Level","quiet","loud"]},_r=new Set(["decay","ring","release"]),Vr=Object.entries(ps).map(([t,[e,n]])=>{let[r,s,o]=Hr[t]??[t,"",""];return f(t,r,e,n,Wt.Clearwater[t],{curve:_r.has(t)?"exp":"lin",ends:s?[s,o]:null,group:["slide","press","breath","velocity"].includes(t)?"response":"sound"})}),tn=class{constructor(e){this.sr=e,this.c=new ct(e,3),this.l=new Float32Array(128),this.r=new Float32Array(128),this.n=-1,this.on=!1;for(let[n,r]of[[101,0],[100,0],[6,48],[38,0],[101,127],[100,127]])this.c.midi([176,n,r])}setParams(e){this.p=e,this.c.p={...e}}noteOn(e,n,r=!1){this.n>=0&&!r&&this.c.midi([128,this.n,64]),this.c.legato=r,this.n=Math.round(e),this.on=!0,this.c.midi([144,this.n,Math.max(1,Math.round(n*127))])}noteOff(){this.n>=0&&this.c.midi([128,this.n,64]),this.on=!1}setExpr(e,n){if(e==="press")this.c.midi([208,Math.round(n*127),0]);else if(e==="mod")this.c.midi([176,74,Math.round(64+n*63)]);else if(e==="bend"){let r=Math.max(0,Math.min(16383,Math.round(8192+n/48*8192)));this.c.midi([224,r&127,r>>7&127])}}get active(){return this.on||this.c.voices.some(e=>e.live)}render(e,n,r){for(let s=n;s<r;s+=128){let o=Math.min(128,r-s);this.c.render(this.l,this.r,0,o);for(let a=0;a<o;a++)e[s+a]+=(this.l[a]+this.r[a])*1.2}}},ys={id:"clair",name:"Clair",family:"frequency modulation",summary:"The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.",lesson:"An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.",params:Vr,Voice:tn,presets:Object.fromEntries(Object.entries(Wt).map(([t,e])=>[t,{...e}]))},De=(t,e,n)=>f(t,e,-1,1,0,{ends:n}),Gr=[De("brightness","Brightness",["darker","brighter"]),De("breath","Breath",["less noise","more noise"]),De("attack","Attack",["shorter","longer"]),De("release","Release",["shorter","longer"]),De("vibrato","Vibrato",["none","twice as deep"]),De("stretch","Stretch",["as heard","bell-like"])],nn=class{constructor(e){this.sr=e,this.s=new ht(e,{voices:1}),this.n=-1,this.on=!1}setAssets(e){e?.study&&this.s.load(e.study)}setParams(e){this.p=e;for(let n of Object.keys(this.s.controls))this.s.setControl(n,e[n]??0)}noteOn(e,n,r=!1){this.s.study&&(this.n>=0&&!r&&this.s.midi([128,this.n,0]),this.s.legato=r,this.n=Math.round(e),this.on=!0,this.s.midi([144,this.n,Math.max(1,Math.round(n*127))]))}noteOff(){this.n>=0&&this.s.study&&this.s.midi([128,this.n,0]),this.on=!1}setExpr(e,n){e==="press"?this.s.midi([176,2,Math.round((.7+.3*n)*127)]):e==="mod"&&this.s.midi([176,1,Math.round(n*127)])}get active(){return this.on||this.s.voices.some(e=>e.active)}render(e,n,r){this.s.study&&this.s.render(e,n,r)}},ks={id:"study",name:"Fieldwork study",family:"additive (learned)",needsStudy:!0,summary:"A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.",lesson:"A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.",params:Gr,Voice:nn,presets:{"As learned":{}}};var sn=[Un,Wn,Kn,Yn,Jn,Qn,es,ns,rs,os,as,is,ds,hs,ys,ks],Ms=Object.fromEntries(sn.map(t=>[t.id,t]));function G(t){let e=Ms[t];if(!e)throw new Error(`No engine called "${t}". Engines: ${sn.map(n=>n.id).join(", ")}`);return e}var Ur=sn.filter(t=>!t.needsSamples&&!t.needsStudy);var Wr=["poly","mono","legato"];var Kr=Object.freeze({voices:10,mode:"poly",glide:0,glideAlways:!1,pressTone:1,timbreTone:1,modWheel:1,breathLevel:.8,breathTone:.7}),Ii=Object.freeze({mpe:!0,bend:2,memberBend:48,breath:"cc2"}),Pi=Object.freeze({subtractive:{voices:12},fm:{voices:12},additive:{voices:6},wavetable:{voices:10},wavesequence:{voices:8},vector:{voices:8},phasedist:{voices:12},wavefold:{voices:10},formant:{voices:8},karplus:{voices:12,breathLevel:.3},modal:{voices:10,breathLevel:.3},waveguide:{voices:4,breathLevel:1,breathTone:1},pcm:{voices:12},granular:{voices:6},clair:{voices:10},study:{voices:8}}),Fi=Object.freeze({"subtractive/Round bass":{mode:"legato",glide:.04,breathLevel:.6},"subtractive/Hollow lead":{mode:"legato",glide:.08,breathLevel:1,breathTone:.9},"subtractive/Soft brass":{breathLevel:1,breathTone:.9},"fm/FM bass":{mode:"legato",glide:.03,breathLevel:.6},"fm/Bell":{voices:16,breathLevel:.2},"fm/Struck tine":{voices:16,breathLevel:.2},"additive/Choir ah":{breathLevel:1},"vector/Breathing reed":{mode:"legato",glide:.03,breathLevel:1,breathTone:.9},"phasedist/CZ-ish brass":{breathLevel:1,breathTone:.9},"phasedist/Resonant pluck":{voices:14,breathLevel:.3},"wavefold/Rubber lead":{mode:"legato",glide:.06,breathLevel:1},"wavefold/Bongo ping":{voices:14,breathLevel:.2},"formant/Choir oo":{breathLevel:1},"formant/Talking bass":{mode:"legato",glide:.04,breathLevel:.8},"karplus/Muted bass":{mode:"mono",voices:1},"modal/Bowed glass":{voices:6,breathLevel:1,breathTone:1},"modal/Church bell":{voices:8,breathLevel:.1},"waveguide/Clarinet":{mode:"legato",glide:.02},"waveguide/Flute":{mode:"legato",glide:.025}}),rn=(t,e,n)=>t<e?e:t>n?n:t,on=(t,e)=>typeof t=="number"&&Number.isFinite(t)?t:e;function As(t={},e=Kr){let n={...e};if(!t||typeof t!="object")return n;n.voices=Math.round(rn(on(t.voices,n.voices),1,16)),n.mode=Wr.includes(t.mode)?t.mode:n.mode,n.glide=rn(on(t.glide,n.glide),0,2),n.glideAlways=typeof t.glideAlways=="boolean"?t.glideAlways:n.glideAlways;for(let r of["pressTone","timbreTone","modWheel","breathLevel","breathTone"])n[r]=rn(on(t[r],n[r]),0,1);return n}var pt="menagerie-preset",zs=1,Yr=new Set(["CC0-1.0","PDM-1.0","public-domain"]),Zr=()=>globalThis.crypto?.randomUUID?.()??`p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;function pe(t){let e=G(t.engine),n=(t.sources??[]).map(s=>({...s,route:s.route??(Yr.has(s.licence)&&s.evidence?"open":"private")})),r=n.length>0?n.every(s=>s.route==="open"):t.route==="open";return{format:pt,v:zs,id:t.id??Zr(),name:t.name??`${e.name} preset`,engine:e.id,params:te(e,t.params),route:r?"open":"private",licence:r?"CC0-1.0":"NOASSERTION",localOnly:!r,sources:n,lineage:t.lineage??{op:"made",parents:[]},level:t.level??Jr(e,te(e,t.params),t.assets),fit:t.fit??null,assets:t.assets??null,rating:t.rating??{},...t.play?{play:As(t.play)}:{},createdAt:t.createdAt??new Date().toISOString()}}function Jr(t,e,n=null){if(t.needsStudy&&!n?.study)return 0;let r=22050,s=Ct(t,e,[{t:0,dur:.5,n:60,vel:.8}],{sampleRate:r,tail:0,voices:1,assets:n,gain:1}),o=0;for(let i=0;i<s.length;i++)o+=s[i]*s[i];let a=Math.sqrt(o/Math.max(1,s.length));return a>1e-6?Math.max(-24,Math.min(48,-20-20*Math.log10(a))):0}var an=t=>10**((t.level??0)/20);function Fe(t){let e=[],n=new Set;for(let s of t)for(let o of s.sources??[]){let a=`${o.name}|${o.url??""}`;n.has(a)||(n.add(a),e.push(o))}let r=t.every(s=>s.route==="open")?"open":"private";return e.length?{sources:r==="private"?e.map(s=>({...s,route:s.route})):e,route:r}:{sources:e,route:r}}function Ls(t,{savedAt:e=new Date().toISOString(),tags:n=[],facets:r={}}={}){let s=t.route==="open",o=t.play?.voices;return{envelope:"enkerli-library-item",envelopeVersion:1,id:t.id,kind:"preset",format:pt,formatVersion:zs,title:t.name,creator:"menagerie",app:"menagerie",savedAt:e,provenance:{generator:{app:"menagerie",version:"0.1"},sources:t.sources.map(a=>({name:a.name,licenseClaim:a.licence??"NOASSERTION",licenseStatus:a.route==="open"?"verified":"unverified",...a.evidence?{licenseEvidence:a.evidence}:{}})),license:s?"CC0-1.0":"NOASSERTION"},facets:{piece:"menagerie",presetId:t.id,engine:t.engine,made:Qr(t.lineage?.op),route:t.route,...o?{voices:o>1?"poly":"mono"}:{},...t.fit?{fit:Math.round(t.fit.distance*10)/10}:{},...s?{}:{localOnly:!0},...r},tags:[...new Set(["menagerie",t.engine,t.route,...n])],payload:t}}function Qr(t){return!t||t==="made"?"saved":t}function ln(t){return!t||typeof t!="object"?null:t.envelope==="enkerli-library-item"?t.format===pt&&(t.kind==="preset"||t.kind==="patch")&&Ss(t.payload)?t.payload:null:Ss(t)?t:null}var Ss=t=>t&&t.format===pt&&typeof t.engine=="string"&&t.params;function Xr(t,e=4){let n=G(t.engine),r=te(n,t.params),s=[];for(let o of n.params){if(o.choices){s.push({id:o.id,strength:.3,text:`${o.label.toLowerCase()}: ${o.choices[r[o.id]]??r[o.id]}`});continue}if(!o.ends||!o.ends[0])continue;let a=Lt(o,r[o.id]),i=Math.abs(a-.5);i<.2||s.push({id:o.id,strength:i,text:`${o.label.toLowerCase()}: ${a<.5?o.ends[0]:o.ends[1]}${i>.4?", far":""}`})}return s.sort((o,a)=>a.strength-o.strength).slice(0,e).map(o=>o.text)}var Cs={colour:"colour",movement:"how the colour moves",level:"loudness over time",noise:"noise",stretch:"stretch"};function eo(t){if(!t)return"";let e=Object.entries(t.parts??{}).filter(([r])=>Cs[r]).sort((r,s)=>s[1]-r[1])[0];return`${t.distance<4?"very close":t.distance<8?"close":t.distance<14?"in the family":"far"} (${t.distance.toFixed(1)})${e?`; furthest on ${Cs[e[0]]} (${e[1].toFixed(1)})`:""}`}function cn(t){let e=G(t.engine);return{engine:`${e.name}: ${e.summary}`,standouts:Xr(t),fit:eo(t.fit),lesson:e.lesson,route:t.route==="open"?"open: CC0, may teach the open model":"private: stays on your devices",lineage:t.lineage?.op??"made"}}var to=t=>t==null?1:(Math.max(1,Math.min(5,t))/3)**1.5;function Ue(t,{amount:e=.1,share:n=.5,rng:r=new Q(Date.now()&65535),lock:s=[]}={}){let o=G(t.engine),a=me(o,te(o,t.params)),i=o.params.map((d,h)=>s.includes(d.id)||r.next()>n?a[h]:d.curve==="int"?r.next()<e*.6?r.next():a[h]:V(a[h]+e*r.gauss(),0,1));return pe({engine:o.id,params:Ne(o,i),name:`${t.name.replace(/ \(varied\)$/,"")} (varied)`,...Fe([t]),assets:t.assets,lineage:{op:"mutated",parents:[t.id],amount:e}})}function Ts(t,e,{rng:n=new Q(1),blendShare:r=.3,amount:s=.05}={}){let o=G(t.engine);if(e.engine!==o.id)throw new Error("crossover needs two presets of one engine; bridge one first");let a=me(o,te(o,t.params)),i=me(o,te(o,e.params)),d=[...new Set(o.params.map(c=>c.group))],h=Object.fromEntries(d.map(c=>[c,n.next()<.5?"a":"b"])),u=o.params.map((c,b)=>{if(c.curve!=="int"&&n.next()<r){let l=n.next();return a[b]+(i[b]-a[b])*l}return h[c.group]==="a"?a[b]:i[b]}),m=pe({engine:o.id,params:Ne(o,u),name:`${t.name} \xD7 ${e.name}`,...Fe([t,e]),assets:t.assets??e.assets,lineage:{op:"bred",parents:[t.id,e.id]}});return s>0?{...Ue(m,{amount:s,share:.3,rng:n}),name:m.name,lineage:m.lineage}:m}function Es(t,{size:e=8,keep:n=2,amount:r=.08,seed:s=7,bridge:o=null}={}){let a=new Q(s),i=t.map(c=>({...c,w:to(c.stars)})).sort((c,b)=>b.w-c.w),d=i.reduce((c,b)=>c+b.w,0),h=()=>{let c=a.next()*d;for(let b of i)if(c-=b.w,c<=0)return b;return i[0]},u=i.slice(0,n).map(c=>c.preset),m=0;for(;u.length<e&&m++<e*10;){let c=h(),b=h(),l;if(c===b||a.next()<.25)l=Ue(c.preset,{amount:r*1.5,rng:a});else if(c.preset.engine===b.preset.engine)l=Ts(c.preset,b.preset,{rng:a,amount:r});else if(o){let[g,M]=c.w>=b.w?[c.preset,b.preset]:[b.preset,c.preset];l=Ts(g,o(M,g.engine),{rng:a,amount:r}),l.lineage={op:"bred",parents:[g.id,M.id],note:`${M.name} heard on ${G(g.engine).name} first`}}else l=Ue(c.preset,{amount:r,rng:a});u.some(g=>g.engine===l.engine&&no(g,l)<.02)||u.push(l)}return u}function no(t,e){if(t.engine!==e.engine)return 1/0;let n=G(t.engine),r=me(n,te(n,t.params)),s=me(n,te(n,e.params));return r.reduce((o,a,i)=>o+Math.abs(a-s[i]),0)/r.length}var so=24;var ro=Array.from({length:so},(t,e)=>1/Math.sqrt(e+1)),Yi=ro.reduce((t,e)=>t+e,0);function Is(t,e,n,r){let s=me(t,te(t,e)),o=me(t,te(t,n)),a=t.params.map((i,d)=>i.morph==="switch"?r<.5?s[d]:o[d]:s[d]+(o[d]-s[d])*r);return Ne(t,a)}function dn(t,e){e=Math.max(0,Math.min(1,e));let n=(r,s,o)=>10**(((r.level??0)+((s.level??0)-(r.level??0))*o)/20);if(t.kind==="glide")return[{engine:t.a.engine,params:Is(G(t.a.engine),t.a.params,t.b.params,e),gain:n(t.a,t.b,e),assets:t.a.assets}];if(e<.5){let[r,s]=Gn(e*2);return[{engine:t.a.engine,params:t.a.params,gain:r*an(t.a),assets:t.a.assets},{engine:t.b.engine,params:t.bridge.params,gain:s*an(t.bridge),assets:t.b.assets}]}return[{engine:t.b.engine,params:Is(G(t.b.engine),t.bridge.params,t.b.params,(e-.5)*2),gain:n(t.bridge,t.b,(e-.5)*2),assets:t.b.assets}]}function Ps(t,e=5){let n=[];for(let r=0;r<e;r++){let s=e===1?.5:r/(e-1),o=dn(t,s),a=o.reduce((i,d)=>d.gain>i.gain?d:i);n.push(pe({engine:a.engine,params:a.params,name:`${t.a.name} \u2192 ${t.b.name} ${Math.round(s*100)}%`,...Fe([t.a,t.b]),lineage:{op:"morphed",parents:[t.a.id,t.b.id],amount:s,note:o.length>1?"a crossfade of two engines; the preset holds the louder one":void 0}}))}return n}var Fs=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),$s=t=>String(t).replace(/ \((varied|wandered|edited)\)$/,""),ft=t=>String(t).replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-").toLowerCase()||"sound",oo=()=>globalThis.crypto?.randomUUID?.()??`fam-${Date.now().toString(36)}`,hn=[0,4,7,12,7,4,0].flatMap((t,e)=>[{t:e*.3,midi:[144,60+t,80+e*5]},{t:e*.3+.26,midi:[128,60+t,0]}]).concat([48,64,67].flatMap(t=>[{t:2.2,midi:[144,t,85]},{t:3.8,midi:[128,t,0]}]));function Os(t){let e=new Map;for(let n of t.learnedFrom??[]){let r=n.id??n.title;if(e.has(r))continue;let s=n.route==="open"&&t.route==="open";e.set(r,{name:n.title??n.id??"recording",licence:n.licence??"NOASSERTION",route:s?"open":"private",...s?{evidence:`Fieldwork catalogue entry ${n.id??n.title}`}:{}})}return[...e.values()]}function Ns(t,e=t.controls??{}){return pe({engine:"study",params:e,name:t.name,sources:Os(t),route:t.route==="open"?"open":"private",assets:{study:t},lineage:{op:"made",parents:[],note:"a Fieldwork study"}})}function ao(t,{size:e=6,seed:n=Date.now()&65535}={}){let r=new Q(n),s={...t,params:te(G(t.engine),t.params)};return[{preset:s},...Array.from({length:e-1},(o,a)=>({preset:Ue(s,{amount:.06+a*.03,rng:r})}))]}function io(t,e){let n=dn(t,e),r=n.reduce((s,o)=>o.gain>s.gain?o:s);return pe({engine:r.engine,params:r.params,name:`${t.a.name} \u2192 ${t.b.name} ${Math.round(e*100)}%`,...Fe([t.a,t.b]),...r.assets?{assets:r.assets}:{},lineage:{op:"morphed",parents:[t.a.id,t.b.id],amount:e,...n.length>1?{note:"a crossfade of two engines; the sound holds the louder one"}:{}}})}function Bs(t){let{$:e,frame:n,shell:r,env:s,say:o}=t,a=null,i=null,d=null,h=[],u=null,m=0,c=[],b=null,l=null,g=null,M=[],x=!1;async function z(p){t.bench(p,null,{toVoice:!1});let k=await t.voice();k.post({stop:!0}),k.post({preset:p}),k.post({schedule:hn}),o(`Playing ${p.name} on ${G(p.engine).name}.`)}async function A(){(await t.voice()).post({stop:!0})}async function y(p){let k=await Fn("menagerie",{from:"lab",kind:"menagerie-preset",name:p.name,detail:`${G(p.engine).name} \xB7 ${p.route==="open"?"open":"private"}`,filename:`${ft(p.name)}.preset.json`,mime:"application/json",text:JSON.stringify(p)},{saveFile:(F,_,U)=>t.save(F,U,_),library:s.handoffs??null});return k.ok?n.confirm(k.text):o(k.text),k}function C(p){let k=`${ft(p.name)}.preset.json`;t.save(k,JSON.stringify(p,null,1),"application/json"),n.confirm(`${r?"Saved":"Exported"} ${p.name} as ${k} \xB7 a Menagerie sound \xB7 route ${p.route==="open"?"open (CC0)":"private"}`)}async function E(p,k={}){if(!s.keepPreset)throw new Error("there is no library here");let F=k.name?{...p,name:k.name}:p,_=Ls(F,{facets:{madeIn:"lab",...k.facets??{}},tags:["lab",...k.tags??[]]}),U=await s.keepPreset(_);if(!U?.ok)throw new Error(U?.error||"the library didn't take it");return{item:_,where:U.where??"your library"}}async function q(p){let{item:k,where:F}=await E(p);return n.confirm(`Kept ${k.title} in ${F} \xB7 a Menagerie sound \xB7 route ${p.route}`,[{label:"Continue with Menagerie",run:()=>y(p)}]),k}function H(p,{stars:k=null,onStar:F=null,index:_=null}={}){let U=document.createElement("div");U.className="card",U.setAttribute("role","listitem");let Y=cn(p),ze=G(p.engine),ye=p.lineage?.op??"made";U.innerHTML=`<h4></h4><p class="note"></p><p class="note standouts"></p><p><span class="route ${Fs(p.route)}">${Fs(p.route)}</span></p>
      <div class="row"></div>${F?'<div class="row stars" role="group"></div>':""}`,U.querySelector("h4").textContent=p.name,U.querySelector(".note").textContent=[ze.name,ye,Y.fit?`match: ${Y.fit}`:null].filter(Boolean).join(" \xB7 "),U.querySelector(".standouts").textContent=Y.standouts.slice(0,2).join("; ");let Oe=U.querySelector(".row"),Le=(Ce,ce,de={})=>{let Me=document.createElement("button");return Me.type="button",Me.className=`es-btn es-small${de.primary?" es-primary":""}`,Me.textContent=Ce,de.aria&&Me.setAttribute("aria-label",de.aria),Me.onclick=()=>ce(Me),Oe.append(Me),Me};if(Le("Hear it",()=>z(p),{primary:!0,aria:`Hear ${p.name}`}),Le(_===0&&h.length?"New family from it":"Breed from it",()=>{ne(p,"this Lab"),B()},{aria:`Breed a family from ${p.name}`}),Le("Morph from it",()=>P("a",p),{aria:`Use ${p.name} as A, where the morph starts`}),Le("Morph to it",()=>P("b",p),{aria:`Use ${p.name} as B, where the morph ends`}),Le("Continue with Menagerie",()=>y(p),{aria:`Continue with Menagerie: ${p.name}`}),Le(r?"Save as a file\u2026":"Save as a file",()=>C(p),{aria:`Save ${p.name} as a file`}),s.keepPreset&&Le("Keep",async Ce=>{try{await q(p),Ce.textContent="Kept",Ce.disabled=!0}catch(ce){o(`Not kept: ${ce.message}.`)}},{aria:`Keep ${p.name} in your library`}),F){let Ce=U.querySelector(".stars");Ce.setAttribute("aria-label",`Stars for ${p.name}`);for(let ce=1;ce<=5;ce++){let de=document.createElement("button");de.type="button",de.className="es-btn es-small",de.textContent=`${ce}\u2605`,de.setAttribute("aria-label",`${ce} star${ce>1?"s":""}`),de.setAttribute("aria-pressed",String(k===ce)),de.onclick=()=>F(ce),Ce.append(de)}}return U}function N(p,k){return a?.terminate(),a=s.worker(),e("labCancel").hidden=!1,a.onmessage=F=>{p(F.data)&&v()},a.onerror=F=>{e(k).textContent=`The work stopped: ${F.message??"an error"}.`,v()},a}function v(){a?.terminate(),a=null,e("labCancel").hidden=!0,e("labProgress").hidden=!0}e("labCancel").onclick=()=>{v(),e("labMatchStatus").textContent="Stopped matching.",o("Stopped matching.")};function S(p){let k=e("labIsOpen").checked&&e("labSrcEvidence").value.trim();return[{name:e("labSrcName").value.trim()||p,licence:k?"CC0-1.0":"NOASSERTION",evidence:k?e("labSrcEvidence").value.trim():void 0,route:k?"open":"private"}]}function L(){let p=e("labIsOpen").checked&&e("labSrcEvidence").value.trim();e("labRoute").textContent=p?"open":"private",e("labRoute").className=`route ${p?"open":"private"}`}for(let p of["labIsOpen","labSrcEvidence","labSrcName"])e(p).addEventListener("input",L),e(p).addEventListener("change",L);function Z(p,k){let F=Number(e("labBudget").value),_=14;e("labProgress").hidden=!1,e("labProgress").value=0,e("labMatches").replaceChildren();let U=0;o(`Making sounds from ${k}: every engine is tried, then the closest four settle.`),N(Y=>(Y.note!=null?e("labMatchStatus").textContent=`Heard as MIDI note ${Y.note.toFixed(1)}. Trying every engine\u2026`:Y.note===null&&(e("labMatchStatus").textContent=`Playing ${k} at three notes and two loudnesses. Trying every engine\u2026`),Y.step&&(U++,e("labProgress").value=Math.min(1,U/(_*30+4*F))),Y.error?(e("labMatchStatus").textContent=Y.error,o(Y.error),!0):Y.matched?(j(Y.matched,Y.glimpsed??[],k),!0):!1),"labMatchStatus").postMessage(p)}function j(p,k,F){c=p,e("labMatches").replaceChildren(...p.map(ye=>H(ye)));let U=p.length,Y=`${U} sound${U===1?"":"s"}`,ze=`${Y} from ${F}, closest first.${k.length?` Only glimpsed: ${k.map(ye=>`${G(ye.engine).name} ${ye.distance.toFixed(1)}`).join(", ")}.`:""}`;e("labMatchStatus").textContent=ze,n.confirm(`Made ${Y} from ${F} \xB7 in the Lab \xB7 route ${p[0]?.route??"private"}`,p[0]?[{label:"Hear the closest",run:()=>z(p[0])}]:[])}function se(p){i=p,e("labMatchStatus").textContent=`Chosen: ${p.name}`}e("labAudio").onchange=()=>{i=null},e("labAudio").onclick=p=>{s.pickFile&&(p.preventDefault(),s.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf",se))},s.pickFile&&(e("labAudio").hidden=!0,e("labChoose").hidden=!1,e("labChoose").onclick=()=>e("labAudio").onclick(new Event("click")));async function J(p){if(!p){e("labMatchStatus").textContent="Choose a recording first.",o("Choose a recording first.");return}let k,F;try{let U=new OfflineAudioContext(1,1,44100),Y=await U.decodeAudioData(await p.arrayBuffer());k=new Float32Array(Y.length),F=Y.sampleRate;for(let ze=0;ze<Y.numberOfChannels;ze++){let ye=Y.getChannelData(ze);for(let Oe=0;Oe<ye.length;Oe++)k[Oe]+=ye[Oe]/Y.numberOfChannels}}catch(U){e("labMatchStatus").textContent=`${p.name} didn't read as audio: ${U.message}`,o(`${p.name} didn't read as audio.`);return}e("labIsOpen").checked&&!e("labSrcEvidence").value.trim()&&(e("labMatchStatus").textContent="Saying why you believe it's open is what makes it open; without that it stays private.");let _=p.name.replace(/\.[^.]+$/,"");Z({match:{samples:k,sampleRate:F,note:e("labNote").value===""?null:Number(e("labNote").value),label:_,sources:S(p.name),budget:Number(e("labBudget").value)}},_)}e("labMatch").onclick=()=>J(i??e("labAudio").files?.[0]),e("labMatchStudy").onclick=()=>{let p=t.getStudy();p&&Z({matchStudy:{study:p,controls:p.controls??{},label:p.name,sources:Os(p),budget:Number(e("labBudget").value)}},p.name)};function ne(p,k){d=p,e("labParent").textContent=`Parent: ${p.name} \xB7 ${G(p.engine).name} \xB7 route ${p.route}${k?` \xB7 from ${k}`:""}`,e("labFromParent").hidden=!1,e("labFromParent").textContent=`Start a family from ${p.name}`}function T(){e("labNextGen").disabled=h.length<2,e("labKeepFamily").disabled=h.length===0,e("labFamily").replaceChildren(...h.map((p,k)=>H(p.preset,{stars:p.stars??null,index:k,onStar:F=>w(k,F)})))}function B(p=d,{seed:k}={}){return p?(p!==d&&ne(p),u=oo(),m=0,h=ao(p,{seed:k}),T(),t.showTab?.("breed"),e("labFamilyStatus").textContent=`A family from ${p.name}: rate them, then ask for the next generation.`,o(`Started a family of ${h.length} from ${p.name}.`),h):(o("Choose a sound to breed from first."),[])}function w(p,k){if(!h[p])return;h[p].stars=Math.max(1,Math.min(5,k)),e("labFamily").children[p]?.querySelector(".stars")?.querySelectorAll("button").forEach((_,U)=>_.setAttribute("aria-pressed",String(U+1===h[p].stars)))}function I({seed:p=Date.now()&65535}={}){if(h.length<2)return h;let k=Es(h,{size:6,keep:2,seed:p});return m++,h=k.map(F=>({preset:F})),T(),e("labFamilyStatus").textContent=`Generation ${m}: the two you liked most stayed; the rest are their children.`,o(`Generation ${m}: ${h.length} sounds.`),h}async function $(){let p=`${$s(h[0]?.preset.name??"Family")} family`,k=0;try{for(let F of h)await E(F.preset,{name:`${$s(F.preset.name)}${F.stars?` ${"\u2605".repeat(F.stars)}`:""}`,facets:{family:u,familyName:p,generation:m,...F.stars?{rating:F.stars}:{}},tags:["family"]}),k++;n.confirm(`Kept all ${k} in your library, together as "${p}" \xB7 Menagerie sounds, generation ${m}`)}catch(F){o(`Kept ${k} of ${h.length}: ${F.message}.`)}return k}e("labFromBench").onclick=()=>{let p=t.getBench();p&&(ne(p,"the bench"),B())},e("labFromParent").onclick=()=>B(),e("labNextGen").onclick=()=>I(),e("labKeepFamily").onclick=()=>$(),e("labKeepFamily").hidden=!s.keepPreset;function D(){e("labMorphA").textContent=b?`${b.name} \xB7 ${G(b.engine).name}`:"Choose one",e("labMorphB").textContent=l?`${l.name} \xB7 ${G(l.engine).name}`:"Choose one",e("labMorphBuild").disabled=!(b&&l);for(let p of["labMorphT","labMorphHold","labMorphSteps","labMorphPoint","labMorphStop"])e(p).disabled=!g}function P(p,k){let F={...k,params:te(G(k.engine),k.params)};p==="a"?b=F:l=F,g=null,M=[],e("labMorphCards").replaceChildren(),D(),t.showTab?.("morph"),o(`${p==="a"?"A, where the morph starts":"B, where it ends"}: ${k.name}.`)}function ie(){let p=Math.round(Number(e("labMorphT").value)*100);e("labMorphOut").textContent=`${p}%`,e("labMorphT").setAttribute("aria-valuetext",g?`${p}% from ${g.a.name} toward ${g.b.name}`:`${p}%`)}async function xe(p){g=p,D(),(await t.voice()).post({plan:g,t:Number(e("labMorphT").value)})}async function we(){if(!b||!l)return e("labMorphStatus").textContent="Choose A and B first.",null;let p=b,k=l;return p.engine===k.engine?(await xe({kind:"glide",a:p,b:k}),e("labMorphStatus").textContent=`A glide on ${G(p.engine).name}. Move the slider, hold a chord, then make the steps or keep a point.`,o(`Morph pair ready: ${p.name} to ${k.name}`),g):(e("labMorphStatus").textContent=`Teaching ${G(k.engine).name} to sound like ${p.name}\u2026`,new Promise(F=>{N(_=>(_.step&&(e("labMorphStatus").textContent=`Teaching ${G(k.engine).name} to sound like ${p.name}: ${_.step.evals} tries, closest ${_.step.best.toFixed(1)}`),_.bridge?(xe({kind:"bridge",a:p,bridge:_.bridge,b:k}).then(()=>F(g)),e("labMorphStatus").textContent=`Ready: ${cn(_.bridge).fit}. The first half crossfades into its look-alike on ${G(k.engine).name}; the second half glides to ${k.name}.`,o(`Morph pair ready: ${p.name} to ${k.name}, across engines`),!0):_.error?(e("labMorphStatus").textContent=_.error,o(`The morph pair didn't build: ${_.error}`),F(null),!0):!1),"labMorphStatus").postMessage({bridge:{from:p,to:k.engine,budget:40}})}))}function le(p=5){return g?(M=Ps(g,p),e("labMorphCards").replaceChildren(...M.map(k=>H(k))),n.confirm(`Made ${M.length} steps from ${g.a.name} to ${g.b.name} \xB7 Menagerie sounds, in the Lab`),M):[]}function We(){if(!g)return null;let p=io(g,Number(e("labMorphT").value));return M.push(p),e("labMorphCards").append(H(p)),n.confirm(`Made ${p.name} \xB7 a Menagerie sound, not kept yet`,s.keepPreset?[{label:"Keep",run:()=>q(p).catch(k=>o(`Not kept: ${k.message}.`))}]:[]),p}async function Ke(){x=!x;let p=await t.voice();for(let k of[55,60,64])p.post({midi:x?[144,k,90]:[128,k,0]});e("labMorphHold").textContent=x?"Let go of the chord":"Hold a chord",e("labMorphHold").setAttribute("aria-pressed",String(x))}async function $e(){g=null,M=[],D(),x&&await Ke();let p=await t.voice(),k=t.getBench();p.post({stop:!0}),k&&p.post({preset:k}),e("labMorphStatus").textContent="",o("Morph stopped: the sound on the bench plays again.")}e("labMorphFromBench").onclick=()=>{let p=t.getBench();p&&P("a",p)},e("labMorphToBench").onclick=()=>{let p=t.getBench();p&&P("b",p)},e("labMorphBuild").onclick=()=>we(),e("labMorphT").oninput=async()=>{ie(),g&&(await t.voice()).post({t:Number(e("labMorphT").value)})},e("labMorphHold").onclick=()=>Ke(),e("labMorphSteps").onclick=()=>le(),e("labMorphPoint").onclick=()=>We(),e("labMorphStop").onclick=()=>$e();function qs(p,{from:k="Menagerie",arrival:F=!1}={}){let _=pe(p);t.bench(_,k),ne(_,k);let U=`From ${k}: ${_.name} \xB7 a sound on ${G(_.engine).name} \xB7 route ${_.route}`,Y=[{label:"Breed from it",run:()=>B(_)},{label:"Morph from it",run:()=>P("a",_)}];return F?n.arrival(U,Y):n.confirm(U,Y),_}function pn(p){e("labFromBench").disabled=!p,e("labMorphFromBench").disabled=!p,e("labMorphToBench").disabled=!p,e("labFromBench").textContent=p?`Start a family from ${p.name}`:"Start a family from the sound on the bench"}function fn(p){e("labMatchStudy").disabled=!p,e("labMatchStudy").textContent=p?`Match ${p.name} on the engines`:"Match a Fieldwork study on the engines"}return L(),D(),ie(),pn(null),fn(null),{receive:qs,startFamily:B,rate:w,nextGeneration:I,keepFamily:$,studyChanged:fn,benchChanged:pn,stop:A,hear:z,continueWithMenagerie:y,saveAsFile:C,setMorph:P,buildMorph:we,makeSteps:le,keepPoint:We,stopMorph:$e,chooseRecording:se,family:()=>h,parent:()=>d,results:()=>c,generation:()=>m,plan:()=>g,steps:()=>M,showMatches:j}}var lo=["C","C\u266F","D","E\u266D","E","F","F\u266F","G","A\u266D","A","B\u266D","B"],co=["C","C sharp","D","E flat","E","F","F sharp","G","A flat","A","B flat","B"],ho=t=>lo[t%12]+(Math.floor(t/12)-1);function Ds(t){let e=Bn(t),n=null;try{n=JSON.parse(t)}catch{return{kind:"unknown"}}if(e==="menagerie-preset")return{kind:e,preset:ln(n)??n};if(n?.envelope&&n.payload){if(n.format==="menagerie-preset"||n.payload?.engine)return{kind:"menagerie-preset",preset:ln(n)};if(n.format==="fieldwork-study")return{kind:"fieldwork-study",study:n.payload}}return e==="fieldwork-study"?{kind:e,study:n.study&&n.notes?n:n.payload??n}:{kind:e}}function js(t){let e=v=>document.getElementById(v),n=jn({app:"lab",idle:"Make a sound from a recording, or open one, then Hear a phrase or play the keys."}),r=n.shell,s=v=>n.say(v),o=null,a=null,i=null,d=null;async function h(){return o?(o.state==="suspended"&&await o.resume(),o):(o=new AudioContext,a||(a=await t.makeVoice(o),i&&a.post({preset:i})),o)}async function u(){return a?(o?.state==="suspended"&&await o.resume(),a):(t.voiceNeedsContext===!1?(a=await t.makeVoice(null),i&&a.post({preset:i})):await h(),a)}let m=v=>a?.post({midi:v});function c(v,S=null,{toVoice:L=!0}={}){return i=v,n.setCurrent({label:v.name,detail:`${G(v.engine).name} \xB7 ${v.route==="open"?"open":"private"}`,changed:!1}),e("summary").textContent=`On the bench: ${v.name}, a sound on ${G(v.engine).name}${S?`, from ${S}`:""}. Route ${v.route}.`,e("hearPhrase").disabled=!1,L&&a?.post({preset:v}),E?.benchChanged(v),v}function b(v,S=null){return d=v,E.studyChanged(v),c(Ns(v),S??"a Fieldwork study"),v}n.setStatus(r?{input:"Host MIDI",output:"Host audio"}:{input:"Computer keys",output:"This browser"}),n.setContinue([{label:"Continue with Menagerie",note:"A copy of the sound on the bench opens there; it stays here",shellLabel:t.handoffs?"Keep the sound for Menagerie":"Export the sound for Menagerie\u2026",shellNote:t.handoffs?"Kept in the suite library; Menagerie offers it when it next opens":"Saves a sound file to open in Menagerie",unavailable:()=>i?null:"Put a sound on the bench first",run:()=>E.continueWithMenagerie(i)},{label:"Export the sound",note:"A .preset.json file, with its route",shellLabel:"Export the sound\u2026",unavailable:()=>i?null:"Put a sound on the bench first",run:()=>E.saveAsFile(i)}]);async function l(v){let S=Ds(await v.text());return S.kind==="menagerie-preset"&&S.preset?(E.receive(S.preset,{from:v.name}),!0):S.kind==="fieldwork-study"&&S.study?.zones?(b(S.study,v.name),n.confirm(`Opened ${S.study.name} \xB7 a Fieldwork study, now a sound on the bench`,[{label:"Match it on the engines",run:()=>{C(e("tab-make")),e("labMatchStudy").click()}},{label:"Breed from it",run:()=>E.startFamily(i)}]),!0):(s(`${v.name} isn't a Menagerie sound or a Fieldwork study (it reads as ${S.kind}) \xB7 nothing changed.`),!1)}e("openSound").onclick=()=>{t.pickFile?t.pickFile("*.json",l):e("soundFile").click()},e("soundFile").onchange=()=>{let v=e("soundFile").files[0];v&&l(v),e("soundFile").value=""},e("hearPhrase").onclick=async()=>{if(!i)return;let v=await u();v.post({stop:!0}),v.post({preset:i}),v.post({schedule:hn}),s(`Playing ${i.name} on ${G(i.engine).name}.`)},e("stopAll").onclick=async()=>{(await u()).post({stop:!0}),s("Stopped.")};function g(){let v=e("keys");v.replaceChildren();for(let S=48;S<=72;S++){let L=document.createElement("button"),Z=[1,3,6,8,10].includes(S%12);L.type="button",L.className=Z?"black":"",L.dataset.n=String(S),L.setAttribute("aria-label",`${co[S%12]} ${Math.floor(S/12)-1}`),S%12===0&&(L.textContent=ho(S));let j=async()=>{!i||L.classList.contains("down")||(L.classList.add("down"),await u(),m([144,S,100]))},se=()=>{L.classList.contains("down")&&(L.classList.remove("down"),m([128,S,0]))};L.onpointerdown=J=>{try{L.setPointerCapture?.(J?.pointerId)}catch{}return j()},L.onpointerup=se,L.onpointercancel=se,L.onkeydown=J=>{(J.key===" "||J.key==="Enter")&&!J.repeat&&(J.preventDefault(),j())},L.onkeyup=J=>{(J.key===" "||J.key==="Enter")&&se()},L.onblur=se,v.append(L)}}let M={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12},x=0,z=new Set,A=v=>v?.closest?.("input:not([type=range]):not([type=checkbox]), select, textarea");addEventListener("keydown",async v=>{if(!i||v.repeat||v.metaKey||v.ctrlKey||v.altKey||A(v.target))return;let S=v.key.toLowerCase();if(S==="z"){x=Math.max(-36,x-12);return}if(S==="x"){x=Math.min(36,x+12);return}if(!(S in M))return;await u();let L=60+x+M[S];z.add(S+L),m([144,L,100])}),addEventListener("keyup",v=>{let S=v.key.toLowerCase();if(S in M)for(let L of[...z])L.startsWith(S)&&(z.delete(L),m([128,Number(L.slice(S.length)),0]))});let y=[...document.querySelectorAll('#lab [role="tab"]')];function C(v,S=!1){for(let L of y){let Z=L===v;L.setAttribute("aria-selected",String(Z)),L.tabIndex=Z?0:-1,e(L.getAttribute("aria-controls")).hidden=!Z}S&&v.focus()}for(let v of y)v.onclick=()=>C(v),v.onkeydown=S=>{let L=y.indexOf(v),Z=S.key==="ArrowRight"?(L+1)%y.length:S.key==="ArrowLeft"?(L-1+y.length)%y.length:S.key==="Home"?0:S.key==="End"?y.length-1:-1;Z>=0&&(S.preventDefault(),C(y[Z],!0))};let E=Bs({$:e,frame:n,shell:r,env:t,say:s,save:(v,S,L)=>t.save(v,S,L),voice:u,bench:(v,S,L)=>c(v,S,L),getBench:()=>i,getStudy:()=>d,showTab:v=>C(e(`tab-${v}`))});g(),t.voiceNeedsContext===!1&&u();let q=r?null:(t.receive??$n)("lab"),H=(async()=>{q&&await N(q)})();async function N(v){if(v.kind==="audio"){E.chooseRecording({name:v.filename??v.name,arrayBuffer:()=>v.file.arrayBuffer()}),C(e("tab-make")),n.arrival(`From ${v.fromName}: ${v.name} \xB7 a recording`,[{label:"Make sounds from it",run:()=>e("labMatch").click()}]);return}let S=await v.file.text(),L=Ds(S);if(v.kind==="menagerie-preset"&&L.preset){E.receive(L.preset,{from:v.fromName,arrival:!0});return}if(v.kind==="fieldwork-study"&&L.study?.zones){b(L.study,v.fromName),n.arrival(`From ${v.fromName}: ${L.study.name} \xB7 a study, now a sound on the bench${v.detail?` \xB7 ${v.detail}`:""}`,[{label:"Match it on the engines",run:()=>{C(e("tab-make")),e("labMatchStudy").click()}},{label:"Breed from it",run:()=>E.startFamily(i)}]);return}n.arrival(`From ${v.fromName}: ${v.name} (${v.kind}) \xB7 the Lab can't read that \xB7 nothing changed`)}return{frame:n,lab:E,ready:H,openFile:l,openStudy:b,checkArrivals:()=>Nn("lab",{library:t.handoffs??null,frame:n,take:v=>N(v)}),bench:(v,S,L)=>c(pe(v),S,L),sound:()=>i,study:()=>d,showTab:v=>C(e(`tab-${v}`)),fileName:v=>`${ft(v.name)}.preset.json`}}var Rs="menagerie.kept";function po(t){try{let e=JSON.parse(localStorage.getItem(Rs)??"[]");return e.unshift(t),localStorage.setItem(Rs,JSON.stringify(e.slice(0,200))),{ok:!0,where:"this browser's library (Menagerie's Yours)"}}catch(e){return{ok:!1,error:/quota/i.test(String(e))?"this browser's storage is full":e.message}}}var fo=null,uo=t=>fo??=t.audioWorklet.addModule(new URL("./worklet.js",import.meta.url));js({async makeVoice(t){await uo(t);let e=new AudioWorkletNode(t,"menagerie-voice",{outputChannelCount:[2]});return e.connect(t.destination),{post:n=>e.port.postMessage(n)}},worker:()=>new Worker(new URL("./work.js",import.meta.url),{type:"module"}),save(t,e,n){let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([e],{type:n})),r.download=t,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e3)},keepPreset:async t=>po(t)});
