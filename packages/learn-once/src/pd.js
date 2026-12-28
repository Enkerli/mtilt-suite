// SPDX-License-Identifier: CC0-1.0
// Learn once, play locally: the two Pd vanilla patches, each carrying its own data so the file travels alone.
// Pocket plays the groove on MIDI channel 10; Breath plays the voice as six sine waves.
// Ported from the CC0 kit "MTILT · Learn once, play locally" (voice.py), line for line, so the patches match its own.

/** Python's str() of a number, as voice.py writes it into a box. */
const pyNum = (x) => {
  if (Number.isInteger(x)) return String(x);
  const s = String(x);
  // Python writes small numbers with an exponent: 1e-05, 5e-05.
  if (Math.abs(x) < 1e-4 && x !== 0) {
    const [m, e] = x.toExponential().split("e");
    const exp = Number(e);
    return `${m}e${exp < 0 ? "-" : "+"}${String(Math.abs(exp)).padStart(2, "0")}`;
  }
  return s;
};
const pyStr = (x) => (typeof x === "number" ? pyNum(x) : String(x));

class Patch {
  constructor(w, h) { this.top = `#N canvas 40 35 ${w} ${h} 12;`; this.boxes = []; this.wires = []; }
  box(x, y, s, kind = "obj") {
    s = s.replaceAll("$0", "\\$0").replaceAll("$1", "\\$1").replaceAll(",", "\\,").replaceAll(";", "\\;");
    this.boxes.push(`#X ${kind} ${x} ${y} ${s};`);
    return this.boxes.length - 1;
  }
  text(x, y, s) { return this.box(x, y, s, "text"); }
  msg(x, y, s) { return this.box(x, y, pyStr(s), "msg"); }
  num(x, y, label = "-") { return this.box(x, y, `7 0 0 0 ${label} - - 0`, "floatatom"); }
  wire(a, b, out = 0, into = 0) { this.wires.push([a, out, b, into]); }
  chain(...ids) { for (let k = 0; k + 1 < ids.length; k++) this.wire(ids[k], ids[k + 1]); }
  lines() { return [this.top, ...this.boxes, ...this.wires.map((t) => `#X connect ${t.join(" ")};`)]; }
  write() { return `${this.lines().join("\n")}\n`; }
}

