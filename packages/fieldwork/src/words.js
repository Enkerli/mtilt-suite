// SPDX-License-Identifier: CC0-1.0
/**
 * What a study means, in words a musicker can learn sound design from.
 *
 * Each line pairs what was heard with what it teaches, and where it can be
 * tried on any synth: a filter, an envelope, a noise source, a mod wheel. The
 * aim is the one MTILTprep sets: experience first (play the study), the
 * explanation on request, nothing graded.
 *
 * toClair folds a study into a Clair patch, coarsely, so what Fieldwork
 * learned plays in every piece that already speaks Clair (Take Player,
 * Consort, MIDIcurator, GloriArp, Twirl).
 */
import { tiltOf, representativeZone } from "./study.js";

const r1 = (x) => Math.round(x * 10) / 10;
const ms = (s) => (s < 1 ? `${Math.round(s * 1000)} ms` : `${r1(s)} s`);
const noteName = (n) => ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"][((Math.round(n) % 12) + 12) % 12] + (Math.floor(Math.round(n) / 12) - 1);

const middle = representativeZone;

/** A sentence per thing learned: { about, heard, lesson, tryIt }. */
export function explainStudy(study) {
  const z = middle(study), out = [];
  const h = z.harm;
  const odd = h.slice(0, 10).filter((_, i) => i % 2 === 0 && i > 0), even = h.slice(0, 10).filter((_, i) => i % 2 === 1);
  const oddMinusEven = avg(odd) - avg(even);
  const tilt = tiltOf(h);
  const above = h.findIndex((v, i) => i > 0 && v < h[0] - 40);
  out.push({
    about: "harmonics",
    heard: `Around ${noteName(z.note)}, the harmonics fall by about ${r1(-tilt)} dB per octave${above > 0 ? `, and by the ${above + 1}th they are 40 dB under the fundamental` : ""}${Math.abs(oddMinusEven) > 4 ? `; the ${oddMinusEven > 0 ? "odd" : "even"} harmonics are ${r1(Math.abs(oddMinusEven))} dB stronger than the ${oddMinusEven > 0 ? "even" : "odd"} ones` : ""}.`,
    lesson: Math.abs(oddMinusEven) > 4 && oddMinusEven > 0
      ? "Strong odd harmonics sound hollow, as a clarinet's low register or a square wave does. Weak even ones are what gives it that colour."
      : tilt > -6 ? "A gentle fall means a bright, buzzy sound, near a sawtooth (−6 dB per octave)." : tilt < -12 ? "A steep fall means a dark, round sound, nearer a sine than a sawtooth." : "A fall between a sawtooth's and a triangle's: present but not harsh.",
    tryIt: Math.abs(oddMinusEven) > 4 && oddMinusEven > 0 ? "On a subtractive synth: start from a square or pulse wave, then a low-pass filter to set how fast the harmonics fall." : "On a subtractive synth: a sawtooth into a low-pass filter; lower the cutoff until the fall matches.",
  });
  const b = study.brightness?.perDb ?? 0;
  if (Math.abs(b) > 0.01) out.push({
    about: "brightness and loudness",
    heard: `For every 10 dB louder, the harmonics fall ${r1(Math.abs(b) * 10)} dB per octave ${b > 0 ? "less" : "more"} steeply: the sound gets ${b > 0 ? "brighter" : "darker"} as it gets louder.`,
    lesson: b > 0 ? "Acoustic instruments nearly all do this, which is why a loud note isn't just a quiet one turned up. Jean-Claude Risset found it was the key to a convincing trumpet (1960s)." : "Darker when louder is unusual; it can come from a filter or a mute, or from the recording.",
    tryIt: "Send velocity, and breath or expression, to the filter cutoff as well as to the level.",
  });
  const e = z.envelope;
  out.push({
    about: "envelope",
    heard: z.kind === "struck"
      ? `Each note starts in ${ms(e.attack)} and then fades, falling to about a third every ${ms(e.decay)}; it doesn't hold a level.`
      : `Each note starts in ${ms(e.attack)}, settles to ${Math.round(e.sustain * 100)}% of its peak in ${ms(e.decay)}, holds, and fades in ${ms(e.release * 2.3)} once released.`,
    lesson: z.kind === "struck" ? "A struck or plucked sound has its energy given once, at the start; nothing feeds it after." : "A blown or bowed sound is fed all the time it plays, so it can hold and swell.",
    tryIt: z.kind === "struck" ? "Sustain at zero, decay long, release a little shorter than the decay." : `Attack ${ms(e.attack)}, decay ${ms(e.decay)}, sustain ${Math.round(e.sustain * 100)}%, release ${ms(e.release * 2.3)}.`,
  });
  if (z.harmDecay) {
    const d1 = z.harmDecay[0];
    let hk = 0; for (let k = 9; k >= 3; k--) if (z.harmDecay[k] < 0 && z.harm[k] > -100) { hk = k; break; }
    const d8 = hk ? z.harmDecay[hk] : d1;
    if (hk) out.push({
      about: "how the colour fades",
      heard: `The fundamental fades at ${r1(-d1)} dB a second, the ${hk + 1}th harmonic at ${r1(-d8)} dB a second.`,
      lesson: d8 < d1 ? "High harmonics dying first is why a struck note gets rounder as it rings." : "Here the high harmonics last as long as the low ones, a glassy, bell-like trait.",
      tryIt: "An envelope on the filter cutoff that closes over the note's length.",
    });
  }
  const atk = avg(z.attackDelta.slice(4, 16));
  if (Math.abs(atk) > 3) out.push({
    about: "attack colour",
    heard: `During the attack, the upper harmonics are ${r1(Math.abs(atk))} dB ${atk > 0 ? "stronger" : "weaker"} than in the body of the note.`,
    lesson: atk > 0 ? "A bright attack that settles reads as a hit or a pluck: the ear finds the start by its brightness." : "Upper harmonics arriving late is how brass and bowed strings speak: the sound blooms.",
    tryIt: atk > 0 ? "A short, fast filter envelope on top of the amplitude envelope." : "A filter envelope with a slower attack than the amplitude's.",
  });
  const nz = Math.max(...z.noise), na = Math.max(...z.noiseAttack);
  out.push({
    about: "noise",
    heard: `The noise between the harmonics sits ${r1(-nz)} dB under them in the body${na > nz + 3 ? `, and rises to ${r1(-na)} dB under them at the attack` : ""}.`,
    lesson: nz > -25 ? "That much noise is breath or bow: part of the sound, not a flaw." : na > nz + 3 ? "Noise mostly at the start is the hammer, the pick or the tongue: a short chiff that the ear uses to hear the attack." : "Very little noise: a clean, synthetic or close-miked sound.",
    tryIt: "Mix in filtered noise; for a chiff, give the noise its own short envelope.",
  });
  if (study.vibrato?.rate > 0) out.push({
    about: "vibrato",
    heard: `Vibrato at ${r1(study.vibrato.rate)} Hz, ${Math.round(study.vibrato.depth)} cents deep${study.vibrato.delay > 0.05 ? `, setting in after ${ms(study.vibrato.delay)}` : ""}.`,
    lesson: "Players usually let vibrato in after the note is established; a delayed, slightly irregular vibrato sounds played rather than applied.",
    tryIt: "An LFO on pitch at that rate, with a delay or a fade-in, on the mod wheel.",
  });
  if (Math.abs(study.scoop?.cents ?? 0) > 8) out.push({
    about: "how notes start in pitch",
    heard: `Notes begin ${Math.round(Math.abs(study.scoop.cents))} cents ${study.scoop.cents < 0 ? "flat" : "sharp"} and settle in ${ms(study.scoop.seconds)}.`,
    lesson: "A small scoop at the start is part of a wind or voice attack; without it a sampled note can sound stiff.",
    tryIt: "A short pitch envelope at the start of each note.",
  });
  if (study.inharmonicity > 1e-4) out.push({
    about: "stretched harmonics",
    heard: `The harmonics are stretched apart (B = ${study.inharmonicity.toExponential(1)}): the 10th sits ${r1(1200 * Math.log2(Math.sqrt(1 + study.inharmonicity * 100)))} cents above 10 times the fundamental.`,
    lesson: "A stiff string's harmonics run sharp; it is why pianos are tuned with stretched octaves, and part of what sounds like a piano.",
    tryIt: "FM with a ratio slightly off a whole number, or an additive synth's stretch control.",
  });
  return out;
}

