/**
 * A lexicon of musicking terms (docs/LEXICON.md): words from studies and from
 * practitioners, each tagged with where it was found, sorted by the kind of word
 * it is, and linked to its opposites and near-synonyms. Alex, 2026-12-21: "Even
 * if we don't use them, some of the terms can help us build a deeper
 * understanding of musicking phenomena."
 *
 * Five kinds of term, after Alex's own sorting:
 *
 *   scalar     easy to put on a scale, though what moves along it is hard to say (cold to warm);
 *   variable   has a common definition, and people still hear it differently (brightness);
 *   technical  needs technical or theoretical knowledge (modal interchange, odd harmonics);
 *   fluid      widely used and useful, also vague and possibly misleading (cinematic);
 *   functional what a sound does in the music, whatever it sounds like: bass, lead, pad
 *              (Alex's "digital organology": the same sound can be bass, lead or pad
 *              depending on how it is played).
 *
 * What is kept is the concept: each gloss is written here, in our words, and only
 * the term and where it was found come from a source, so the lexicon can be shared
 * openly. The French labels are first guesses in Québec usage, to be checked.
 *
 * How the word model learns from it (wordmodel.ts, axes.ts): no term starts empty.
 * A term with answers is learned from them; one without starts from its relatives
 * (a near-synonym's place on the shared axes, an opposite's turned around), else
 * from the place the lexicon gives it, and the musicker's answers take over.
 */
import type { Axes } from "./axes.js";
import type { Material } from "./words.js";
import { findWord, wordId } from "./words.js";

export type TermKind = "scalar" | "variable" | "technical" | "fluid" | "functional";

export const TERM_KINDS: ReadonlyArray<{ id: TermKind; label: string; about: string }> = [
  { id: "scalar", label: "On a scale", about: "easy to place on a scale, hard to say what moves along it" },
  { id: "variable", label: "Defined, heard differently", about: "a common definition, and people still hear it differently" },
  { id: "technical", label: "Technical", about: "needs technical or theoretical knowledge" },
  { id: "fluid", label: "Fluid", about: "widely used and useful, vague and possibly misleading" },
  { id: "functional", label: "What a sound does", about: "a role in the music, whatever the sound: the same sound can be bass, lead or pad" },
];

/** Where terms were found. `read` is the day the source was opened for the lexicon; "recalled" marks a source named from memory, not reopened. */
export interface LexSource { id: string; short: string; cite: string; url?: string; from: "study" | "practice" | "musicker"; read: string }

