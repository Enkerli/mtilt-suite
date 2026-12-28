// SPDX-License-Identifier: CC0-1.0
/**
 * First sounds: the parts with no page in them, so they can be tested alone.
 *
 * The page (index.html) is a first run for the doodler (docs/personas.md):
 * someone with no instrument and no music words, who should hear something
 * good within seconds and never meet a wrong note. It teaches Twirl's own
 * gestures, so what is learned here carries straight into Twirl:
 *
 *   height is pitch (higher on the sheet sounds higher)
 *   the way you move picks the sound (→ pluck, ↑ bell, ← blip, ↓ drum,
 *     a quick scribble shakes)
 *   lift your finger and the line keeps going round as a loop
 *
 * Everything here is plain functions over plain data. Nothing is stored or
 * sent anywhere; the page keeps its own sheet in this browser only.
 */

/** Major pentatonic steps in semitones: no two notes clash, so nothing played here is "wrong". */
export const PENTATONIC = Object.freeze([0, 2, 4, 7, 9]);

/** Keys a fresh sheet may start in (as Twirl's fresh sheets do): C, D, E♭, F, G, A, B♭. */
export const ROOTS = Object.freeze([60, 62, 63, 65, 67, 69, 70]);

/** How many notes the sheet spans from bottom to top: three octaves of the pentatonic. */
export const ROWS = 15;

/** The five sounds, in the order the page lists them. Their names are said after they are heard. */
export const VOICES = Object.freeze(["pluck", "bell", "blip", "drum", "shaker"]);

/** Which way of moving picks which sound (the shaker is a scribble, not a direction). */
export const DIRECTION_OF = Object.freeze({ pluck: "right", bell: "up", blip: "left", drum: "down", shaker: "scribble" });

/**
 * The note at a height on the sheet.
 * @param {number} y  0 at the top of the sheet, 1 at the bottom
 * @param {number} root  MIDI note of the lowest row
 * @returns {number} a MIDI note number in the pentatonic over `root`
 */
export function noteAt(y, root = 60) {
  const t = Math.min(1, Math.max(0, 1 - y));             // 0 bottom … 1 top
  const row = Math.min(ROWS - 1, Math.floor(t * ROWS));
  const octave = Math.floor(row / PENTATONIC.length);
  return root - 12 + 12 * octave + PENTATONIC[row % PENTATONIC.length];
}

/** Hz of a MIDI note in equal temperament (A4 = 440 Hz). */
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** A plain word for where a height sits: "low", "middle" or "high" (used in the captions). */
export function band(y) {
  return y < 1 / 3 ? "high" : y < 2 / 3 ? "middle" : "low";
}

/**
 * The sound a movement picks, from the last stretch of a line.
 * Screen y grows downward, so moving up the sheet is a negative dy.
 * @param {number} dx
 * @param {number} dy
 * @returns {"pluck"|"bell"|"blip"|"drum"}
 */
export function voiceOfMove(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "pluck" : "blip";
  return dy < 0 ? "bell" : "drum";
}

/**
 * Is this stretch of a line a scribble? A scribble turns back on itself
 * several times inside a small space in a short time: shaking, not drawing.
 * @param {{x:number,y:number,t:number}[]} pts  recent points, in pixels and ms
 * @param {number} windowMs  how far back to look
 * @param {number} spanPx  the largest space a scribble covers
 */
export function isScribble(pts, windowMs = 450, spanPx = 90) {
  if (pts.length < 6) return false;
  const now = pts[pts.length - 1].t;
  const recent = pts.filter((p) => now - p.t <= windowMs);
  if (recent.length < 6) return false;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of recent) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
  if (Math.max(maxX - minX, maxY - minY) > spanPx) return false;
  // count reversals along the longer axis
  const horiz = maxX - minX >= maxY - minY;
  let turns = 0, sign = 0;
  for (let i = 1; i < recent.length; i++) {
    const d = horiz ? recent[i].x - recent[i - 1].x : recent[i].y - recent[i - 1].y;
    if (Math.abs(d) < 1.5) continue;
    const s = Math.sign(d);
    if (sign && s !== sign) turns++;
    sign = s;
  }
  return turns >= 3;
}

/** Seconds in one beat at a tempo. */
export const beatSeconds = (bpm) => 60 / bpm;

/**
 * How long a loop lasts: the time it took to draw, rounded up to whole beats
 * (at least one beat, at most eight), so every loop shares the sheet's pulse.
 * @param {number} drawnMs
 * @param {number} bpm
 */
export function loopBeats(drawnMs, bpm) {
  const beats = drawnMs / 1000 / beatSeconds(bpm);
  return Math.min(8, Math.max(1, Math.ceil(beats - 0.08)));
}

