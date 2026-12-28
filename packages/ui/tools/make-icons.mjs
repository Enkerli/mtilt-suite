#!/usr/bin/env node
/**
 * Suite icon generator — one grammar, every app.
 *
 * Grammar: paper tile (cream, soft radius, hairline border), ink glyph,
 * exactly ONE accent hue per app drawn from the dimension palette so the
 * family reads as a set. Colors are literals (icons render outside any
 * CSS context) taken from tokens.css light theme — light is the suite's
 * default design target.
 *
 * Outputs SVG sources to packages/ui/icons/. PNGs for JUCE ICON_BIG are
 * rendered by tools/render-icon.swift on a Mac, or tools/render-icon.py
 * (Pillow) anywhere for every icon without text. Regenerate after edits here:
 *   node packages/ui/tools/make-icons.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PAPER = "#f5f2eb", RAISED = "#fcfbf7", INK = "#2d2b27", BORDER = "#ddd6ca";
const ACCENT = {
  breath: "#3b79be",   // action blue (deepened breath)
  expr: "#2d9d8a",
  pressure: "#d28330",
  slide: "#a35bbf",
  bend: "#c39529",
  vel: "#7a4cff",
};

const tile = (glyph) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="${PAPER}"/>
  <rect x="16" y="16" width="992" height="992" rx="208" fill="none" stroke="${BORDER}" stroke-width="12"/>
${glyph}
</svg>
`;

const dot = (x, y, r, fill, stroke = INK, sw = 14) =>
  `  <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

/** 12 dots on a ring; `filled` pcs get the accent. pc 0 at top, clockwise. */
function pcsRing(cx, cy, r, dotR, filled, accent) {
  const out = [];
  for (let pc = 0; pc < 12; pc++) {
    const a = (pc / 12) * Math.PI * 2;
    const x = (cx + r * Math.sin(a)).toFixed(1);
    const y = (cy - r * Math.cos(a)).toFixed(1);
    out.push(dot(x, y, dotR, filled.includes(pc) ? accent : RAISED));
  }
  return out.join("\n");
}

