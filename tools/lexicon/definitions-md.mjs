// Writes docs/DEFINITIONS.md from the learner's lexicon and definitions (packages/learner/src/lexicon.ts,
// definitions.ts, measures.ts), so the page and the data never part ways.
// Run after building the learner:  node tools/lexicon/definitions-md.mjs
import { writeFileSync } from "node:fs";
const L = await import(new URL("../../packages/learner/dist/index.js", import.meta.url));
const { LEXICON, LEX_SOURCES, TERM_KINDS, definitionsOf, definitionCoverage, DEF_STATUS_WORDS, MEASURED_TERMS } = L;
const src = new Map(LEX_SOURCES.map((s) => [s.id, s]));
const short = (id, where) => id === "wikipedia" ? `Wikipedia, ${where ?? ""}` : (src.get(id)?.short ?? id);
const measured = new Map();
for (const [of, ids] of Object.entries(MEASURED_TERMS)) for (const id of ids) measured.set(id, [...(measured.get(id) ?? []), of === "chords" ? "progressions" : `${of}s`]);
const cov = definitionCoverage();
const out = [];
out.push("# Definitions for the musicking lexicon", "");
out.push("*Generated from `packages/learner/src/definitions.ts` by `tools/lexicon/definitions-md.mjs`; edit the data, not this page.*", "");
out.push(`Every definition is paraphrased in our own words and names its source. ${LEXICON.length} terms:`, "");
for (const [k, n] of Object.entries(cov)) out.push(`- **${DEF_STATUS_WORDS[k]}:** ${n}`);
out.push("", "Reymore and colleagues' 20 timbre scales group words on one scale: that grouping is given as such, not as a definition. Where the suite measures a term (measures.ts), the measure is one more definition, put to work.", "");
for (const k of TERM_KINDS) {
  out.push(`## ${k.label}`, "", `*${k.about}*`, "");
  for (const t of LEXICON.filter((x) => x.kind === k.id)) {
    const d = definitionsOf(t.id);
    out.push(`### ${t.en}${t.fr && t.fr !== t.en ? ` (${t.fr})` : ""}`, "");
    out.push(`- **Lexicon:** ${t.gloss}`);
    for (const x of d.defs) out.push(`- **${short(x.source, x.where)}:** ${x.says}`);
    if (measured.has(t.id)) out.push(`- **Measured in the suite:** for ${measured.get(t.id).join(" and ")}`);
    out.push(`- *${DEF_STATUS_WORDS[d.status]}.${d.note ? ` ${d.note}` : ""}*`, "");
  }
}
out.push("## Sources", "");
for (const s of LEX_SOURCES) out.push(`- ${s.url ? `[${s.cite}](${s.url})` : s.cite}${s.read === "recalled" ? " (recalled, not reopened)" : ""}`);
writeFileSync(new URL("../../docs/DEFINITIONS.md", import.meta.url), out.join("\n") + "\n");
console.log(`wrote docs/DEFINITIONS.md: ${LEXICON.length} terms`);
