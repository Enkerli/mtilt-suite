/**
 * Definitions for the lexicon's terms (docs/DEFINITIONS.md), gathered from
 * studies and from practitioners, each paraphrased in our own words and tagged
 * with its source. Alex, 2026-12-21: "Let's gather definitions for all of these
 * terms."
 *
 * For each term, `status` says how the definitions relate, because the variance
 * is part of what a term is:
 *
 *   agree   the sources found say much the same thing;
 *   differ  they say different things (another region, another cause, another sense);
 *   vague   loose by the sources' own account, or used for many things;
 *   single  one source defines it, so there is nothing to compare yet;
 *   tag     only seen as a label (a preset tag, a heading), never defined;
 *   ours    no source definition found yet: the lexicon's own gloss is all there is.
 *
 * Paraphrase only, never a source's wording: the concept is shared, the text is ours.
 * Reymore and colleagues' 20 scales group words on one scale: that grouping is
 * given as such, not as a definition. A term's measure, where the suite has one
 * (measures.ts), is another definition put to work.
 */
import { LEXICON } from "./lexicon.js";

export type DefStatus = "agree" | "differ" | "vague" | "single" | "tag" | "ours";

export interface Definition { source: string; where?: string; says: string }

export interface TermDefinitions { defs: Definition[]; status: DefStatus; note?: string }

const d = (source: string, says: string, where?: string): Definition => ({ source, says, ...(where ? { where } : {}) });
const r23 = (others: string) => d("reymore2023", `One of the 20 timbre scales, grouped with ${others}; ratings for the same word shift with instrument and register.`);
const r23alone = d("reymore2023", "One of the 20 timbre scales, on its own; ratings shift with instrument and register.");
const tag = (src: string, what = "a preset tag") => d(src, `Used as ${what}, without a definition.`);
const gems = (what: string) => d("gems", `One of the nine felt emotions of the Geneva scale: ${what}.`);
const T = (defs: Definition[], status: DefStatus, note?: string): TermDefinitions => ({ defs, status, ...(note ? { note } : {}) });