export const LEX_SOURCES: readonly LexSource[] = [
  { id: "reymore2023", short: "Reymore and colleagues (2023)", from: "study", read: "2026-12-21", url: "https://doi.org/10.1525/MP.2023.40.3.253",
    cite: "Reymore, Noble, Saitis, Traube and Wallmark (2023), Timbre semantic associations vary both between and within instruments, Music Perception 40(3): the 20 timbre scales after Reymore and Huron (2020)" },
  { id: "zacharakis2014", short: "Zacharakis and colleagues (2014)", from: "study", read: "2026-12-21", url: "https://joshreiss.github.io/documents/2014/Zacharakis%20Pastiadis%20Reiss%20-%20Music%20Perception.pdf",
    cite: "Zacharakis, Pastiadis and Reiss (2014), Music Perception: luminance, texture and mass, alike in Greek and English" },
  { id: "senn2016", short: "Senn and colleagues (2016)", from: "study", read: "2026-12-21", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5050221",
    cite: "Senn and colleagues (2016): groove as the urge to move, enjoyment and irritation" },
  { id: "gems", short: "GEMS (Zentner and colleagues, 2008)", from: "study", read: "2026-12-21", url: "https://en.wikipedia.org/wiki/Geneva_Emotional_Music_Scale",
    cite: "Zentner, Grandjean and Scherer (2008): the nine felt emotions of the Geneva Emotional Music Scale" },
  { id: "larson2012", short: "Larson (2012)", from: "study", read: "recalled", url: "https://muse.jhu.edu/book/13634",
    cite: "Larson (2012), Musical Forces: melodic gravity, magnetism and inertia" },
  { id: "omt", short: "Open Music Theory", from: "study", read: "2026-12-21", url: "https://viva.pressbooks.pub/openmusictheory/part/chromaticism/",
    cite: "Gotham and colleagues (2023), Open Music Theory, part V, Chromaticism (CC BY-SA 4.0)" },
  { id: "taste", short: "Studies of sound and taste", from: "study", read: "2026-12-21", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4840871",
    cite: "Studies of sound and taste (Wang, Wang and Spence, 2016, and those in taste.ts)" },
  { id: "arturia", short: "Arturia", from: "practice", read: "2026-12-21", url: "https://www.manualsdir.com/manuals/35446/arturia-25.html?page=27",
    cite: "Arturia's preset browser: its Characteristics tags" },
  { id: "uhe", short: "u-he", from: "practice", read: "2026-12-21", url: "https://www.kvraudio.com/forum/viewtopic.php?p=6929319",
    cite: "u-he's preset browser, as discussed on KVR: top categories by what a sound does, and character tags" },
  { id: "splice", short: "Splice", from: "practice", read: "2026-12-21", url: "https://splice.com/sounds/search/presets",
    cite: "Splice's preset search: its instrument, genre and descriptive tags" },
  { id: "musicradar2018", short: "MusicRadar (2018)", from: "practice", read: "2026-12-21", url: "https://www.musicradar.com/how-to/8-widescreen-cinematic-sound-design-tips",
    cite: "Future Music on MusicRadar (2018), 8 widescreen cinematic sound design tips" },
  { id: "reymore2022", short: "Reymore and colleagues (2022)", from: "study", read: "2026-12-21", url: "https://doi.org/10.3389/fpsyg.2022.796422",
    cite: "Reymore, Beauvais-Lacasse, Smith and McAdams (2022), Frontiers in Psychology 13: noise-related timbre categories (raspy, harsh, airy)" },
  { id: "schubert2006", short: "Schubert and Wolfe (2006)", from: "study", read: "2026-12-21", url: "https://www.phys.unsw.edu.au/jw/reprints/SchubertWolfe06.pdf",
    cite: "Schubert and Wolfe (2006), Acta Acustica united with Acustica 92: does timbral brightness scale with spectral centroid?" },
  { id: "hatten2012", short: "Hatten (2012)", from: "study", read: "2026-12-21", url: "https://mtosmt.org/issues/mto.12.18.3/mto.12.18.3.hatten.php",
    cite: "Hatten (2012), Music Theory Online 18(3): Larson's musical forces summarized and expanded" },
  { id: "headphonesty", short: "Headphonesty", from: "practice", read: "2026-12-21", url: "https://www.headphonesty.com/sound-description-glossary",
    cite: "Headphonesty, sound description glossary (last changed 2022)" },
  { id: "sonicbids2016", short: "Sonicbids (2016)", from: "practice", read: "2026-12-21", url: "https://blog.sonicbids.com/how-to-make-a-track-sound-warm-and-5-other-confusing-audio-terms",
    cite: "van Wensem (2016), Sonicbids blog: warm and five other confusing audio terms" },
  { id: "perfectcircuit", short: "Perfect Circuit", from: "practice", read: "2026-12-21", url: "https://www.perfectcircuit.com/signal/synth-glossary",
    cite: "Perfect Circuit, synth glossary" },
  { id: "landr2019", short: "LANDR (2019)", from: "practice", read: "2026-12-21", url: "https://blog.landr.com/synth-terms/",
    cite: "Hahn (2019, updated 2022), LANDR blog: 60 synth terms" },
  { id: "edmprod", short: "EDMProd", from: "practice", read: "2026-12-21", url: "https://www.edmprod.com/electronic-music-production-glossary/",
    cite: "Russell, EDMProd: electronic music production glossary" },
  { id: "soundbrenner2026", short: "Soundbrenner (2026)", from: "practice", read: "2026-12-21", url: "https://www.soundbrenner.com/blogs/articles/laid-back-feel",
    cite: "Soundbrenner blog (2026): laid-back feel" },
  { id: "wikipedia", short: "Wikipedia", from: "practice", read: "2026-12-21", url: "https://en.wikipedia.org/",
    cite: "Wikipedia articles (each named with its definition): swing, syncopation, lo-fi, ambient, borrowed chord, Neapolitan, augmented sixth, chromatic mediant, omnibus, neo-Riemannian, glitch, chiptune, drone, steps and skips, tube sound, Reese bass" },
  { id: "alex", short: "Alex", from: "musicker", read: "2026-12-21", cite: "Alex, in this project (cold to warm, brightness, modal interchange, odd harmonics, cinematic, digital organology, and the words he gave before)" },
];

export interface Term {
  id: string;
  en: string;
  fr?: string;
  kind: TermKind;
  /** What it is said of. */
  of: Material[];
  /** Our own few words of what it tends to name. */
  gloss: string;
  /** Source ids. */
  sources: string[];
  opposite?: string;
  near?: string[];
  /** A starting place on the shared axes, for lines and grooves; a guess the answers replace. */
  axes?: Partial<Axes>;
}

const S: Material[] = ["sound"], SL: Material[] = ["sound", "line"], SG: Material[] = ["sound", "groove"], SLG: Material[] = ["sound", "line", "groove"];
const G: Material[] = ["groove", "rhythm"], L: Material[] = ["line"], C: Material[] = ["chords"], LC: Material[] = ["line", "chords"];
const A: Material[] = ["arrangement", "sound", "chords"], ALL: Material[] = ["line", "chords", "groove", "sound", "arrangement"];

const t = (id: string, fr: string, kind: TermKind, of: Material[], sources: string[], gloss: string, extra: Partial<Term> = {}): Term =>
  ({ id, en: id, fr, kind, of, sources, gloss, ...extra });