/**
 * The notes of one loop that fall in [from, to), in seconds of the sheet's clock.
 * A loop starts at `start` and repeats every `len` seconds; each event sits
 * `at` seconds into a pass.
 * @param {{start:number,len:number,events:{at:number}[]}} loop
 * @param {number} from
 * @param {number} to
 * @returns {{time:number, event:object, pass:number}[]}
 */
export function notesBetween(loop, from, to) {
  const out = [];
  if (!(loop.len > 0) || to <= loop.start) return out;
  const first = Math.max(0, Math.floor((from - loop.start) / loop.len));
  const last = Math.floor((to - loop.start) / loop.len);
  for (let pass = first; pass <= last; pass++) {
    const base = loop.start + pass * loop.len;
    for (const event of loop.events) {
      const time = base + event.at;
      if (time >= from && time < to) out.push({ time, event, pass });
    }
  }
  return out.sort((a, b) => a.time - b.time);
}

/** The next beat on the sheet's clock at or after `t`. */
export function nextBeat(t, bpm, origin = 0) {
  const b = beatSeconds(bpm);
  return origin + Math.ceil((t - origin) / b - 1e-9) * b;
}

/**
 * 16-bit PCM WAV bytes from stereo float samples: what Keep saves.
 * @param {Float32Array} left
 * @param {Float32Array} right
 * @param {number} rate
 * @returns {Uint8Array}
 */
export function wavBytes(left, right, rate) {
  const n = left.length, bytes = 44 + n * 4;
  const buf = new ArrayBuffer(bytes), v = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); v.setUint32(4, bytes - 8, true); str(8, "WAVE");
  str(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    for (const s of [left[i], right[i]]) {
      const c = Math.max(-1, Math.min(1, s));
      v.setInt16(o, c < 0 ? c * 0x8000 : c * 0x7fff, true); o += 2;
    }
  }
  return new Uint8Array(buf);
}

/**
 * What the sheet looks like to someone who can't see it: a sentence for the
 * live region and the caption line, from the loops playing.
 * @param {{voice:string, muted?:boolean}[]} loops
 * @param {(key:string, vars?:object)=>string} t  the page's words
 */
export function describeSheet(loops, t) {
  const playing = loops.filter((l) => !l.muted);
  if (!loops.length) return t("sheetEmpty");
  if (!playing.length) return t("sheetQuiet", { n: loops.length });
  const counts = {};
  for (const l of playing) counts[l.voice] = (counts[l.voice] || 0) + 1;
  const parts = VOICES.filter((v) => counts[v]).map((v) => t(counts[v] > 1 ? "voiceMany" : "voiceOne", { n: counts[v], voice: t("v_" + v) }));
  return t("sheetPlaying", { n: playing.length, list: parts.join(", ") });
}