/** Breath.pd: a mono additive voice, MIDI channel 1 with CC2, its nine rows of amplitudes inside. */
export function breathPd(model) {
  const p = new Patch(1160, 865);
  const o = p.box.bind(p), m = p.msg.bind(p), w = p.wire.bind(p), t = p.text.bind(p);
  const last = () => p.boxes.length - 1;
  t(18, 12, "BREATH   /   mono additive study     •     MIDI in 1 + CC2     •     audio out");
  t(18, 39, "DSP on. Click a note and then a breath value. Click OFF to release. A new note replaces the last.");
  t(18, 65, "Pitch"); t(397, 65, "OFF"); t(555, 65, "Breath"); t(800, 65, "Data • open the nine rows here");
  const bank = o(800, 94, "text define -k $0-bank");
  const rows = model.amplitudes.flatMap((note) => note.map((pair) => pair.flat().map(pyStr).join(" ")));
  p.boxes[bank] += `\n#A set ${rows.join(" \\; ")} \\;;`;
  const ni = o(18, 138, "notein 1"), pack = o(18, 172, "pack f f"), rev = o(18, 207, "unpack f f");
  w(ni, pack); w(ni, pack, 1, 1); w(pack, rev);
  const test = o(137, 207, "> 0"); w(rev, test, 1);
  const gate = o(18, 241, "spigot"); w(rev, gate); w(test, gate, 0, 1);
  const on = o(176, 239, "t b f f"); w(gate, on);
  [48, 52, 55, 59, 62].forEach((n, i) => w(m(18 + i * 62, 96, n), on));
  w(on, o(279, 280, "mtof"), 2); w(last(), o(279, 313, "s $0-hz"));
  const lastNote = o(18, 281, "sel -1"); w(on, lastNote, 2, 1);
  // Filter note-offs before comparing with the last note, so a note-on never releases.
  const offgate = o(18, 318, "spigot"); w(rev, offgate); w(test, o(102, 282, "== 0")); w(last(), offgate, 0, 1); w(offgate, lastNote);
  const release = m(18, 355, "0 75"); w(lastNote, release); w(m(397, 96, "bang"), release);
  const env = o(18, 394, "s $0-gate"); w(release, env);
  const attack = m(176, 355, "1 17"); w(on, attack); w(attack, env);
  const shape = m(178, 395, "1 5 , 0 180 42"); w(on, shape); w(shape, o(178, 428, "s $0-phase"));
  t(800, 137, "Rows grouped by note 48 / 55 / 62.");
  t(800, 162, "Each group has breath 30 / 70 / 110.");
  t(800, 187, "First six values control the attack.");
  t(800, 212, "Last six control the sustained colour.");
  t(800, 237, "Select a note again after editing.");
  const reg = o(361, 241, "expr 3*($f1>=52)+3*($f1>=59)"); w(on, reg, 1);
  const base = o(361, 282, "t b f"); w(reg, base);
  const cc = o(555, 166, "clip 0 127"); w(o(555, 132, "ctlin 2 1"), cc);
  [0, 30, 50, 70, 90, 110].forEach((b, j) => w(m(480 + 48 * j, 96, b), cc));
  const c = o(555, 202, "f 70"); w(cc, c); w(base, c);
  const cm = o(555, 317, "t f f f"); w(c, cm);
  const scale = o(776, 318, "expr min(1 , $f1/30)"); w(cm, scale, 2);
  w(scale, o(776, 354, "s $0-low"));
  const frac = o(564, 354, "expr min(1 , max(0 , ($f1-30)/40-($f1>=70)))"); w(cm, frac, 1);
  w(frac, o(564, 390, "s $0-mix"));
  const addr = o(363, 352, ">= 70"); w(cm, addr);
  const plus = o(363, 388, "+"); w(base, plus, 1, 1); w(addr, plus);
  const trig = o(363, 423, "t f f"); w(plus, trig);
  const up = o(650, 426, "+ 1"); w(trig, up, 1);
  for (const [x, src, name] of [[363, trig, "a"], [650, up, "b"]]) p.chain(src, o(x, 462, "text get $0-bank"), o(x, 496, `s $0-${name}`));
  t(20, 490, "Nearest register. Continuous breath.");
  t(20, 514, "Edit the 180 ms fade above.");
  // Each partial is inline so the file travels alone.
  for (let i = 0; i < 6; i++) {
    const q = new Patch(720, 590);
    const a = q.box.bind(q), b = q.wire.bind(q);
    q.text(18, 14, `HARMONIC ${i + 1}    /    Blend between CC anchors and then between attack and sustain`);
    const ua = a(18, 95, `unpack ${Array(12).fill("f").join(" ")}`), ub = a(280, 95, `unpack ${Array(12).fill("f").join(" ")}`);
    b(a(18, 56, "r $0-a"), ua); b(a(280, 56, "r $0-b"), ub);
    const mix = a(546, 95, "r $0-mix");
    const outs = [];
    for (let k = 0; k < 2; k++) {
      const x = 18 + 313 * k, e = a(x, 173, "expr $f1+($f2-$f1)*$f3");
      b(ua, e, i + k * 6); b(ub, e, i + k * 6, 1); b(mix, e, 0, 2);
      const l = a(x, 253, "line~"); q.chain(e, a(x, 212, "pack f 14"), l); outs.push(l);
    }
    const phase = a(556, 250, "vline~"); b(a(556, 208, "r $0-phase"), phase);
    const amp = a(18, 318, "expr~ $v2+($v1-$v2)*$v3"); b(outs[0], amp); b(outs[1], amp, 0, 1); b(phase, amp, 0, 2);
    const osc = a(350, 393, "osc~"); q.chain(a(350, 318, "r $0-hz"), a(350, 353, `* ${i + 1}`), osc);
    const mult = a(18, 436, "*~"); b(amp, mult); b(osc, mult, 0, 1); b(mult, a(18, 478, "throw~ $0-sum"));
    const name = `partial-${i + 1}`;
    p.boxes.push([`#N canvas 90 90 720 590 ${name} 0;`, ...q.boxes, ...q.wires.map((v) => `#X connect ${v.join(" ")};`), `#X restore ${18 + i * 159} 573 pd ${name};`].join("\n"));
  }
  const mixIn = o(18, 630, "catch~ $0-sum");
  const peak = Math.max(...model.amplitudes.flatMap((n) => n.flatMap((pair) => pair.map((ph) => ph.reduce((s, x) => s + x, 0)))));
  const g = Math.round((0.42 / Math.max(peak, 0.0001)) * 1e5) / 1e5;
  const gain = o(18, 669, `*~ ${pyNum(g)}`), level = o(18, 710, "*~"), vol = o(18, 749, "*~"), dac = o(18, 788, "dac~");
  p.chain(mixIn, gain, level, vol, dac); w(vol, dac, 0, 1);
  for (const [x, key, dest] of [[240, "low", level], [478, "gate", vol]]) {
    const r = o(x, 635, `r $0-${key}`), l = o(x, 710, "line~");
    if (key === "low") p.chain(r, o(x, 673, "pack f 14"), l); else w(r, l);
    w(l, dest, 0, 1);
  }
  t(246, 773, "Below CC2 30 the level fades. Above 110 the spectrum stays bright.");
  t(246, 803, "This study uses six sine waves. It omits reed feedback and noise.");
  return p.write();
}