export const LEXICON: readonly Term[] = [
  // ── Sound: the 20 timbre scales and the three dimensions ────────────────
  t("bright", "brillant", "variable", SLG, ["zacharakis2014", "reymore2023", "arturia", "splice", "musicradar2018", "alex"], "Energy up high; heard differently with instrument and register.", { opposite: "dark", near: ["brilliant", "sparkling"], axes: { bright: 0.8 } }),
  t("dark", "obscur", "variable", SLG, ["arturia", "splice", "musicradar2018"], "Energy down low, little up top.", { opposite: "bright", near: ["deep", "muted"], axes: { bright: -0.8 } }),
  t("brilliant", "éclatant", "variable", S, ["reymore2023"], "Bright and strong at once.", { near: ["bright", "sparkling"], axes: { bright: 0.7, heavy: -0.2 } }),
  t("sparkling", "scintillant", "variable", SL, ["reymore2023"], "Many small bright points.", { near: ["bright", "brilliant"], axes: { bright: 0.7, heavy: -0.4 } }),
  t("warm", "chaud", "scalar", SG, ["alex"], "Full in the low middle, soft on top; easy to scale, hard to define.", { opposite: "cold", near: ["round", "smooth"], axes: { bright: -0.3, rough: -0.4, heavy: 0.3 } }),
  t("cold", "froid", "scalar", SG, ["alex"], "Thin and hard-edged, little body; the other end of warm.", { opposite: "warm", near: ["thin", "pure"], axes: { bright: 0.3, rough: 0.2, heavy: -0.4 } }),
  t("deep", "profond", "variable", SL, ["reymore2023", "musicradar2018"], "Low and full.", { opposite: "thin", near: ["thick", "heavy", "dark"], axes: { heavy: 0.7, bright: -0.4 } }),
  t("thick", "épais", "variable", S, ["reymore2023"], "Dense and full.", { opposite: "thin", near: ["deep", "fat"], axes: { heavy: 0.6 } }),
  t("thin", "mince", "variable", S, ["alex"], "Little body.", { opposite: "thick", axes: { heavy: -0.6 } }),
  t("fat", "gras", "fluid", SL, ["splice"], "Big and full, often detuned or layered; a practitioner's word.", { near: ["thick", "huge"], axes: { heavy: 0.6, rough: 0.2 } }),
  t("heavy", "lourd", "variable", SG, ["reymore2023"], "Weight; it lands.", { opposite: "light", near: ["deep"], axes: { heavy: 0.8 } }),
  t("light", "léger", "variable", SG, ["alex"], "Little weight; it floats.", { opposite: "heavy", axes: { heavy: -0.8 } }),
  t("smooth", "fluide", "variable", SL, ["reymore2023", "splice"], "No edges, nothing jars.", { opposite: "rough", near: ["singing", "sweet"], axes: { rough: -0.8 } }),
  t("singing", "chantant", "variable", SL, ["reymore2023"], "Smooth and sustained, like a voice carrying a line.", { near: ["smooth"], axes: { rough: -0.5, onward: 0.2 } }),
  t("rough", "rugueux", "variable", SLG, ["zacharakis2014", "alex"], "Uneven grain.", { opposite: "smooth", near: ["raspy", "grainy"], axes: { rough: 0.8 } }),
  t("raspy", "éraillé", "variable", S, ["reymore2023"], "Rough and breathy, like a strained voice.", { near: ["grainy", "gravelly", "rough"], axes: { rough: 0.7 } }),
  t("grainy", "granuleux", "variable", S, ["reymore2023"], "Made of small rough bits.", { near: ["raspy", "gravelly"], axes: { rough: 0.6 } }),
  t("gravelly", "graveleux", "variable", S, ["reymore2023"], "Low and rough, like gravel.", { near: ["raspy", "grainy"], axes: { rough: 0.7, heavy: 0.3 } }),
  t("muted", "étouffé", "variable", S, ["reymore2023"], "Covered, its top taken off.", { opposite: "open", near: ["veiled", "dark"], axes: { bright: -0.6 } }),
  t("veiled", "voilé", "variable", S, ["reymore2023"], "As if heard through cloth.", { near: ["muted"], axes: { bright: -0.5 } }),
  t("commanding", "imposant", "variable", S, ["reymore2023"], "Projects and takes the room.", { near: ["powerful"], axes: { heavy: 0.5, bright: 0.3 } }),
  t("powerful", "puissant", "variable", ALL, ["reymore2023", "gems", "musicradar2018"], "Strong and full; also one of the felt emotions.", { near: ["commanding", "huge"], axes: { heavy: 0.6 } }),
  t("brassy", "cuivré", "variable", S, ["reymore2023"], "Like brass: bright and buzzing as it gets louder.", { near: ["metallic"], axes: { bright: 0.5, rough: 0.4 } }),
  t("metallic", "métallique", "variable", S, ["reymore2023", "musicradar2018"], "Hard and ringing, like struck metal.", { near: ["brassy", "ringing"], axes: { bright: 0.5, rough: 0.3 } }),
  t("woody", "boisé", "variable", S, ["reymore2023"], "Warm and hollow, like a wooden body.", { near: ["hollow", "warm"], axes: { bright: -0.2, rough: -0.2 } }),
  t("ringing", "résonnant", "variable", S, ["reymore2023"], "Keeps sounding after it is struck.", { near: ["resonant"], axes: { onward: 0.2 } }),
  t("sustained", "soutenu", "variable", S, ["reymore2023"], "Even and held.", { opposite: "percussive", axes: { rough: -0.3 } }),
  t("percussive", "percussif", "variable", SG, ["reymore2023"], "A sharp beginning.", { opposite: "sustained", near: ["punchy"], axes: { rough: 0.4 } }),
  t("nasal", "nasillard", "variable", S, ["reymore2023"], "Through the nose: a pinched middle.", { near: ["buzzy", "pinched"], axes: { rough: 0.3 } }),
  t("buzzy", "bourdonnant", "variable", S, ["reymore2023"], "A buzz in the sound, like a reed or a kazoo.", { near: ["nasal"], axes: { rough: 0.5 } }),
  t("pinched", "pincé", "variable", S, ["reymore2023"], "Narrow and squeezed.", { near: ["nasal"], axes: { rough: 0.3, bright: 0.2 } }),
  t("open", "ouvert", "variable", S, ["reymore2023"], "Nothing in the way of the sound.", { opposite: "muted", axes: { bright: 0.4 } }),
  t("shrill", "strident", "variable", S, ["reymore2023"], "High and piercing.", { near: ["harsh"], axes: { bright: 0.8, rough: 0.4 } }),
  t("harsh", "âpre", "variable", S, ["reymore2023"], "Rough and sharp at once.", { opposite: "smooth", near: ["shrill", "noisy"], axes: { rough: 0.7, bright: 0.4 } }),
  t("noisy", "bruité", "variable", S, ["reymore2023", "arturia", "splice"], "Noise in or instead of pitch.", { opposite: "pure", near: ["harsh"], axes: { rough: 0.6 } }),
  t("airy", "aérien", "variable", S, ["reymore2023", "splice"], "Air around or in the sound.", { near: ["breathy"], axes: { heavy: -0.5, bright: 0.3 } }),
  t("breathy", "soufflé", "variable", S, ["reymore2023", "uhe"], "Breath heard with the pitch.", { near: ["airy"], axes: { heavy: -0.4, rough: 0.2 } }),
  t("focused", "concentré", "variable", S, ["reymore2023"], "Compact, its energy in one place.", { near: ["compact"], axes: { rough: -0.2 } }),
  t("compact", "compact", "variable", S, ["reymore2023"], "Small and dense.", { near: ["focused"] }),
  t("resonant", "résonant", "variable", S, ["reymore2023"], "Vibrant, with a body that answers.", { near: ["ringing", "vibrant"] }),
  t("vibrant", "vibrant", "variable", S, ["reymore2023"], "Alive, a little moving within.", { near: ["resonant"], axes: { onward: 0.2 } }),
  t("watery", "aqueux", "variable", S, ["reymore2023"], "Fluid, like moving water.", { near: ["fluid"], axes: { rough: -0.4, onward: 0.3 } }),
  t("fluid", "coulant", "variable", SL, ["reymore2023"], "Flows without breaks.", { near: ["watery", "smooth"], axes: { rough: -0.5 } }),
  t("pure", "pur", "variable", S, ["reymore2023"], "Clear and clean, few partials.", { opposite: "noisy", near: ["clear", "clean"], axes: { rough: -0.6 } }),
  t("clear", "clair", "variable", S, ["reymore2023"], "Every part heard.", { opposite: "muddy", near: ["pure", "clean"], axes: { rough: -0.4, bright: 0.2 } }),
  t("clean", "propre", "variable", S, ["reymore2023"], "Nothing added: no grit, no distortion.", { opposite: "dirty", near: ["pure"], axes: { rough: -0.6 } }),
  t("hollow", "creux", "variable", S, ["reymore2023"], "Something missing in the middle.", { near: ["woody"], axes: { heavy: -0.2 } }),
  t("sweet", "sucré", "scalar", SLG, ["reymore2023", "taste"], "Smooth and singing; also a taste.", { near: ["smooth"], axes: { bright: 0.6, rough: -0.6, heavy: -0.3, tense: -0.4 } }),
  t("luminance", "luminance", "technical", S, ["zacharakis2014"], "Research's name for the bright-to-dull dimension of timbre.", { near: ["bright"], axes: { bright: 0.8 } }),
  t("texture (timbre)", "texture (timbre)", "technical", S, ["zacharakis2014"], "Research's name for the rough-to-soft dimension of timbre.", { near: ["rough"], axes: { rough: 0.8 } }),
  t("mass", "masse", "technical", S, ["zacharakis2014"], "Research's name for the thick-to-light dimension of timbre.", { near: ["thick", "heavy"], axes: { heavy: 0.8 } }),
  t("odd harmonics", "harmoniques impairs", "technical", S, ["alex"], "Partials at 3, 5, 7… times the pitch, strong in square waves and clarinets: hollow, reedy.", { opposite: "even harmonics", near: ["hollow"] }),
  t("even harmonics", "harmoniques pairs", "technical", S, ["alex"], "Partials at 2, 4, 6… times the pitch, often heard as warm or full.", { opposite: "odd harmonics", near: ["warm"] }),
  t("inharmonic", "inharmonique", "technical", S, ["alex"], "Partials not at whole multiples of the pitch, as in bells.", { near: ["metallic"] }),
  // ── Sound: practitioners' character tags ─────────────────────────────────
  t("aggressive", "agressif", "fluid", SLG, ["arturia"], "Hard, loud and forward.", { opposite: "soft", near: ["harsh", "powerful"], axes: { rough: 0.6, tense: 0.4, heavy: 0.3 } }),
  t("soft", "doux", "variable", SLG, ["arturia"], "Gentle attack and level.", { opposite: "hard", near: ["smooth", "quiet"], axes: { rough: -0.5, heavy: -0.3 } }),
  t("hard", "dur", "variable", SLG, ["arturia"], "Firm attack, hard edges.", { opposite: "soft", near: ["percussive"], axes: { rough: 0.5 } }),
  t("quiet", "calme", "fluid", SLG, ["arturia"], "Low in level and activity.", { near: ["soft", "peaceful"], axes: { heavy: -0.4, tense: -0.3 } }),
  t("complex", "complexe", "fluid", ALL, ["arturia"], "Many things at once, changing.", { opposite: "simple", axes: { onward: 0.4, rough: 0.2 } }),
  t("simple", "simple", "fluid", ALL, ["arturia"], "Few things, plainly put.", { opposite: "complex", axes: { onward: -0.3 } }),
  t("short", "court", "variable", SG, ["arturia"], "Short notes or a quick decay.", { opposite: "long", near: ["pluck", "stab"], axes: { bright: 0.2 } }),
  t("long", "long", "variable", SG, ["arturia"], "Long notes or a long decay.", { opposite: "short", near: ["sustained", "pad"] }),
  t("bizarre", "bizarre", "fluid", ALL, ["arturia"], "Strange on purpose.", { near: ["surprising"], axes: { onward: 0.5, tense: 0.3 } }),
  t("acid", "acide (acid)", "technical", SL, ["arturia"], "The squelch of a resonant filter swept on a bass line, as on the TB-303.", { near: ["resonant"], axes: { rough: 0.4, bright: 0.3 } }),
  t("digital", "numérique", "fluid", S, ["arturia"], "Heard as made by computers: precise, sometimes cold or glassy.", { opposite: "analog", near: ["cold"], axes: { bright: 0.3 } }),
  t("analog", "analogique", "fluid", S, ["splice"], "Heard as made by circuits: drifting, warm; more a feel than a fact.", { opposite: "digital", near: ["warm", "vintage"], axes: { bright: -0.2, rough: 0.1 } }),
  t("lo-fi", "lo-fi", "fluid", SG, ["uhe", "splice"], "Worn, narrow, noisy on purpose.", { opposite: "hi-fi", near: ["dirty", "vintage"], axes: { bright: -0.4, rough: 0.4 } }),
  t("hi-fi", "haute fidélité", "fluid", S, ["uhe"], "Full range, clean.", { opposite: "lo-fi", near: ["clean"], axes: { bright: 0.3, rough: -0.3 } }),
  t("dirty", "crasseux", "fluid", SG, ["splice"], "Distorted, gritty, on purpose.", { opposite: "clean", near: ["distorted", "lo-fi"], axes: { rough: 0.7 } }),
  t("distorted", "distorsionné", "technical", S, ["uhe"], "Clipped or saturated so new partials appear.", { near: ["dirty"], axes: { rough: 0.7 } }),
  t("dry", "sec", "technical", S, ["splice"], "No added space: no reverb or delay.", { opposite: "wet" }),
  t("wet", "mouillé", "technical", S, ["splice"], "Much added space.", { opposite: "dry", near: ["atmospheric"] }),
  t("evolving", "évolutif", "fluid", S, ["uhe"], "Changes slowly as it holds.", { near: ["pad", "drone"], axes: { onward: 0.6 } }),
  t("layered", "étagé", "fluid", A, ["splice"], "Several sounds stacked into one.", { near: ["thick", "fat"], axes: { heavy: 0.4 } }),
  t("atonal", "atonal", "technical", SL, ["uhe"], "No clear pitch or key.", { opposite: "tonal", axes: { tense: 0.5 } }),
  t("tonal", "tonal", "technical", SL, ["uhe"], "A clear pitch, or a key with a home.", { opposite: "atonal", axes: { tense: -0.3 } }),
  t("vintage", "vintage", "fluid", S, ["splice"], "Sounds like an older era or older gear.", { near: ["analog", "lo-fi"] }),
  t("glitch", "glitch", "fluid", SG, ["splice"], "Errors as material: stutters, cuts, digital breakage.", { near: ["digital"], axes: { rough: 0.6, onward: 0.4 } }),
  t("8-bit", "8 bits", "fluid", S, ["splice"], "Like early game consoles: square waves, few levels.", { near: ["digital", "odd harmonics"] }),
  t("punchy", "percutant", "fluid", SG, ["musicradar2018"], "Hits hard and quick, then gets out of the way.", { near: ["percussive"], axes: { rough: 0.3, heavy: 0.4 } }),
  t("fizzy", "pétillant", "fluid", S, ["musicradar2018"], "Hissing brightness up top.", { near: ["bright", "noisy"], axes: { bright: 0.6, rough: 0.3 } }),
  t("present", "présent", "fluid", S, ["musicradar2018"], "Forward in the mix, close.", { near: ["commanding"] }),
  t("huge", "énorme", "fluid", A, ["musicradar2018"], "Big in every way.", { near: ["powerful", "fat"], axes: { heavy: 0.7 } }),
  t("impactful", "percutant (impact)", "fluid", SG, ["musicradar2018"], "Lands with force at a hit point.", { near: ["punchy", "huge"], axes: { heavy: 0.6 } }),
  t("moody", "atmosphérique (sombre)", "fluid", ALL, ["musicradar2018"], "Dark and atmospheric, a mood more than a sound.", { near: ["dark", "atmospheric"], axes: { bright: -0.4, tense: 0.2 } }),
  t("widescreen", "grand écran", "fluid", A, ["musicradar2018"], "Wide, big and dramatic, like a film's sound.", { near: ["cinematic", "huge"], axes: { heavy: 0.4 } }),
  t("cinematic", "cinématographique", "fluid", A, ["splice", "musicradar2018", "alex"], "Wide, slow and dramatic, as under a film; a genre tag at Splice, a feel elsewhere.", { near: ["widescreen", "soundtrack", "dramatic"], axes: { heavy: 0.3, onward: 0.2 } }),
  t("soundtrack", "trame sonore", "fluid", A, ["arturia"], "Fit for a film's score.", { near: ["cinematic"] }),
  t("dramatic", "dramatique", "fluid", ALL, ["musicradar2018"], "Contrasts and arrivals that tell a story.", { near: ["cinematic", "tense"], axes: { tense: 0.4, heavy: 0.3 } }),
  t("ambient", "ambiant", "fluid", A, ["arturia", "splice"], "Surrounds rather than leads; slow and spacious.", { near: ["atmospheric", "floating"], axes: { onward: -0.2, tense: -0.3, heavy: -0.2 } }),
  t("atmospheric", "atmosphérique", "fluid", A, ["splice"], "Space and mood more than notes.", { near: ["ambient", "wet"], axes: { tense: -0.1 } }),
  t("funky", "funky", "fluid", ["line", "groove", "rhythm", "sound"], ["arturia"], "Syncopated and tight, with space between the hits.", { near: ["syncopated", "in the pocket"], axes: { tense: 0.3 } }),
  t("ensemble", "ensemble", "functional", A, ["arturia"], "Sounds like several players together.", { near: ["layered"] }),
  t("PWM", "MLI (PWM)", "technical", S, ["uhe"], "Pulse-width modulation: a pulse wave whose width moves, heard as a chorus-like shimmer.", { near: ["evolving"], axes: { onward: 0.3 } }),
  t("cross-modulation", "modulation croisée", "technical", S, ["uhe"], "One oscillator bends another's pitch or level, for clangorous or metallic partials.", { near: ["inharmonic", "metallic"], axes: { rough: 0.5 } }),
  t("oscillator sync", "synchronisation d'oscillateurs", "technical", S, ["uhe"], "One oscillator restarts another's cycle, for tearing, vocal-like sweeps.", { axes: { rough: 0.4, bright: 0.4 } }),
  // ── What a sound does (digital organology) ───────────────────────────────
  t("bass", "basse", "functional", ["sound", "line"], ["uhe", "splice", "alex"], "Holds the bottom; any sound played there and so becomes bass.", { opposite: "lead", near: ["sub"], axes: { heavy: 0.8, bright: -0.5 } }),
  t("sub", "sub", "functional", S, ["splice"], "Bass below what most speakers show, felt more than heard.", { near: ["bass"], axes: { heavy: 0.9, bright: -0.8 } }),
  t("lead", "lead (mélodie)", "functional", ["sound", "line"], ["uhe", "splice", "alex"], "Carries the tune, in front.", { opposite: "bass", axes: { bright: 0.4 } }),
  t("pad", "nappe", "functional", ["sound", "chords"], ["uhe", "splice", "alex"], "Held chords behind everything.", { near: ["drone", "atmospheric"], axes: { rough: -0.5, onward: -0.2 } }),
  t("pluck", "pincé (pluck)", "functional", ["sound", "line"], ["splice"], "Short, plucked notes.", { near: ["short"], axes: { bright: 0.3, heavy: -0.3 } }),
  t("stab", "stab (coup)", "functional", ["sound", "chords"], ["splice"], "A short, hit chord.", { near: ["short", "punchy"], axes: { rough: 0.3 } }),
  t("chords (part)", "accords (partie)", "functional", ["sound", "chords"], ["splice", "alex"], "The part that plays the harmony.", { near: ["pad"] }),
  t("arp", "arpège", "functional", ["sound", "line"], ["splice"], "Chord notes played one after another, in a pattern.", { near: ["sequence (part)"], axes: { onward: 0.2 } }),
  t("sequence (part)", "séquence", "functional", ["sound", "line"], ["splice"], "A repeating pattern from a step sequencer.", { near: ["arp", "ostinato"], axes: { onward: -0.3 } }),
  t("drone", "bourdon", "functional", ["sound", "chords"], ["uhe"], "A held note or chord under everything.", { near: ["pad"], axes: { onward: -0.6, tense: -0.2 } }),
  t("soundscape", "paysage sonore", "functional", A, ["uhe"], "A place made of sound more than a part.", { near: ["atmospheric", "ambient"] }),
  t("riser", "montée (riser)", "functional", S, ["splice", "musicradar2018"], "Rises toward a hit point.", { near: ["swell"], axes: { tense: 0.6, onward: 0.5 } }),
  t("swell", "gonflement", "functional", S, ["splice"], "Grows louder, then fades.", { near: ["riser"], axes: { onward: 0.3 } }),
  t("keys", "claviers", "functional", ["sound", "chords"], ["uhe"], "Keyboard parts: piano, organ, electric piano.", { near: ["chords (part)"] }),
  t("bells", "cloches", "functional", S, ["uhe"], "Struck, ringing, often inharmonic.", { near: ["inharmonic", "ringing"], axes: { bright: 0.5 } }),
  t("mallet", "maillet", "functional", S, ["uhe"], "Struck bars: marimba, vibraphone.", { near: ["percussive", "woody"] }),
  t("reese", "reese", "functional", S, ["splice"], "A bass of detuned saws beating against each other.", { near: ["bass", "fat"], axes: { heavy: 0.6, rough: 0.5 } }),
  t("wobble", "wobble", "functional", S, ["splice"], "A bass whose filter swings in time.", { near: ["bass"], axes: { onward: 0.3, rough: 0.4 } }),
  t("texture (part)", "texture (partie)", "functional", A, ["splice"], "A part heard as a surface, not as notes.", { near: ["soundscape"] }),
  // ── Groove ──────────────────────────────────────────────────────────────
  t("groove", "groove", "variable", G, ["senn2016"], "The urge to move to it.", { near: ["in the pocket", "driving"] }),
  t("fresh", "frais", "fluid", ALL, ["senn2016"], "Lively, new to the ear.", { opposite: "stale", near: ["stimulating"], axes: { onward: 0.3 } }),
  t("stale", "éventé", "fluid", ALL, ["alex"], "Worn out by repetition.", { opposite: "fresh", axes: { onward: -0.4 } }),
  t("stimulating", "stimulant", "fluid", G, ["senn2016"], "Wakes you up.", { near: ["fresh", "driving"], axes: { tense: 0.2, onward: 0.2 } }),
  t("irritating", "agaçant", "fluid", G, ["senn2016"], "Grates; in the study, timing pushed too far.", { axes: { rough: 0.5, tense: 0.4 } }),
  t("laid back", "détendu", "scalar", G, ["alex"], "Behind the beat, unhurried.", { opposite: "pushing", axes: { tense: -0.4 } }),
  t("pushing", "pressé", "scalar", G, ["alex"], "Ahead of the beat.", { opposite: "laid back", axes: { tense: 0.5 } }),
  t("driving", "entraînant", "scalar", G, ["alex"], "Steady and insistent.", { near: ["groove"], axes: { onward: 0.3, heavy: 0.3 } }),
  t("stiff", "raide", "scalar", G, ["alex"], "Too even, as if typed in.", { opposite: "loose", axes: { rough: -0.4 } }),
  t("loose", "lâche", "scalar", G, ["alex"], "Timing spread out.", { opposite: "tight", axes: { rough: 0.5 } }),
  t("tight", "serré", "scalar", G, ["alex"], "Timing close together.", { opposite: "loose", axes: { rough: -0.5 } }),
  t("in the pocket", "bien calé", "variable", G, ["alex"], "Exactly where the groove wants it.", { near: ["groove"], axes: { rough: -0.2 } }),
  t("swung", "swingué", "technical", G, ["alex"], "Long-short pairs instead of even ones.", { opposite: "straight" }),
  t("straight", "droit", "technical", G, ["alex"], "Even subdivisions.", { opposite: "swung" }),
  t("syncopated", "syncopé", "technical", ["line", "groove", "rhythm"], ["alex"], "Accents off the beat.", { near: ["funky"], axes: { tense: 0.6 } }),
  t("busy", "chargé", "scalar", ["line", "groove", "rhythm", "arrangement"], ["alex"], "Many events, little space.", { opposite: "sparse", axes: { onward: 0.3, heavy: 0.2 } }),
  t("sparse", "dépouillé", "scalar", ["line", "groove", "rhythm", "arrangement"], ["alex"], "Few events, much space.", { opposite: "busy", axes: { heavy: -0.3 } }),
  // ── Motion, line and harmony ─────────────────────────────────────────────
  t("melodic gravity", "gravité mélodique", "technical", L, ["larson2012"], "The pull of a melody downward, to rest.", { near: ["settled"], axes: { onward: -0.4, tense: -0.3 } }),
  t("melodic magnetism", "magnétisme mélodique", "technical", L, ["larson2012"], "The pull of an unstable note to the nearest stable one.", { near: ["resolved"], axes: { tense: -0.3 } }),
  t("musical inertia", "inertie musicale", "technical", L, ["larson2012"], "A pattern's tendency to carry on the way it was going.", { axes: { onward: 0.3 } }),
  t("resolved", "résolu", "technical", LC, ["alex"], "Has come to rest.", { opposite: "unresolved", near: ["settled"], axes: { tense: -0.7 } }),
  t("unresolved", "non résolu", "technical", LC, ["alex"], "Still pulling toward a rest.", { opposite: "resolved", near: ["tense"], axes: { tense: 0.7 } }),
  t("tense", "tendu", "variable", ALL, ["gems", "alex"], "Pulls toward a release; also one of the felt emotions.", { opposite: "settled", near: ["unresolved"], axes: { tense: 0.8 } }),
  t("settled", "posé", "variable", ALL, ["alex"], "At rest.", { opposite: "tense", near: ["resolved"], axes: { tense: -0.8 } }),
  t("stepwise", "conjoint", "technical", L, ["alex"], "Moves by steps.", { opposite: "leapy", near: ["smooth"], axes: { rough: -0.6 } }),
  t("leapy", "disjoint", "technical", L, ["alex"], "Moves by leaps.", { opposite: "stepwise", axes: { rough: 0.6 } }),
  t("meandering", "décousu", "scalar", LC, ["alex"], "Wanders, no goal, no return.", { opposite: "circling", axes: { onward: 0.7 } }),
  t("circling", "qui tourne en rond", "scalar", LC, ["alex"], "Keeps coming back to the same few notes.", { opposite: "meandering", axes: { onward: -0.7 } }),
  t("soaring", "planant", "fluid", L, ["alex"], "Rises and holds up there.", { axes: { bright: 0.6, onward: 0.3 } }),
  t("floating", "flottant", "fluid", ALL, ["alex"], "Little pull toward rest.", { near: ["ambient"], axes: { heavy: -0.5, tense: 0.1 } }),
  t("modal interchange", "emprunt modal", "technical", C, ["omt", "alex"], "Chords borrowed from the parallel mode, like iv in a major key; Open Music Theory calls it modal mixture.", { near: ["chromatic"], axes: { bright: -0.3, tense: 0.2 } }),
  t("Neapolitan", "napolitaine", "technical", C, ["omt"], "The major chord on the lowered second degree, often before the dominant.", { near: ["chromatic"], axes: { tense: 0.4, bright: -0.2 } }),
  t("augmented sixth", "sixte augmentée", "technical", C, ["omt"], "A chord whose two outer notes spread out by half steps to the dominant.", { near: ["chromatic"], axes: { tense: 0.6 } }),
  t("common-tone chord", "accord à note commune", "technical", C, ["omt"], "A chord that keeps one note of its neighbours and colours it.", {}),
  t("chromatic mediant", "médiante chromatique", "technical", C, ["omt"], "A chord a third away that shares few notes with the first, for a sudden change of colour.", { near: ["cinematic"], axes: { onward: 0.4, bright: 0.2 } }),
  t("omnibus", "omnibus", "technical", C, ["omt"], "A chromatic progression where voices move by half steps in contrary motion.", { near: ["chromatic"], axes: { tense: 0.5, onward: 0.4 } }),
  t("neo-Riemannian", "néo-riemannien", "technical", C, ["omt"], "Moving between triads by changing one note, as many film scores do.", { near: ["chromatic mediant"], axes: { onward: 0.3 } }),
  t("chromatic", "chromatique", "technical", LC, ["omt", "alex"], "Uses notes outside the key.", { opposite: "diatonic", near: ["spicy"], axes: { tense: 0.4, rough: 0.3 } }),
  t("diatonic", "diatonique", "technical", LC, ["alex"], "Stays in the key.", { opposite: "chromatic", axes: { tense: -0.2 } }),
  t("equal division of the octave", "division égale de l'octave", "technical", C, ["omt"], "Roots that split the octave evenly, by major or minor thirds, so no key feels home.", { axes: { tense: 0.4, onward: 0.5 } }),
  t("chromatic sequence", "marche chromatique", "technical", C, ["omt"], "A pattern repeated a half step or another chromatic step away.", { axes: { onward: 0.5 } }),
  t("altered dominant", "dominante altérée", "technical", C, ["omt"], "A dominant chord with raised or lowered fifths and ninths.", { near: ["spicy"], axes: { tense: 0.7, rough: 0.3 } }),
  // ── Felt emotions (GEMS) ────────────────────────────────────────────────
  t("wondrous", "merveilleux", "fluid", A, ["gems"], "Wonder: strange and beautiful.", { near: ["transcendent"] }),
  t("transcendent", "transcendant", "fluid", A, ["gems"], "Beyond the everyday, inspired.", { near: ["wondrous", "soaring"] }),
  t("nostalgic", "nostalgique", "fluid", ALL, ["gems"], "Brings back a time, with longing.", { near: ["tender", "sad"], axes: { bright: -0.2, tense: -0.1 } }),
  t("tender", "tendre", "fluid", ALL, ["gems"], "Gentle and close.", { near: ["soft", "sweet"], axes: { rough: -0.5, heavy: -0.2 } }),
  t("peaceful", "paisible", "fluid", ALL, ["gems"], "Calm, nothing asks for attention.", { opposite: "tense", near: ["settled", "quiet"], axes: { tense: -0.6, onward: -0.2 } }),
  t("joyful", "joyeux", "fluid", ALL, ["gems"], "Bright and active.", { opposite: "sad", axes: { bright: 0.5, onward: 0.2 } }),
  t("sad", "triste", "fluid", ALL, ["gems"], "Low in energy, dark in colour.", { opposite: "joyful", near: ["sombre"], axes: { bright: -0.5, heavy: 0.2 } }),
];