const avg = (xs) => { const v = xs.filter((x) => Number.isFinite(x) && x > -110); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };

/** A study as plain text: one paragraph per line of explainStudy. */
export function studyText(study) {
  const lines = [`${study.name}: learned from ${study.heard.notes} notes in ${study.heard.sources} recording${study.heard.sources === 1 ? "" : "s"} (${noteName(study.range.low)} to ${noteName(study.range.high)}), a ${study.kind} sound.`, ""];
  for (const x of explainStudy(study)) lines.push(`${x.about[0].toUpperCase()}${x.about.slice(1)}: ${x.heard} ${x.lesson} Try: ${x.tryIt}`, "");
  return lines.join("\n");
}

/**
 * A coarse Clair patch from a study: which harmonic the bright partial sits on becomes the tine
 * ratio, the share of energy above the 4th harmonic becomes bell against body, the fade becomes
 * decay and ring. A sketch of the sound in another voice, not a copy.
 */
export function toClair(study) {
  const z = middle(study), h = z.harm;
  let ratio = 3, best = -1e9;
  for (let k = 3; k <= 18; k++) if ((h[k - 1] ?? -120) > best) { best = h[k - 1]; ratio = k; }
  const lin = h.map((v) => (v > -110 ? 10 ** (v / 10) : 0));
  const total = lin.reduce((a, b) => a + b, 0) || 1, high = lin.slice(4).reduce((a, b) => a + b, 0);
  const share = high / total;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const t60 = z.kind === "struck" ? z.envelope.decay * 6.9 : 6;
  const hd = z.harmDecay;
  const ringT60 = hd && hd[ratio - 1] < 0 ? 60 / -hd[ratio - 1] : t60 / 2;
  const atk = avg(z.attackDelta.slice(4, 16));
  return {
    body: r2(clamp(1 - share * 1.4, 0.05, 1)),
    bell: r2(clamp(share * 2, 0, 1)),
    ratio,
    stretch: r2(clamp(study.inharmonicity / 0.002, 0, 1)),
    strike: r2(clamp(0.3 + atk / 20 + (Math.max(...z.noiseAttack) + 40) / 80, 0, 1)),
    decay: r2(clamp(t60 * 0.43, 0.25, 9)),
    ring: r2(clamp(ringT60 * 0.43, 0.06, 3)),
    release: r2(clamp(z.envelope.release * 3.4, 0.04, 2)),
    shimmer: 0.2, space: 0.15,
    tremolo: r2(clamp(study.vibrato?.depth ? study.vibrato.depth / 60 : 0.05, 0, 1)),
    sustain: r2(z.kind === "struck" ? 0.02 : clamp(z.envelope.sustain, 0, 1)),
    slide: 0.8, press: 0.7, breath: r2(clamp(0.4 + (Math.max(...z.noise) + 40) / 60, 0, 1)), velocity: 0.75, trim: 1,
  };
}
const r2 = (x) => Math.round(x * 100) / 100;
