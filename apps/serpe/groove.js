/**
 * A groove from the suite library in Serpe (docs/ECOSYSTEM.md, full beats).
 *
 * GloriArp keeps a groove (a `pattern` item of format `mtilt-groove`) when you keep beats it played:
 * a lane per kit piece, the pieces Serpe held marked as held. Serpe opens it as a poly pattern, one
 * labelled lane per piece, each lane's onsets written out a sixteenth a step over the whole groove
 * (`kick=1000100010001000 / snare=0000100000001000 / closed-hat=…`). Loudness and the drummers'
 * timing stay in the groove; Serpe plays the onsets.
 */

/** A lane label Serpe's poly notation reads: letters, digits, `-` and `_`, starting with a letter. */
export function laneLabel(name) {
  const s = String(name ?? '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return /^[a-z_]/.test(s) ? s : `lane-${s || 'x'}`;
}

/**
 * A groove item (or a bare groove) as Serpe's poly pattern: { upi, title, lanes: [{ label, gm, held }] },
 * or null when it isn't a groove with a lane that plays. Lanes in the kit's order, as the groove lists them.
 */
export function grooveToPolyUpi(x) {
  const isItem = x && x.envelope === 'enkerli-library-item';
  if (isItem && !(x.kind === 'pattern' && x.format === 'mtilt-groove')) return null;
  const g = isItem ? x.payload : x;
  if (!g || !Array.isArray(g.lanes) || !(g.stepsPerBar > 0) || !(g.bars > 0)) return null;
  const total = g.stepsPerBar * g.bars;
  const lanes = [];
  for (const l of g.lanes) {
    if (!l || !Array.isArray(l.hits)) continue;
    const on = new Set(l.hits.map((h) => h.step).filter((s) => Number.isInteger(s) && s >= 0 && s < total));
    if (!on.size) continue;
    const steps = Array.from({ length: total }, (_, i) => (on.has(i) ? '1' : '0')).join('');
    lanes.push({ label: laneLabel(l.name), gm: l.gm, held: !!l.held, steps });
  }
  if (!lanes.length) return null;
  return {
    upi: lanes.map((l) => `${l.label}=${l.steps}`).join(' / '),
    title: (isItem && typeof x.title === 'string' && x.title) || 'Groove',
    lanes: lanes.map(({ label, gm, held }) => ({ label, gm, held })),
  };
}