const fold = (s: string): string => s.trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
const byId = new Map(LEXICON.map((x) => [fold(x.id), x] as const));
const byLabel = new Map<string, Term>();
for (const x of LEXICON) for (const s of [x.en, x.fr]) if (s && !byLabel.has(fold(s))) byLabel.set(fold(s), x);

/** The lexicon's term for a word, by id or English or French label, case and accents aside; null when it isn't there. */
export function findTerm(text: string): Term | null {
  const f = fold(text);
  return byId.get(f) ?? byLabel.get(f) ?? null;
}

/** The id to store for a word: the word list's id first (words.ts), else the lexicon's, else the musicker's own word, tidied. */
export function termId(text: string): string {
  return findWord(text)?.id ?? findTerm(text)?.id ?? wordId(text);
}

/** The sources of a term, resolved. */
export function termSources(term: Term): LexSource[] {
  return term.sources.map((s) => LEX_SOURCES.find((x) => x.id === s)).filter((x): x is LexSource => !!x);
}

/** The terms linked to one, both ways: its near-synonyms (sign 1) and opposites (sign -1). */
export function relatives(id: string): Array<{ id: string; sign: 1 | -1 }> {
  const me = findTerm(id);
  if (!me) return [];
  const out = new Map<string, 1 | -1>();
  for (const n of me.near ?? []) out.set(n, 1);
  if (me.opposite) out.set(me.opposite, -1);
  for (const x of LEXICON) {
    if (x.id === me.id) continue;
    if (x.near?.includes(me.id) && !out.has(x.id)) out.set(x.id, 1);
    if (x.opposite === me.id && !out.has(x.id)) out.set(x.id, -1);
  }
  return [...out].map(([i, sign]) => ({ id: i, sign }));
}

const ZERO: Axes = { bright: 0, rough: 0, heavy: 0, tense: 0, onward: 0 };

/** A term's starting place on the axes, from the lexicon; null when it gives none. */
export function termAxes(id: string): Axes | null {
  const a = findTerm(id)?.axes;
  return a ? { ...ZERO, ...a } : null;
}

/**
 * A first guess for a word from its relatives' learned places on the axes:
 * near-synonyms count as they are, opposites turned around, averaged. `learned`
 * gives a word's learned profile, or null. Null when no relative has one.
 */
export function guessFromRelatives(id: string, learned: (id: string) => Axes | null): { profile: Axes; via: string[] } | null {
  const acc: Axes = { ...ZERO };
  const via: string[] = [];
  for (const r of relatives(id)) {
    const p = learned(r.id);
    if (!p) continue;
    for (const k of Object.keys(acc) as Array<keyof Axes>) acc[k] += r.sign * p[k];
    via.push(r.sign > 0 ? r.id : `not ${r.id}`);
  }
  if (!via.length) return null;
  for (const k of Object.keys(acc) as Array<keyof Axes>) acc[k] /= via.length;
  return { profile: acc, via };
}
