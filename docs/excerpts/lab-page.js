/**
 * The excerpt lab (lab.html): pick a MIDI file and, if there are any, the
 * sound, a screen capture and the input voice, and the excerpt player shows
 * them together. Nothing leaves this computer: the files become blob: URLs
 * that only this tab can read, and they are released when new ones are picked.
 *
 * Kept in a file rather than inline so the page's Content Security Policy can
 * refuse inline script (tools/csp.mjs). Loaded after chords.js and player.js,
 * which define VanePlayer.
 */
const pick = (id) => document.getElementById(id).files[0];
const all = (id) => [...document.getElementById(id).files];
const urls = [];
function load() {
  const midi = pick("midi");
  if (!midi) return;
  urls.splice(0).forEach(URL.revokeObjectURL);
  const u = (f) => { if (!f) return null; const x = URL.createObjectURL(f); urls.push(x); return x; };
  const audio = pick("audio");
  const mids = all("midi"), stem = (f) => f.name.replace(/\.[a-z0-9]+$/i, "");
  // A Vane take's files are take.mid and take.wav: no name there, so the player names it from the MIDI
  // (its sequence name) and the reader can rename it under Details. Other file names are the name.
  const generic = (n) => /^(take|audio|untitled|midi|recording|bounce|wet|dry)\b/i.test(n);
  const named = [stem(midi), audio && stem(audio)].find((n) => n && !generic(n));
  VanePlayer.mount(document.getElementById("player"), {
    title: mids.length > 1 ? mids.map(stem).join(" + ") : named, midi: u(midi), audio: u(audio), screen: u(pick("screen")), input: u(pick("input")),
    parts: mids.length > 1 ? mids.map((f) => ({ name: stem(f), midi: u(f) })) : undefined,
    audioType: audio?.type, headingLevel: 2, indexHref: "./", suiteHref: "../",
  });
}
for (const id of ["midi", "audio", "screen", "input"]) document.getElementById(id).addEventListener("change", load);