export const DEFINITIONS: Readonly<Record<string, TermDefinitions>> = {
  // ── Sound ──────────────────────────────────────────────────────────────
  bright: T([
    d("schubert2006", "Perceived brightness follows the absolute spectral centroid (where the energy sits), not the centroid relative to the note's pitch."),
    d("headphonesty", "Upper midrange and treble brought forward."),
    d("sonicbids2016", "Strong high-frequency content, as a high-shelf boost around 8 to 12 kHz gives."),
    r23("sparkling and brilliant"),
  ], "agree", "All put it in the high frequencies; they place it anywhere from the upper mids to 12 kHz, and listeners hear it differently across instruments and registers."),
  dark: T([d("headphonesty", "Heavier lows and softer highs, so details sound muted."), tag("arturia"), tag("splice")], "single"),
  brilliant: T([r23("bright and sparkling")], "single"),
  sparkling: T([r23("brilliant and bright"), d("headphonesty", "Sparkle: strong energy up high; the same page also uses it for a gritty top end.")], "differ", "Headphonesty uses sparkle both for clean high energy and for grit up top."),
  warm: T([
    d("headphonesty", "Fuller lows, a smooth sound and rolled-off highs, often credited to tube amps."),
    d("sonicbids2016", "The character of analog gear's limited range and distortion; in digital, a boost around 200 to 500 Hz and softer highs."),
    d("edmprod", "A loose word for an analog-like sound: more low mids, a little noise, softer highs."),
    d("wikipedia", "Tube warmth is often credited to even harmonics, but the cause isn't agreed: circuit design may matter more than tubes.", "Tube sound"),
  ], "differ", "Practitioners agree on more low middle and softer highs; they disagree on why (frequency balance, analog distortion, even harmonics), and the even-harmonic story is contested."),
  cold: T([], "ours", "None of the glossaries read defines it; it is mostly used as the other end of warm."),
  deep: T([r23("thick and heavy"), d("musicradar2018", "Used for low, dark hits under bright ones.")], "differ", "Headphonesty's 'depth' means front-to-back space, not low notes."),
  thick: T([
    r23("deep and heavy"),
    d("headphonesty", "Slow transients and unclear bass: a fault."),
    d("sonicbids2016", "More of the instrument heard, through doubled tracks, more strings, chorus or saturation: a goal."),
  ], "differ", "A fault in one glossary, a goal in another."),
  thin: T([d("headphonesty", "Missing low frequencies or the weight of the fundamental.")], "single"),
  fat: T([
    d("sonicbids2016", "Like thick: doubling, panning, compression and saturation make it bigger."),
    d("edmprod", "Fills the spectrum and the stereo field, or simply sounds good."),
    tag("splice"),
  ], "vague", "EDMProd admits it can just mean 'sounds good'."),
  heavy: T([r23("deep and thick")], "single"),
  light: T([], "ours"),
  smooth: T([r23("singing and sweet"), d("headphonesty", "An even response with no midrange peaks, not tiring."), tag("splice")], "agree", "Both mean nothing sticks out."),
  singing: T([r23("smooth and sweet")], "single"),
  rough: T([
    d("zacharakis2014", "The texture dimension of timbre, from rough and harsh to rounded and soft, found alike in Greek and English."),
    d("reymore2022", "With raspy and grainy: creaky, like vocal fry, sometimes heard as age or tiredness."),
  ], "agree"),
  raspy: T([r23("grainy and gravelly"), d("reymore2022", "Creaky, like vocal fry; listeners agreed closely on it.")], "agree"),
  grainy: T([r23("raspy and gravelly"), d("reymore2022", "Grouped with raspy and rough: creaky texture."), d("headphonesty", "Grain: a gritty texture in the mids and treble.")], "agree"),
  gravelly: T([r23("raspy and grainy")], "single"),
  muted: T([r23("veiled")], "single"),
  veiled: T([r23("muted"), d("headphonesty", "Detail lost, as if covered, often from rolled-off highs or distortion.")], "agree"),
  commanding: T([r23("projecting and powerful")], "single"),
  powerful: T([r23("projecting and commanding"), gems("strength, force, grandeur"), d("musicradar2018", "Used for big reversed effects.")], "differ", "A timbre that projects in one sense, a felt emotion in the other."),
  brassy: T([r23("metallic")], "single"),
  metallic: T([r23("brassy"), d("landr2019", "Ring modulation's sum and difference sidebands are heard as metallic or robotic."), d("musicradar2018", "Used for angrier, harder hits.")], "agree"),
  woody: T([r23alone], "single"),
  ringing: T([r23("long decay")], "single"),
  sustained: T([r23("even")], "single"),
  percussive: T([d("reymore2023", "One of the 20 timbre scales: a sharp beginning.")], "single"),
  nasal: T([r23("buzzy and pinched"), d("headphonesty", "A confined, pinched quality from a peak in the midrange, near 600 Hz.")], "agree"),
  buzzy: T([r23("nasal and pinched"), d("wikipedia", "A square wave's sound is described as hollow and buzzy.", "Chiptune")], "agree"),
  pinched: T([r23("nasal and buzzy"), d("headphonesty", "Part of how it describes nasal.")], "agree"),
  open: T([r23alone, d("headphonesty", "Smooth highs that add air and subtlety.")], "single"),
  shrill: T([r23("harsh and noisy"), d("reymore2022", "Dropped from the harsh category because it is tied to high pitch.")], "differ", "Grouped with harsh in 2023, set apart from it in 2022 for being about pitch."),
  harsh: T([
    r23("shrill and noisy"),
    d("reymore2022", "With noisy: heard as hostile or aggressive."),
    d("headphonesty", "Peaks in the upper mids, around 3 to 6 kHz, that grate."),
    d("sonicbids2016", "Too much top end, often around 2 kHz."),
  ], "differ", "Everyone agrees it grates; they place it at 2 kHz or at 3 to 6 kHz."),
  noisy: T([r23("shrill and harsh"), d("reymore2022", "With harsh: hostile, aggressive."), tag("arturia"), tag("splice")], "agree"),
  airy: T([
    r23("breathy"),
    d("reymore2022", "With breathy: like a breathy voice, heard as closeness or intimacy."),
    d("headphonesty", "Open and spacious, from the highest frequencies, above about 15 kHz."),
    tag("splice"),
  ], "differ", "Breath in the sound for the studies; the top octave of a mix for audio glossaries."),
  breathy: T([r23("airy"), d("reymore2022", "Like a breathy voice; flutes and recorders were rated most breathy, perhaps because listeners knew the instrument."), tag("uhe")], "agree"),
  focused: T([r23("compact")], "single"),
  compact: T([r23("focused")], "single"),
  resonant: T([r23("vibrant"), d("perfectcircuit", "Filter resonance: a boost around the cutoff, also called Q or emphasis.")], "differ", "A quality of an instrument's body in one sense, a filter setting in the other."),
  vibrant: T([r23("resonant")], "single"),
  watery: T([r23("fluid")], "single"),
  fluid: T([r23("watery")], "single"),
  pure: T([r23("clear and clean")], "single"),
  clear: T([r23("pure and clean")], "single"),
  clean: T([r23("pure and clear")], "single"),
  hollow: T([
    r23alone,
    d("headphonesty", "Thin, from a recessed midrange."),
    d("wikipedia", "A square wave, with only odd harmonics, is described as hollow.", "Chiptune"),
  ], "differ", "Missing middle frequencies in one sense, missing even harmonics in another."),
  sweet: T([r23("smooth and singing"), d("taste", "Matched with high, consonant, smooth, soft sounds in studies of sound and taste.")], "agree"),
  luminance: T([d("zacharakis2014", "The bright-to-dull dimension of timbre, found alike in Greek and English.")], "single"),
  "texture (timbre)": T([d("zacharakis2014", "The rough-to-soft dimension of timbre.")], "single"),
  mass: T([d("zacharakis2014", "The thick-to-light dimension of timbre.")], "single"),
  "odd harmonics": T([
    d("perfectcircuit", "A square wave has only odd harmonics; hard clipping adds them."),
    d("wikipedia", "Push-pull circuits leave mostly odd-order distortion; higher harmonics may be heard as more objectionable.", "Tube sound"),
  ], "differ", "The physics agrees; what they sound like (hollow, harsh) is argued."),
  "even harmonics": T([d("wikipedia", "Credited with tube warmth by some, but the claim is contested and circuit design may matter more.", "Tube sound")], "vague", "The only definition found is a disputed claim about how they sound."),
  inharmonic: T([], "ours"),
  // ── Practitioners' character tags ────────────────────────────────────────
  aggressive: T([tag("arturia"), d("headphonesty", "Too in-your-face, brightness tipping into unpleasant.")], "differ", "A neutral preset category at Arturia, a fault in an audio glossary."),
  soft: T([tag("arturia")], "tag"),
  hard: T([tag("arturia")], "tag"),
  quiet: T([tag("arturia")], "tag"),
  complex: T([tag("arturia")], "tag"),
  simple: T([tag("arturia")], "tag"),
  short: T([tag("arturia")], "tag"),
  long: T([tag("arturia")], "tag"),
  bizarre: T([tag("arturia")], "tag"),
  acid: T([tag("arturia")], "tag"),
  digital: T([tag("arturia"), d("perfectcircuit", "Sound made or processed by code on processors."), d("landr2019", "Synthesis done entirely in a digital processor, mostly FM and wavetable.")], "differ", "Agreed as a way of making sound; as a word for how something sounds, it is a feel, not a fact."),
  analog: T([tag("splice"), d("perfectcircuit", "Circuits that make or shape sound with continuously varying voltages."), d("landr2019", "Synthesis with no digital parts in the audio path.")], "differ", "Agreed as a way of making sound; as a word for how something sounds (warm, drifting), it is a feel."),
  "lo-fi": T([tag("uhe", "a character tag"), tag("splice"), d("wikipedia", "An aesthetic that keeps flaws like hiss and distortion, and a genre built on it; it meant poor quality in the 1950s, home-recorded indie rock in the 1980s and 1990s, and relaxing streamed beats in the 2010s.", "Lo-fi music")], "differ", "Its meaning has shifted three times."),
  "hi-fi": T([tag("uhe", "a character tag"), d("wikipedia", "The standard lo-fi was first named against.", "Lo-fi music")], "single"),
  dirty: T([tag("splice")], "tag"),
  distorted: T([tag("uhe", "a character tag"), d("perfectcircuit", "A nonlinear change to a signal's harmonics and level; saturation is the subtler kind analog gear gives at its limits.")], "single"),
  dry: T([tag("splice"), d("edmprod", "The unprocessed signal."), d("headphonesty", "Little reverb or harmonic content, sounding thin.")], "differ", "Unprocessed in production; lacking reverb or richness in listening."),
  wet: T([tag("splice"), d("edmprod", "The processed signal.")], "single"),
  evolving: T([tag("uhe", "a character tag"), d("perfectcircuit", "Part of how it describes a pad: slowly evolving.")], "single"),
  layered: T([tag("splice"), d("edmprod", "Layering: stacking two complementary or contrasting sounds into a bigger one.")], "single"),
  atonal: T([tag("uhe", "a pad category")], "differ", "u-he uses it for pads with no clear pitch; music theory uses it for music with no tonal centre."),
  tonal: T([tag("uhe", "a character tag")], "differ", "A clear pitch for u-he; a key with a home in music theory."),
  vintage: T([tag("splice", "a result tag")], "tag"),
  glitch: T([tag("splice", "a result tag"), d("wikipedia", "An experimental style from the 1990s that composes with malfunctions and digital errors.", "Glitch (music)")], "agree"),
  "8-bit": T([tag("splice", "a result tag"), d("wikipedia", "Chiptune: music made with the sound chips of old consoles and computers, from pulse, triangle, sawtooth and noise waves.", "Chiptune")], "agree"),
  punchy: T([d("musicradar2018", "Punch: used for hits that cut through."), d("headphonesty", "Punch: strong bass and dynamics, fast attack, short decay, kept under control.")], "agree"),
  fizzy: T([d("musicradar2018", "Used for hissing brightness, without a definition.")], "tag"),
  present: T([d("musicradar2018", "Used for distorted sounds brought forward."), d("headphonesty", "Presence: clarity and definition of voices and instruments, around 3 to 5 kHz.")], "agree"),
  huge: T([tag("musicradar2018", "a description of hit sounds")], "tag"),
  impactful: T([tag("musicradar2018", "a description of hits")], "tag"),
  moody: T([tag("musicradar2018", "a description of drones")], "tag"),
  widescreen: T([tag("musicradar2018", "a headline word")], "tag"),
  cinematic: T([
    tag("splice", "a genre tag"),
    d("musicradar2018", "Tied in practice to long, dense reverb tails, sub drops landing on the chord's root, and dark low hits layered under bright ones."),
    d("alex", "Recalled as Andy Farnell's favourite word; not confirmed in what could be read."),
  ], "vague", "A genre at Splice, a set of techniques at MusicRadar, a feel elsewhere."),
  soundtrack: T([tag("arturia")], "tag"),
  dramatic: T([tag("musicradar2018", "a description ('drama')")], "tag"),
  ambient: T([
    tag("arturia"), tag("splice", "a genre tag"),
    d("wikipedia", "Tone and atmosphere over structure, rhythm and melody; Eno meant it to calm and to reward any level of attention.", "Ambient music"),
    d("edmprod", "A stripped-back, loop-based genre of drones and pads, usually without drums."),
  ], "differ", "Eno's idea is about how it is listened to; EDMProd's is about what it is made of."),
  atmospheric: T([tag("splice", "a tag ('atmospheres')"), d("edmprod", "Atmosphere: a sense of space from reverb, long tails and quieter sounds, often in the background.")], "single"),
  funky: T([tag("arturia")], "tag"),
  ensemble: T([tag("arturia")], "tag"),
  PWM: T([
    tag("uhe", "a feature tag"),
    d("perfectcircuit", "Changing a pulse wave's width over time, which shifts the timbre much like filtering or detuned oscillators."),
    d("landr2019", "A pulse's duty cycle moved by an LFO or envelope, often heard as chorus-like movement."),
  ], "agree"),
  "cross-modulation": T([
    tag("uhe", "a feature tag"),
    d("perfectcircuit", "FM: one oscillator varies another's frequency at audio rate, changing its timbre."),
    d("landr2019", "FM: a modulator changes a carrier's frequency for complex timbres."),
  ], "agree"),
  "oscillator sync": T([
    tag("uhe", "a feature tag"),
    d("perfectcircuit", "One oscillator's cycle restarts each time a leading one does, for sharp, pitch-tracking timbres."),
    d("landr2019", "One oscillator resets another, so both share a pitch and harmonics are added."),
  ], "agree"),
  // ── What a sound does ─────────────────────────────────────────────────────
  bass: T([tag("uhe", "a category"), tag("splice"), d("perfectcircuit", "The low frequency range, roughly 28 to 400 Hz."), d("alex", "A role: any sound played there becomes bass (digital organology).")], "differ", "A frequency range in one glossary, a role in the music for Alex and the preset categories."),
  sub: T([tag("splice"), d("edmprod", "Sub bass: bass below about 70 Hz.")], "single"),
  lead: T([tag("uhe", "a category"), tag("splice"), d("perfectcircuit", "A monophonic sound suited to melodies and solos."), d("landr2019", "A patch for main melodies, usually monophonic and rich enough to stand out."), d("edmprod", "Carries the melody, prominent in the mix.")], "agree"),
  pad: T([tag("uhe", "a category"), tag("splice"), d("perfectcircuit", "A long, slowly evolving sound with a gentle attack, a harmonic backdrop."), d("edmprod", "Slow attack and release, often building a calm atmosphere.")], "agree"),
  pluck: T([tag("splice"), d("edmprod", "Fast attack and decay, like a plucked string.")], "single"),
  stab: T([tag("splice")], "tag"),
  "chords (part)": T([tag("splice")], "tag"),
  arp: T([tag("splice"), d("perfectcircuit", "An arpeggiator turns held notes into a repeating pattern of single notes."), d("landr2019", "Cycles through the notes held in a set pattern, in time with a clock."), d("edmprod", "A chord played as repeating steps.")], "agree"),
  "sequence (part)": T([tag("splice", "a tag ('seq')"), d("perfectcircuit", "A sequencer records and arranges events on timelines."), d("landr2019", "A sequencer stores note and parameter changes over time."), d("edmprod", "Clips, notes or sounds in a set order.")], "vague", "The device, the pattern it plays, and an arrangement of clips all share the word."),
  drone: T([tag("uhe", "a pad category"), d("wikipedia", "A steady pitch or chord sounding through nearly a whole piece.", "Drone (music)")], "agree"),
  soundscape: T([tag("uhe", "a pad category")], "tag"),
  riser: T([tag("splice")], "tag"),
  swell: T([tag("splice")], "tag"),
  keys: T([tag("uhe", "a category (to be renamed Poly)")], "tag"),
  bells: T([tag("uhe", "a subcategory")], "tag"),
  mallet: T([tag("uhe", "a subcategory")], "tag"),
  reese: T([tag("splice"), d("wikipedia", "Named after Kevin Saunderson's 1988 track released as Reese, played on a Casio CZ-1000 with phase distortion; later central to jungle and drum and bass.", "Reese bass")], "differ", "The lexicon's gloss (detuned saws beating) is how producers make it now; the original was phase distortion on a Casio."),
  wobble: T([tag("splice"), d("edmprod", "'Wob': the sound of a low-pass filter moving.")], "single"),
  "texture (part)": T([tag("splice", "a tag ('textures')")], "tag"),
  // ── Groove ────────────────────────────────────────────────────────────────
  groove: T([
    d("senn2016", "Felt as the urge to move, alongside enjoyment and irritation."),
    d("edmprod", "A slight offset from the grid that gives a human feel."),
    d("wikipedia", "Some dictionaries treat swing as a synonym of groove.", "Swing (jazz performance style)"),
  ], "differ", "A feeling in listeners for the study; a timing technique for producers."),
  fresh: T([d("senn2016", "One of the words listeners used for enjoying a groove.")], "single"),
  stale: T([], "ours"),
  stimulating: T([d("senn2016", "One of the words listeners used for enjoying a groove.")], "single"),
  irritating: T([d("senn2016", "What exaggerated timing did: halfway between quantised and as played grooved most, pushed further it irritated.")], "single"),
  "laid back": T([d("soundbrenner2026", "Notes land a little late against a steady pulse, without slowing the tempo.")], "single"),
  pushing: T([d("soundbrenner2026", "Notes played a little early, for urgency.")], "single"),
  driving: T([], "ours"),
  stiff: T([], "ours"),
  loose: T([], "ours"),
  tight: T([], "ours"),
  "in the pocket": T([d("soundbrenner2026", "Locked in and settled; it can be laid back, on the beat or pushed, depending on the style and the players.")], "vague", "By that definition, any timing can be in the pocket."),
  swung: T([d("wikipedia", "The first note of each division lengthened and the second shortened; about 2 to 1 is often cited, but jazz ranges from 1 to 1 up to 3 to 1, wider at slow tempos; some say it is a feel, not a ratio.", "Swing (jazz performance style)")], "differ", "A ratio for some, a feel that can't be measured for others."),
  straight: T([d("wikipedia", "Even divisions, the opposite of swung.", "Swing (jazz performance style)")], "single"),
  syncopated: T([d("wikipedia", "Emphasis moved off the strong beats: an accent on a weak beat, a rest on a strong one, or a note carried over the beat.", "Syncopation")], "differ", "Three kinds in one definition; the suite's measure for lines counts only notes carried over the beat."),
  busy: T([], "ours"),
  sparse: T([], "ours"),
  // ── Motion, line and harmony ──────────────────────────────────────────────
  "melodic gravity": T([d("hatten2012", "In Larson's model, unstable notes tend to come down to a stable platform below, stability set by the key.")], "single"),
  "melodic magnetism": T([d("hatten2012", "In Larson's model, an unstable note tends toward the nearest stable one, up or down; Hatten adds that the target's stability matters, not only its nearness.")], "single"),
  "musical inertia": T([d("hatten2012", "In Larson's model, a pattern tends to go on as it was; Hatten argues it needs an agent's energy to start, and adds friction and repulsion.")], "single"),
  resolved: T([], "ours"),
  unresolved: T([], "ours"),
  tense: T([gems("restlessness, unease")], "differ", "A felt emotion in GEMS; a pull toward release in music theory, as the lexicon's gloss has it."),
  settled: T([], "ours"),
  stepwise: T([d("wikipedia", "Moving between neighbouring scale degrees; in major scales and their modes, 1 or 2 semitones, though in other scales a 3-semitone step can count.", "Steps and skips")], "differ", "Defined by the scale, not by size; the suite's measure counts 1 or 2 semitones."),
  leapy: T([d("wikipedia", "Disjunct: skips (leaps) frequent; a skip is anything wider than a step, so 3 semitones or more in major scales.", "Steps and skips")], "single"),
  meandering: T([d("alex", "Leaving and not coming back.")], "single"),
  circling: T([], "ours"),
  soaring: T([], "ours"),
  floating: T([], "ours"),
  "modal interchange": T([
    d("omt", "Modal mixture: scale degrees and chords borrowed from the parallel mode."),
    d("wikipedia", "A borrowed chord taken from the parallel key or mode for colour, without leaving the tonic; mixture, interchange and borrowing are used as synonyms.", "Borrowed chord"),
  ], "agree"),
  Neapolitan: T([
    d("omt", "One of the chromatic predominant chords of common-practice music."),
    d("wikipedia", "A major chord on the lowered second degree, mostly in first inversion, leading to the dominant.", "Neapolitan chord"),
  ], "agree"),
  "augmented sixth": T([
    d("omt", "One of the chromatic predominant chords."),
    d("wikipedia", "A chord with an augmented sixth above its bass, in Italian, French and German types, usually opening out by half steps to the dominant.", "Augmented sixth chord"),
  ], "agree"),
  "common-tone chord": T([d("omt", "Named as a chapter, without a description in what was read.")], "tag"),
  "chromatic mediant": T([
    d("omt", "Mediants: chords whose roots are a third apart."),
    d("wikipedia", "Roots a third apart sharing one note, both major or both minor (Forte); Benward and Saker also count opposite qualities with no shared note.", "Chromatic mediant"),
  ], "differ", "Authors disagree on whether the qualities must match; the suite's measure takes any two triads a third apart sharing at most one note."),
  omnibus: T([d("omt", "A chromatic sequence pattern."), d("wikipedia", "Voices moving chromatically in contrary motion, also called a wedge.", "Omnibus progression")], "agree"),
  "neo-Riemannian": T([
    d("omt", "Tools for triadic progressions that don't follow function."),
    d("wikipedia", "Relates chords to each other rather than to a tonic, by P, L and R moves that each shift one note of a triad.", "Neo-Riemannian theory"),
  ], "agree"),
  chromatic: T([d("omt", "The subject of a whole part of the book: notes and chords from outside the key.")], "single"),
  diatonic: T([], "ours"),
  "equal division of the octave": T([d("omt", "Named as a chapter that places chromatic progressions in context, without more in what was read.")], "tag"),
  "chromatic sequence": T([d("omt", "Repeating harmonic patterns in chromatic music, after diatonic sequences.")], "single"),
  "altered dominant": T([d("omt", "Dominants with more than four notes, or with altered members such as a lowered or raised fifth.")], "single"),
  // ── Felt emotions ──────────────────────────────────────────────────────────
  wondrous: T([gems("wonder, a sense of awe")], "single"),
  transcendent: T([gems("transcendence, being lifted beyond the everyday")], "single"),
  nostalgic: T([gems("nostalgia, a wistful longing for the past")], "single"),
  tender: T([gems("tenderness, warm and gentle affection")], "single"),
  peaceful: T([gems("peacefulness, calm")], "single"),
  joyful: T([gems("joyful activation, energized happiness")], "single"),
  sad: T([gems("sadness, sorrow")], "single"),
};

/** A term's definitions; `ours` with none for a term not covered (a word the musicker brought). */
export function definitionsOf(id: string): TermDefinitions {
  return DEFINITIONS[id] ?? { defs: [], status: "ours" };
}

/** How many terms have each status. */
export function definitionCoverage(): Record<DefStatus, number> {
  const out: Record<DefStatus, number> = { agree: 0, differ: 0, vague: 0, single: 0, tag: 0, ours: 0 };
  for (const t of LEXICON) out[definitionsOf(t.id).status]++;
  return out;
}

export const DEF_STATUS_WORDS: Readonly<Record<DefStatus, string>> = {
  agree: "Sources agree",
  differ: "Sources differ",
  vague: "Vague by the sources' own account",
  single: "One source so far",
  tag: "Only seen as a label",
  ours: "No source definition found yet",
};
