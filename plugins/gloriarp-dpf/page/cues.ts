// SPDX-License-Identifier: CC0-1.0
/**
 * The chords GloriArp's take plays over, as the suite's messages sent with it (docs/SWOOP.md: Swoop, after
 * GloriArp, follows them with the next chord in hand). The core sends them in time with the loop
 * (consort-dpf/core/SuiteCues.hpp); this file makes them, once per take:
 *
 *   cues  at each chord change, a `chord` message naming the chord and the next one (packages/protocol's
 *         ChordBody.next); at each of the band's bars, its `bar-plan` too (docs/BAND.md), ahead of the chord
 *   once  the progression (a `progression` message), when playback starts or the take changes
 *
 * Each message is encoded as SysEx frames (F0 7D 'E' 'K' … F7). Chords come from the bar notation the take is
 * played over, a bar to four quarters (GloriArp's takes are 4/4), cycled over the take's length; the band's plans
 * give their own steps.
 */
import { encodeMessage, makeMessage, makeBarPlan, type BarPlanBody } from "@enkerli/protocol";
import { parseLeadsheet } from "@enkerli/theory";
import { bandChart, type BarPlan } from "@enkerli/learner";

export interface Cues {
  cues: Array<{ q: number; bytes: number[] }>;
  once: number[][];
}

const frames = (m: Parameters<typeof encodeMessage>[0]) => encodeMessage(m).map((f) => Array.from(f));

/** A bar plan as the protocol carries it: what the band agreed, without its own bookkeeping. */
function planBody(p: BarPlan): BarPlanBody {
  const { sources: _s, locked: _l, ...rest } = p;
  return { ...rest, accents: { ...p.accents } } as BarPlanBody;
}

/** The chord changes over a take of `lengthQ` quarters: [{ q, symbol }], a chord repeated across a bar line once. */
export function chordTimeline(text: string, lengthQ: number, plans: BarPlan[] = []): Array<{ q: number; symbol: string }> {
  const out: Array<{ q: number; symbol: string }> = [];
  const push = (q: number, symbol: string) => { if (q < lengthQ - 1e-9 && out.at(-1)?.symbol !== symbol) out.push({ q, symbol }); };
  if (plans.length) {
    for (const p of plans) for (const c of p.chords) push(p.bar * 4 + (c.step / p.steps) * 4, c.symbol);
  } else {
    const bars = bandChart(text);
    const count = Math.max(1, Math.round(lengthQ / 4));
    for (let b = 0; b < count; b++) {
      const row = bars[b % bars.length]!;
      row.forEach((symbol, i) => push(b * 4 + (i * 4) / row.length, symbol));
    }
  }
  if (out.length > 1 && out[0]!.symbol === out.at(-1)!.symbol) out.pop();   // the loop comes round on the same chord
  return out;
}

/** The take's cues: its chords (and the band's plans) as the suite's SysEx, and its progression once. null: none. */
export function takeCues(text: string, lengthQ: number, plans: BarPlan[] = []): Cues | null {
  if (!(lengthQ > 0) || (!text.trim() && !plans.length)) return null;
  let line: Array<{ q: number; symbol: string }>;
  try { line = chordTimeline(text, lengthQ, plans); } catch { return null; }
  if (!line.length) return null;
  const cues: Cues["cues"] = [];
  for (const p of plans) for (const bytes of frames(makeBarPlan("gloriarp", planBody(p)))) cues.push({ q: p.bar * 4, bytes });
  line.forEach((c, i) => {
    const next = line[(i + 1) % line.length]!.symbol;
    const body = line.length > 1 ? { symbol: c.symbol, next } : { symbol: c.symbol };
    for (const bytes of frames(makeMessage("gloriarp", "chord", body))) cues.push({ q: c.q, bytes });
  });
  let once: number[][] = [];
  try {
    const prog = parseLeadsheet(text.trim() || [...new Set(line.map((c) => c.symbol))].join(" | "));
    once = frames(makeMessage("gloriarp", "progression", { prog: prog as unknown as Record<string, unknown> }));
  } catch { once = []; }
  return { cues, once };
}