/** The page's words, in English and in French (Québec usage, "vous", épicène). */
export const WORDS = Object.freeze({
  en: {
    lang: "English", other: "Français",
    title: "First sounds",
    tagline: "Make something that sounds good in a minute. No instrument, no music words, no wrong notes.",
    skipToDoors: "Skip to the tools",
    kind: "A first lesson · Study",
    sound: "Sound", play: "Play", pause: "Pause", soundOn: "Sound on", soundOff: "Sound off",
    listenBack: "Listen back", listening: "Listening back", stepDone: "done",
    stageLabel: "Sheet for drawing sounds",
    stageHelp: "Touch or click to play a note. Higher up sounds higher. Drag to draw a line; when you let go it keeps playing. Keyboard: arrows move the cursor, Space plays a note, hold Space while moving to draw, release Space to let it loop. L picks a loop, M quiets it, Delete removes it.",
    higher: "higher", lower: "lower",
    tapHere: "Touch anywhere",
    stepOf: "Step {n} of {total}",
    next: "Next", back: "Back", playForMe: "Play me something", startAgain: "Start again", clear: "Clear the sheet",
    s1Title: "Touch anywhere",
    s1Text: "Every touch makes a sound, and every sound fits with the others. Higher up sounds higher.",
    s1After: "That's you playing. Try the top, then the bottom.",
    s1Keys: "With a keyboard: press Space. The arrows move the circle.",
    s2Title: "Now draw a line",
    s2Text: "Keep your finger down and move. You hear the line as you draw it.",
    s2After: "You let go, and it keeps going round. That's a loop. It plays until you change it.",
    s2Keys: "With a keyboard: hold Space and move with the arrows, then let go of Space.",
    s3Title: "The way you move picks the sound",
    s3Text: "Draw sideways, up, down, or scribble quickly in one spot. Listen for what changes before you read its name.",
    s3Found: "You've found {n} of 5.",
    s3All: "You've found all five. Draw a few together: they keep time with each other.",
    s4Title: "Change it while it plays",
    s4Text: "Press and hold a loop, then drag it up or down: hear it move. A quick tap on a loop quiets it; tap again to wake it.",
    s4Keys: "With a keyboard: L picks a loop, the arrows move it, M quiets it, Delete removes it.",
    s5Title: "Keep it",
    s5Text: "Keep saves what's playing as a sound file. Listen back, save it, or send it to someone. It stays on this device unless you send it.",
    s5Empty: "Draw a line or two first, then Keep it.",
    keep: "Keep", keeping: "Keeping…", kept: "Kept: {secs} seconds",
    save: "Save the file", share: "Send it",
    s5Everywhere: "Every MTILT tool has a Keep, so you never need to press record first.",
    s6Title: "Where to next",
    s6Text: "The same ideas go much further in these tools. They open in your browser, free, with nothing to install.",
    doorTwirl: "Twirl", doorTwirlText: "The same drawing, with a toybox, loops that drift and have children, and a Music box of tunes.",
    doorProgGenie: "ProgGenie", doorProgGenieText: "Press Play and hear chords walk somewhere new. Tap a chord to see what's in it.",
    doorSerpe: "Serpe", doorSerpeText: "Rhythms as circles. Tap the steps, hear the pattern, turn it around.",
    open: "Open {name}", watch: "Watch {name}",
    guide: "Read the guide to every tool", home: "Back to the MTILT site",
    privacy: "Nothing you do here leaves this device. There's no account.",
    v_pluck: "pluck", v_bell: "bell", v_blip: "blip", v_drum: "drum", v_shaker: "shaker",
    d_right: "sideways →", d_up: "up ↑", d_left: "back ←", d_down: "down ↓", d_scribble: "scribble",
    b_high: "high", b_middle: "middle", b_low: "low",
    youHear: "You hear: {what}",
    noteWords: "{voice}, {band}",
    sheetEmpty: "The sheet is empty.",
    sheetQuiet: "{n} quiet loop(s) on the sheet.",
    sheetPlaying: "{n} loop(s) playing: {list}.",
    voiceOne: "a {voice}", voiceMany: "{n} {voice}s",
    loopMade: "A new loop: {voice}. {sheet}",
    loopMoved: "Moved, now {band}.",
    loopQuiet: "Loop quieted.", loopAwake: "Loop playing again.", loopGone: "Loop removed.",
    loopPicked: "Loop {i} of {n} picked: {voice}, {band}.",
    tooMany: "Eight loops is the most here; the oldest made room.",
    cleared: "The sheet is clear.",
    played: "Three loops to start from. Draw over them, move them, or quiet them.",
    reducedNote: "Motion is reduced: the videos wait for you to press Play.",
    videoCaption: "Silent clip, captioned.",
  },
  fr: {
    lang: "Français", other: "English",
    title: "Premiers sons",
    tagline: "Faites quelque chose qui sonne bien en une minute. Pas d'instrument, pas de vocabulaire musical, pas de fausses notes.",
    skipToDoors: "Aller aux outils",
    kind: "Une première leçon · Étude",
    sound: "Son", play: "Jouer", pause: "Pause", soundOn: "Son activé", soundOff: "Son coupé",
    listenBack: "Réécouter", listening: "Réécoute en cours", stepDone: "fait",
    stageLabel: "Feuille pour dessiner des sons",
    stageHelp: "Touchez ou cliquez pour jouer une note. Plus haut, c'est plus aigu. Glissez pour tracer une ligne; quand vous relâchez, elle continue de jouer. Au clavier : les flèches déplacent le curseur, la barre d'espacement joue une note, maintenez-la en vous déplaçant pour tracer, relâchez-la pour que la ligne tourne en boucle. L choisit une boucle, M la met en sourdine, Suppr l'enlève.",
    higher: "plus aigu", lower: "plus grave",
    tapHere: "Touchez n'importe où",
    stepOf: "Étape {n} sur {total}",
    next: "Suivant", back: "Retour", playForMe: "Faites-moi entendre quelque chose", startAgain: "Recommencer", clear: "Vider la feuille",
    s1Title: "Touchez n'importe où",
    s1Text: "Chaque toucher fait un son, et tous les sons vont ensemble. Plus haut, c'est plus aigu.",
    s1After: "C'est vous qui jouez. Essayez le haut, puis le bas.",
    s1Keys: "Au clavier : appuyez sur la barre d'espacement. Les flèches déplacent le cercle.",
    s2Title: "Maintenant, tracez une ligne",
    s2Text: "Gardez le doigt posé et bougez. Vous entendez la ligne pendant que vous la tracez.",
    s2After: "Vous relâchez, et elle continue de tourner. C'est une boucle. Elle joue jusqu'à ce que vous la changiez.",
    s2Keys: "Au clavier : maintenez la barre d'espacement et bougez avec les flèches, puis relâchez-la.",
    s3Title: "La direction choisit le son",
    s3Text: "Tracez de côté, vers le haut, vers le bas, ou gribouillez vite au même endroit. Écoutez ce qui change avant de lire son nom.",
    s3Found: "Vous en avez trouvé {n} sur 5.",
    s3All: "Vous les avez tous trouvés. Tracez-en quelques-uns ensemble : ils gardent le même tempo.",
    s4Title: "Changez-la pendant qu'elle joue",
    s4Text: "Maintenez le doigt sur une boucle, puis glissez-la vers le haut ou le bas : vous l'entendez bouger. Un toucher bref sur une boucle la met en sourdine; touchez encore pour la réveiller.",
    s4Keys: "Au clavier : L choisit une boucle, les flèches la déplacent, M la met en sourdine, Suppr l'enlève.",
    s5Title: "Gardez-le",
    s5Text: "Garder enregistre ce qui joue dans un fichier audio. Réécoutez-le, enregistrez-le ou envoyez-le à quelqu'un. Il reste sur cet appareil, sauf si vous l'envoyez.",
    s5Empty: "Tracez d'abord une ligne ou deux, puis gardez-les.",
    keep: "Garder", keeping: "Un instant…", kept: "Gardé : {secs} secondes",
    save: "Enregistrer le fichier", share: "L'envoyer",
    s5Everywhere: "Chaque outil MTILT a un bouton Garder : pas besoin de lancer l'enregistrement avant de jouer.",
    s6Title: "Et ensuite",
    s6Text: "Les mêmes idées vont beaucoup plus loin dans ces outils. Ils s'ouvrent dans votre navigateur, gratuitement, sans rien à installer.",
    doorTwirl: "Twirl", doorTwirlText: "Le même dessin, avec un coffre à jouets, des boucles qui dérivent et ont des enfants, et une boîte à musique remplie d'airs.",
    doorProgGenie: "ProgGenie", doorProgGenieText: "Appuyez sur Jouer et entendez des accords partir ailleurs. Touchez un accord pour voir ce qu'il contient.",
    doorSerpe: "Serpe", doorSerpeText: "Des rythmes en cercles. Touchez les pas, entendez le motif, faites-le tourner.",
    open: "Ouvrir {name}", watch: "Voir {name}",
    guide: "Lire le guide de tous les outils", home: "Retour au site MTILT",
    privacy: "Rien de ce que vous faites ici ne quitte cet appareil. Aucun compte.",
    v_pluck: "pincé", v_bell: "cloche", v_blip: "bip", v_drum: "percussion", v_shaker: "hochet",
    d_right: "de côté →", d_up: "vers le haut ↑", d_left: "en arrière ←", d_down: "vers le bas ↓", d_scribble: "gribouillis",
    b_high: "aigu", b_middle: "médium", b_low: "grave",
    youHear: "Vous entendez : {what}",
    noteWords: "{voice}, {band}",
    sheetEmpty: "La feuille est vide.",
    sheetQuiet: "{n} boucle(s) en sourdine sur la feuille.",
    sheetPlaying: "{n} boucle(s) jouent : {list}.",
    voiceOne: "{voice}", voiceMany: "{voice} ×{n}",
    loopMade: "Nouvelle boucle : {voice}. {sheet}",
    loopMoved: "Déplacée, maintenant {band}.",
    loopQuiet: "Boucle en sourdine.", loopAwake: "La boucle rejoue.", loopGone: "Boucle enlevée.",
    loopPicked: "Boucle {i} sur {n} choisie : {voice}, {band}.",
    tooMany: "Huit boucles au plus : la plus ancienne a cédé sa place.",
    cleared: "La feuille est vide.",
    played: "Trois boucles pour commencer. Tracez par-dessus, déplacez-les ou mettez-les en sourdine.",
    reducedNote: "Le mouvement est réduit : les vidéos attendent que vous appuyiez sur Lecture.",
    videoCaption: "Extrait muet, sous-titré.",
  },
});

/**
 * A lookup for one language: t("key", {vars}).
 * Unknown keys fall back to English, then to the key itself.
 */
export function wordsFor(lang) {
  const table = WORDS[lang] || WORDS.en;
  return (key, vars = {}) => {
    const s = table[key] ?? WORDS.en[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
  };
}

/** The language to start in: ?lang= first, then a choice kept on this device, then the browser's. */
export function pickLanguage(search = "", stored = null, navLangs = []) {
  const q = /[?&]lang=(en|fr)\b/.exec(search);
  if (q) return q[1];
  if (stored === "en" || stored === "fr") return stored;
  return navLangs.some((l) => /^fr\b/i.test(l)) ? "fr" : "en";
}