const icons = {
  // ProgGenie — a voice-leading path: chords as dot-columns, smooth steps.
  proggenie: tile(`
  <polyline points="240,672 460,560 686,604 814,432" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
${dot(240, 672, 56, ACCENT.breath)}
${dot(240, 520, 40, RAISED)}
${dot(460, 560, 56, ACCENT.breath)}
${dot(460, 408, 40, RAISED)}
${dot(686, 604, 56, ACCENT.breath)}
${dot(686, 452, 40, RAISED)}
${dot(814, 432, 56, ACCENT.breath)}
${dot(814, 280, 40, RAISED)}`),

  // MIDIcurator — curated clip bars (piano-roll grammar), one bar chosen.
  midicurator: tile(`
  <rect x="232" y="312" width="384" height="96" rx="48" fill="${RAISED}" stroke="${INK}" stroke-width="14"/>
  <rect x="312" y="464" width="480" height="96" rx="48" fill="${ACCENT.expr}" stroke="${INK}" stroke-width="14"/>
  <rect x="232" y="616" width="288" height="96" rx="48" fill="${RAISED}" stroke="${INK}" stroke-width="14"/>
  <path d="M 696 632 l 44 52 84 -104" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`),

  // PitchFold — an outlier note folds onto the scale ring.
  pitchfold: tile(`
${pcsRing(512, 512, 268, 42, [0, 2, 4, 5, 7, 9, 11], ACCENT.slide)}
${dot(512, 512, 30, INK, INK, 0)}
  <path d="M 776 240 Q 668 276 600 348" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
  <path d="M 596 296 L 600 348 L 652 350" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
${dot(800, 222, 34, RAISED)}`),

  // PickPCS — the ring itself, a set picked out.
  pickpcs: tile(`
${pcsRing(512, 512, 268, 46, [0, 3, 7, 10], ACCENT.pressure)}
${dot(512, 512, 96, RAISED)}`),

  // exquisite-fingerings — hex cluster, fingertip on one pad.
  "exquisite-fingerings": tile(`
  <g stroke="${INK}" stroke-width="16" stroke-linejoin="round">
    <polygon points="512,180 688,282 688,486 512,588 336,486 336,282" fill="${RAISED}"/>
    <polygon points="336,486 512,588 512,792 336,894 160,792 160,588" fill="${RAISED}" transform="translate(0,-102)"/>
    <polygon points="688,486 864,588 864,792 688,894 512,792 512,588" fill="${ACCENT.bend}" transform="translate(0,-102)"/>
  </g>
${dot(688, 690, 56, INK, INK, 0)}`),

  // Chord dictionary — the symbol on the page, serif voice.
  "chord-dictionary": tile(`
  <rect x="232" y="200" width="560" height="624" rx="40" fill="${RAISED}" stroke="${INK}" stroke-width="16"/>
  <line x1="312" y1="640" x2="712" y2="640" stroke="${BORDER}" stroke-width="14"/>
  <line x1="312" y1="720" x2="600" y2="720" stroke="${BORDER}" stroke-width="14"/>
  <text x="512" y="500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="300" fill="${INK}">C<tspan fill="${ACCENT.vel}">∆</tspan></text>`),

  // DrawnQurve — a drawn gesture curve: ink stroke, fingertip at the live
  // end. (First pass in the family grammar; flag for the design pass.)
  drawnqurve: tile(`
  <path d="M 216 736 C 340 736 330 420 470 420 C 610 420 570 620 700 560 C 762 531 790 452 800 372"
        fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>
${dot(216, 736, 40, RAISED)}
${dot(800, 372, 58, ACCENT.slide)}`),

  // Workspace — movable module tiles wired to one bus. (Glyph is a first
  // pass in the family grammar; flag for the design pass.)
  workspace: tile(`
  <g stroke="${INK}" stroke-width="16">
    <line x1="496" y1="332" x2="560" y2="332"/>
    <line x1="332" y1="432" x2="332" y2="496"/>
    <line x1="676" y1="552" x2="676" y2="616"/>
    <line x1="432" y1="704" x2="496" y2="704"/>
  </g>
  <g stroke="${INK}" stroke-width="16">
    <rect x="232" y="232" width="264" height="200" rx="40" fill="${RAISED}"/>
    <rect x="560" y="232" width="232" height="320" rx="40" fill="${RAISED}"/>
    <rect x="232" y="496" width="200" height="296" rx="40" fill="${ACCENT.breath}"/>
    <rect x="496" y="616" width="296" height="176" rx="40" fill="${RAISED}"/>
  </g>`),

  // Consort (formerly the Arranger) — one line in, a consort out: it fans
  // into four voices, the melody (top) in the accent, the others in ink.
  consort: tile(`
  <line x1="200" y1="512" x2="420" y2="512" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>
  <g fill="none" stroke-width="30" stroke-linecap="round">
    <path d="M 420 512 C 520 512 520 300 620 300 L 790 300" stroke="${ACCENT.bend}" stroke-width="38"/>
    <path d="M 420 512 C 520 512 520 442 620 442 L 790 442" stroke="${INK}"/>
    <path d="M 420 512 C 520 512 520 582 620 582 L 790 582" stroke="${INK}"/>
    <path d="M 420 512 C 520 512 520 724 620 724 L 790 724" stroke="${INK}"/>
  </g>
${dot(420, 512, 40, INK, INK, 0)}
${dot(800, 300, 56, ACCENT.bend)}
${dot(800, 442, 42, RAISED)}
${dot(800, 582, 42, RAISED)}
${dot(800, 724, 42, RAISED)}`),

  // GloriArp (formerly Learner) — a glorified arpeggiator: a chord (the
  // stacked dots) unfolds into a pattern that moves, notes of varied
  // weight, and lands on one bright note.
  gloriarp: tile(`
  <line x1="256" y1="352" x2="256" y2="672" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
  <path d="M 256 512 C 320 512 340 612 404 612 C 468 612 452 452 516 452 C 584 452 560 660 628 660 C 708 660 676 400 732 368 C 756 354 770 336 784 324"
        fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
${dot(256, 352, 46, RAISED)}
${dot(256, 512, 46, RAISED)}
${dot(256, 672, 46, RAISED)}
${dot(404, 612, 30, RAISED)}
${dot(516, 452, 38, RAISED)}
${dot(628, 660, 30, RAISED)}
${dot(796, 316, 60, ACCENT.pressure)}
  <g stroke="${INK}" stroke-width="22" stroke-linecap="round">
    <line x1="796" y1="192" x2="796" y2="226"/>
    <line x1="884" y1="228" x2="860" y2="252"/>
    <line x1="920" y1="316" x2="886" y2="316"/>
  </g>`),

  // Flue (the Breath Router as a plugin) — ragged breath goes in, passes
  // through a narrow channel (the flue), and leaves as one smooth line.
  flue: tile(`
  <polyline points="176,560 222,560 248,420 276,636 304,444 332,612 360,470 388,580 420,512" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="420" y="372" width="152" height="280" rx="48" fill="${RAISED}" stroke="${INK}" stroke-width="16"/>
  <path d="M 572 512 C 664 512 660 360 752 360 C 778 360 794 352 806 346" fill="none" stroke="${ACCENT.breath}" stroke-width="38" stroke-linecap="round"/>
${dot(818, 340, 60, ACCENT.breath)}`),

  // Fieldwork — a sound comes in as a wave and comes out as its harmonics, a bar each (the fundamental in
  // the accent). Draft A of three (2026-12-23); B (two routes) and C (a field notebook) are with the drafts.
  // Fieldwork — one sound, gathered into two routes: an open ring (the open model) and a closed box (yours).
  fieldwork: tile(`
  <g transform="translate(-6 11)">
  <polyline points="150,512 186,512 210,430 240,600 270,446 300,578 330,470 360,512 410,512" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 410 512 C 520 512 540 316 660 316 L 700 316" fill="none" stroke="${ACCENT.expr}" stroke-width="32" stroke-linecap="round"/>
  <path d="M 410 512 C 520 512 540 708 660 708 L 680 708" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
${dot(790, 316, 92, RAISED, ACCENT.expr, 30)}
  <rect x="700" y="624" width="176" height="168" rx="36" fill="${RAISED}" stroke="${INK}" stroke-width="16"/>
${dot(788, 708, 30, INK)}
  </g>`),

  // Menagerie — a menagerie: four tiles, four kinds of sound (sine, saw, square, a struck
  // decay), one in the accent. Alex picked B, *four tiles*, of three drafts (2026-12-23); A and C stay in tools/icon-drafts/.
  menagerie: tile(`
  <g stroke="${INK}" stroke-width="14">
    <rect x="232" y="232" width="264" height="264" rx="56" fill="${RAISED}"/>
    <rect x="528" y="232" width="264" height="264" rx="56" fill="${RAISED}"/>
    <rect x="232" y="528" width="264" height="264" rx="56" fill="${RAISED}"/>
    <rect x="528" y="528" width="264" height="264" rx="56" fill="${ACCENT.vel}"/>
  </g>
  <path d="M 272 364 C 302 284 332 284 364 364 C 396 444 426 444 456 364" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
  <path d="M 568 424 L 660 304 L 660 424 L 752 304" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 272 720 L 272 600 L 364 600 L 364 720 L 456 720 L 456 600" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 568 660 C 590 580 606 580 622 660 C 638 720 650 720 662 660 C 674 620 684 620 694 660 C 704 690 714 690 724 660 L 752 660" fill="none" stroke="${RAISED}" stroke-width="20" stroke-linecap="round"/>`),
  // Trace — not snapped: the steps a quantizer would draw, faint, and the line as it was
  // really played weaving through them, the pen at its tip in the bend accent. Alex picked C of three (2026-12-23).
  trace: tile(`
  <path d="M 176 668 L 336 668 L 336 572 L 512 572 L 512 428 L 688 428 L 688 380 L 848 380" fill="none" stroke="#cfc7b8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 176 700 C 260 700 280 640 336 620 C 392 600 440 600 480 560 C 520 520 540 440 600 420 C 640 406 652 446 680 446 C 708 446 716 362 744 362 C 772 362 780 420 808 420 C 830 420 838 392 848 390" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
${dot(848, 390, 40, ACCENT.bend, INK, 16)}`),

  // Practice — round and round: one turn yours (ink), one the partner's (the accent, the reply's
  // purple in the panel), each ending where the other starts. Alex picked C of three drafts (2026-12-24); A and B
  // stay in tools/icon-drafts/.
  practice: tile(`
  <path d="M 268 448 C 300 300 420 224 540 232 C 660 240 744 316 764 400" fill="none" stroke="${INK}" stroke-width="32" stroke-linecap="round"/>
  <polygon points="720,384 772,452 812,376" fill="${INK}"/>
  <path d="M 756 576 C 724 724 604 800 484 792 C 364 784 280 708 260 624" fill="none" stroke="${ACCENT.slide}" stroke-width="32" stroke-linecap="round"/>
  <polygon points="304,640 252,572 212,648" fill="${ACCENT.slide}"/>
${dot(540, 232, 40, RAISED)}
${dot(484, 792, 40, ACCENT.slide)}`),

  // Lab — a flask with a sound in it: the wave is the sound being made, two bubbles rising off it. Working icon
  // (A of three drafts, 2026-12-27, when the Lab became its own piece); B and C are in tools/icon-drafts/.
  lab: tile(`
  <path d="M 420 208 L 420 420 L 236 744 C 216 780 240 816 280 816 L 744 816 C 784 816 808 780 788 744 L 604 420 L 604 208" fill="${RAISED}" stroke="${INK}" stroke-width="30" stroke-linejoin="round"/>
  <line x1="372" y1="208" x2="652" y2="208" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>
  <path d="M 300 640 C 360 580 400 580 452 640 C 504 700 544 700 596 640 C 648 580 688 580 724 630" fill="none" stroke="${ACCENT.pressure}" stroke-width="34" stroke-linecap="round"/>
${dot(480, 500, 30, ACCENT.pressure)}
${dot(552, 440, 22, RAISED)}`),
  // Swoop (2026-12-27) — three ribbons sweeping up, Alex's own drawing (Swoop 0.2's 44-pixel bar icon, scaled
  // onto the suite's tile). Two versions, as he asked. The light one is Swoop's icon (Alex, 2026-12-27, E24): the
  // suite's paper tile, his three hues deepened to hold ≥3:1 on paper, used for the app, the plugin, the site and
  // the frame. The dark one is his, kept beside it: the ink tile and his three pastel hues (swoop-dark.svg).
  swoop: tile(`
  <path d="M 196 557 C 489 557 467 219 805 219" fill="none" stroke="#c4513b" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 715 C 489 715 467 377 805 377" fill="none" stroke="#55861b" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 873 C 489 873 467 535 805 535" fill="none" stroke="#6a5cd3" stroke-width="90" stroke-linecap="round"/>`),
  "swoop-dark": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="16" y="16" width="992" height="992" rx="208" fill="#202329"/>
  <path d="M 196 557 C 489 557 467 219 805 219" fill="none" stroke="#ffc0ab" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 715 C 489 715 467 377 805 377" fill="none" stroke="#dfff81" stroke-width="90" stroke-linecap="round"/>
  <path d="M 196 873 C 489 873 467 535 805 535" fill="none" stroke="#ada6ff" stroke-width="90" stroke-linecap="round"/>
</svg>
`,

  // Style gallery — the palette itself.
  "style-gallery": tile(`
  <g stroke="${INK}" stroke-width="14">
    <rect x="260" y="260" width="220" height="220" rx="48" fill="${ACCENT.breath}"/>
    <rect x="544" y="260" width="220" height="220" rx="48" fill="${ACCENT.pressure}"/>
    <rect x="260" y="544" width="220" height="220" rx="48" fill="${ACCENT.expr}"/>
    <rect x="544" y="544" width="220" height="220" rx="48" fill="${RAISED}"/>
  </g>`),
};

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "icons");
mkdirSync(outDir, { recursive: true });
// Drafts not picked (kept for reference), written to tools/icon-drafts/ (not icons/), so nothing ships them.
const drafts = {
  // A — the first working icon: one line that is a sine, then a saw, then a square, ending in the accent.
  "menagerie-a": tile(`
  <path d="M 160 512 C 205 362 250 362 295 512 C 340 662 385 662 430 512 L 530 382 L 530 642 L 600 552 L 600 382 L 700 382 L 700 642 L 790 642 L 790 512" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
${dot(858, 512, 56, ACCENT.vel)}`),

  // C — a morph: a saw (one engine) bends into a sine (another), with the accent where the morph stands.
  "menagerie-c": tile(`
  <path d="M 176 420 L 266 300 L 266 420 L 356 300 L 356 420" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 356 420 C 480 420 500 640 668 640" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-dasharray="2 40"/>
  <path d="M 668 640 C 700 560 728 560 758 640 C 788 720 816 720 848 640" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
${dot(512, 530, 60, ACCENT.vel)}`),
  // Lab drafts (2026-12-27). A, the flask, is the working icon above.
  // B — a family: two parent sounds (a sine, a saw) and the child between them, in the accent.
  "lab-b": tile(`
  <path d="M 300 360 L 512 600 L 724 360" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
${dot(300, 340, 92, RAISED)}
${dot(724, 340, 92, RAISED)}
  <path d="M 248 340 C 268 290 284 290 300 340 C 316 390 332 390 352 340" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
  <path d="M 676 376 L 724 300 L 724 376 L 772 300" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
${dot(512, 664, 118, ACCENT.pressure)}
  <path d="M 440 664 C 470 600 490 600 512 664 L 560 600 L 584 664" fill="none" stroke="${RAISED}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`),
  // C — a morph pair and its steps: A and B at the ends, three sounds between them, the middle one in the accent.
  "lab-c": tile(`
  <line x1="220" y1="512" x2="804" y2="512" stroke="#cfc7b8" stroke-width="18" stroke-linecap="round"/>
  <g stroke="${INK}" stroke-width="14">
    <rect x="160" y="432" width="160" height="160" rx="40" fill="${RAISED}"/>
    <rect x="704" y="432" width="160" height="160" rx="40" fill="${RAISED}"/>
  </g>
${dot(376, 512, 34, RAISED)}
${dot(512, 512, 52, ACCENT.pressure)}
${dot(648, 512, 34, RAISED)}
  <path d="M 196 512 C 214 470 226 470 240 512 C 254 554 266 554 284 512" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
  <path d="M 740 548 L 740 476 L 784 476 L 784 548 L 828 548" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`),
  // Practice drafts (2026-12-24). Alex picked C (round and round), above; A and B are kept here.
  "practice-a": tile(`
  <polyline points="200,400 296,336 392,392 488,300" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
${dot(200, 400, 40, RAISED)}
${dot(296, 336, 40, RAISED)}
${dot(392, 392, 40, RAISED)}
${dot(488, 300, 40, RAISED)}
  <path d="M 556 300 C 760 300 784 520 600 560" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
  <polygon points="616,520 560,566 624,602" fill="${INK}"/>
  <polyline points="536,652 632,716 728,644 824,700" fill="none" stroke="${ACCENT.slide}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
${dot(536, 652, 40, ACCENT.slide)}
${dot(632, 716, 40, ACCENT.slide)}
${dot(728, 644, 40, ACCENT.slide)}
${dot(824, 700, 40, ACCENT.slide)}`),
  // B — your own note: the line's notes, one of them left open (a ring) and a note of your own above it, the ◆
  // the panel marks your notes with, in your colour (ochre). Nothing is scored.
  "practice-b": tile(`
  <polyline points="208,640 352,548 496,592 640,500 784,420" fill="none" stroke="#cfc7b8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
${dot(208, 640, 46, RAISED)}
${dot(352, 548, 46, RAISED)}
${dot(496, 592, 46, RAISED)}
  <circle cx="640" cy="500" r="46" fill="none" stroke="#cfc7b8" stroke-width="14"/>
${dot(784, 420, 46, RAISED)}
  <polygon points="640,272 712,344 640,416 568,344" fill="${ACCENT.pressure}" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>`),
};
const draftDir = join(here, "icon-drafts");
mkdirSync(draftDir, { recursive: true });
for (const [name, svg] of Object.entries(drafts)) writeFileSync(join(draftDir, `${name}.svg`), svg);

for (const [name, svg] of Object.entries(icons)) {
  writeFileSync(join(outDir, `${name}.svg`), svg);
  console.log(`icons/${name}.svg`);
}