/** Pocket.pd: the groove as a generative kit on MIDI channel 10, its bars and transitions inside. */
export function pocketPd(g) {
  const p = new Patch(1120, 835);
  const o = p.box.bind(p), m = p.msg.bind(p), w = p.wire.bind(p), t = p.text.bind(p);
  t(20, 14, "TOGETHER   /   kit only      •      send MIDI channel 10 to a drum instrument");
  t(20, 42, "Click 1 to start and 0 to stop. Change timing and accents before the next bar. Change tempo while stopped.");
  t(20, 78, "RUN     STOP       RESET          BPM                   TIMING               ACCENTS             SEED");
  const table = (x, y, name, rows) => {
    const idx = o(x, y, `text define -k $0-${name}`);
    p.boxes[idx] += `\n#A set ${rows.map((r) => (r.length ? r.map(pyStr).join(" ") : "-1 0 0 0")).join(" \\; ")} \\;;`;
  };
  table(765, 208, "hits", g.cells.map((cell) => cell.flatMap(([s, n, v, d]) => [n, v, d, s])));
  table(765, 300, "next", g.nextCounts.map((row) => row.flatMap((count, i) => Array(count).fill(i))));
  t(765, 181, "EDIT A BAR    /    one row per cell");
  t(765, 236, "Repeat pitch, velocity, offset, slot.");
  t(765, 273, "EDIT WHAT FOLLOWS    /    rows from 0");
  t(765, 329, "Repeat a number to raise its chances.");
  t(765, 353, "Keep at least one destination per row.");
  const metro = o(20, 198, "metro 2307.6923"); w(m(20, 108, 1), metro);
  const end = o(83, 145, "t f b"); w(m(83, 108, 0), end); w(end, metro);
  const clear = m(133, 189, "clear"); w(end, clear, 1); w(clear, o(133, 220, "s $0-clear"));
  const state = o(20, 252, `f ${g.start}`); w(m(177, 108, g.start), state, 0, 1); w(metro, state);
  const trig = o(20, 291, "t f f f"); w(state, trig); w(trig, p.num(144, 293, "cell"), 2);
  const tempo = o(281, 150, "expr 125/$f1"); w(tempo, o(356, 192, "s $0-tick"));
  const bar = o(281, 192, "* 1920"); w(tempo, bar); w(bar, metro, 0, 1);
  [80, 104, 132].forEach((b, i) => w(m(273 + 50 * i, 108, b), tempo));
  for (const [x, name] of [[465, "time"], [650, "vel"]]) {
    const bus = o(x, 150, `s $0-${name}`);
    [0, 0.5, 1].forEach((v, j) => w(m(x + 48 * j, 108, v), bus));
  }
  const nxt = o(20, 349, "text get $0-next"); w(trig, nxt, 1);
  const a = o(20, 387, "t l l"); w(nxt, a);
  const store = o(130, 554, "list store"); w(a, store, 1, 1);
  const length = o(20, 424, "list length"), r = o(20, 461, "t b f"), pick = o(20, 500, "random 1");
  p.chain(a, length, r, pick, m(20, 550, "get $1 1"), store, o(130, 595, "s $0-choice"));
  w(r, pick, 1, 1); w(o(132, 253, "r $0-choice"), state, 0, 1);
  w(m(846, 108, "seed 73"), o(846, 142, "s $0-seed")); w(o(125, 460, "r $0-seed"), pick);
  const get = o(318, 287, "text get $0-hits"); w(trig, get);
  const split = o(318, 326, "t l b l"); w(get, split);
  const lst = o(510, 535, "list store"); w(split, lst, 2, 1);
  const zero = m(446, 361, 0); w(split, zero, 1);
  const size = o(318, 362, "list length"), each = o(318, 396, "div 4"), guard = o(318, 430, "moses 1");
  p.chain(split, size, each, guard);
  const loop = o(396, 466, "until"); w(guard, loop, 1);
  const count = o(396, 502, "f 0"); w(zero, count, 0, 1); w(loop, count);
  const inc = o(462, 502, "+ 4"); w(count, inc); w(inc, count, 0, 1);
  p.chain(count, m(396, 536, "get $1 4"), lst);
  const unpack = o(510, 573, "unpack f f f f"); w(lst, unpack);
  const v = o(340, 647, "expr min(127 , max(1 , 76+($f1-76)*$f2))");
  w(unpack, v, 1);
  const d = o(711, 623, "expr (64+120*$f2+$f1*$f3)*$f4");
  w(unpack, d, 2); w(unpack, d, 3, 1);
  for (const [x, y, key, dst, inlet, value] of [[267, 703, "vel", v, 1, 1], [743, 561, "time", d, 2, 1], [887, 561, "tick", d, 3, 1.201923]]) {
    w(o(x, y, `r $0-${key}`), dst, 0, inlet);
    w(m(x + 5, y - 40, value), dst, 0, inlet);
    w(o(x + 1, y - 77, "loadbang"), p.boxes.length - 2);
  }
  const pipe = o(535, 691, "pipe f f 0"); w(unpack, pipe); w(v, pipe, 0, 1); w(d, pipe, 0, 2); w(o(398, 695, "r $0-clear"), pipe);
  const check = o(535, 730, "moses 0"); w(pipe, check);
  const make = o(604, 761, "makenote 80 48"); w(check, make, 1); w(pipe, make, 1, 1);
  const out = o(604, 797, "noteout 10"); w(make, out); w(make, out, 1, 1);
  t(20, 732, "0 timing removes offsets.");
  t(20, 758, "0 accents gives every hit velocity 76.");
  t(20, 783, "64 ticks of lead time allow early hits.");
  return p.write();
}
