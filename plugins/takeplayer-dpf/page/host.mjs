// The take through the host: the player's sounds and MIDI go to the plugin (core/HostPlayback.hpp), which
// plays them on the host's output and MIDI out, on the host's clock and, unless the musicker says otherwise, at
// the host's tempo. The page stays the one deciding what is played (the sounds heard, where each begins, the
// timing, the parts shown): player.js's hostFeed() is that, and its "vp-feed" event says it changed. The page's
// own sound goes quiet; its clock keeps running for the cursor, and while the host's transport runs the cursor
// follows the host instead.
//
// Messages (core/HostPlayback.hpp): takePlayerHostLoad (the sounds, as WAVs) and takePlayerHostUpdate (the same
// sounds, with what changed: the MIDI, the timing, which are heard), Play / Stop / Seek / Loop / Follow / Tempo,
// and back takePlayerHostLoaded and takePlayerHostState { playing, at, following, tempo, rate }.
import { bytesToB64 } from "./shell.mjs";

/** "RIFF....WAVE": the shell reads WAVs; anything else is decoded here first. */
export const isWav = (u8) => u8.length >= 12 && String.fromCharCode(...u8.subarray(0, 4)) === "RIFF" && String.fromCharCode(...u8.subarray(8, 12)) === "WAVE";

/** A decoded sound (an AudioBuffer, or anything with numberOfChannels, sampleRate, getChannelData) as a 16-bit stereo WAV. */
export function wavOf(buf) {
  const n = buf.length, rate = buf.sampleRate, L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
  const out = new DataView(new ArrayBuffer(44 + n * 4));
  const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); out.setUint32(4, 36 + n * 4, true); str(8, "WAVEfmt "); out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, rate, true); out.setUint32(28, rate * 4, true);
  out.setUint16(32, 4, true); out.setUint16(34, 16, true); str(36, "data"); out.setUint32(40, n * 4, true);
  const s16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0, o = 44; i < n; i++, o += 4) { out.setInt16(o, s16(L[i]), true); out.setInt16(o + 2, s16(R[i]), true); }
  return new Uint8Array(out.buffer);
}

/** At most this many sounds go to the host at once (core/HostPlayback.hpp's kMaxSounds). */
export const MAX_SOUNDS = 16;

/** What the host is getting, in words: "Rendered sound, Alto's own sound and the voice input". */
function listOf(names) {
  return names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/**
 * Connects the player on `root` to the shell. getPlayer() is the player mounted now (it changes with each
 * take); box is the "through the host" checkbox, tempoBox the "follow the host's tempo" one; say(text) tells the
 * musicker what is happening.
 */
export function connectHost({ shell, root, getPlayer, box, tempoBox = null, say, store = globalThis.localStorage, decode = defaultDecode }) {
  const read = (k) => { try { return store?.getItem(k); } catch { return null; } };
  const keep = (k, v) => { try { store?.setItem(k, v); } catch {} };
  let on = read("tp-host") !== "off", tempo = read("tp-host-tempo") !== "off";
  box.checked = on;
  if (tempoBox) tempoBox.checked = tempo;
  const wired = new WeakSet(), wavs = new WeakMap(), ids = new WeakMap();
  let following = false, sentKey = "", soundsKey = "", pending = 0, quietly = false, nextId = 1;
  const idOf = (bytes) => { if (!ids.has(bytes)) ids.set(bytes, nextId++); return ids.get(bytes); };

  async function wavB64(bytes) {
    if (wavs.has(bytes)) return wavs.get(bytes);
    const u8 = new Uint8Array(bytes);
    const out = bytesToB64(isWav(u8) ? u8 : wavOf(await decode(bytes)));
    wavs.set(bytes, out);
    return out;
  }

  async function feed() {
    const api = getPlayer();
    if (!api?.hostFeed) return;
    wire(api);
    if (!on) return;
    const f = api.hostFeed(), ask = ++pending;
    const all = f.sounds || (f.sound ? [{ ...f.sound, on: true }] : []);   // (a player from before sent one sound)
    const sounds = all.slice(0, MAX_SOUNDS);
    const body = { length: f.length, events: f.events || [], setup: f.setup || [], tempo: f.tempo || [] };
    const key = JSON.stringify([sounds.map((x) => [idOf(x.bytes), x.offset || 0, !!x.on]), body]);
    if (key === sentKey) return;
    const theseSounds = sounds.map((x) => idOf(x.bytes)).join(",");
    if (theseSounds === soundsKey && soundsKey !== "") {
      // The same sounds as last time: only what changed goes (the WAVs are the heavy part).
      shell.send("takePlayerHostUpdate", { sounds: sounds.map((x) => ({ start: x.offset || 0, on: !!x.on })), ...body });
    } else {
      const failed = [], wav = [];
      for (const x of sounds) {
        try { wav.push(await wavB64(x.bytes)); }
        catch (err) { wav.push(""); failed.push(`${x.name} (${err.message})`); }
        if (ask !== pending) return;   // a newer feed is on its way
      }
      if (failed.length) say(`The host can't play ${listOf(failed)}; the rest still goes.`);
      shell.send("takePlayerHostLoad", { sounds: sounds.map((x, i) => ({ wav: wav[i], start: x.offset || 0, on: !!x.on })), ...body });
      soundsKey = theseSounds;
    }
    sentKey = key;
    say(describe(sounds, all.length - sounds.length, body));
  }

  // What goes to the host, in a sentence.
  function describe(sounds, left, body) {
    const heard = sounds.filter((x) => x.on), notes = body.events.some((e) => (e[1] & 0xf0) === 0x90);
    const expressive = body.events.some((e) => [0xa0, 0xd0, 0xe0].includes(e[1] & 0xf0)) ? " (with their bends and pressure)" : "";
    const sketch = heard.find((x) => x.sketch);
    const parts = [];
    if (heard.length) parts.push(listOf(heard.map((x) => (x.sketch ? "the sketch synth's sound (a plain stand-in: this take has no recorded sound)" : x.name))));
    if (notes) parts.push(`the notes${expressive} on MIDI out${sketch ? ", for a synth after the Take Player" : ""}`);
    const over = left > 0 ? ` ${left} more sound${left === 1 ? "" : "s"} left out: the host takes ${MAX_SOUNDS} at most.` : "";
    const time = tempo && body.tempo.length ? " At the host's tempo while its transport runs." : tempo && !body.tempo.length && heard.length ? " This take has no tempo to follow (no MIDI), so it plays at its own speed." : "";
    return parts.length ? `Through the host: ${listOf(parts)}.${time}${over}` : "Through the host: this take has nothing to play.";
  }

  // The page's transport becomes the plugin's own clock (used while the host is stopped).
  function wire(api) {
    api.setOutside?.(on);
    if (wired.has(api)) return;
    wired.add(api);
    const send = (id, p = {}) => { if (on && !quietly && getPlayer() === api) shell.send(id, p); };
    api.audio.addEventListener("play", () => { send("takePlayerHostLoop", { on: !!api.loopBox?.checked }); send("takePlayerHostPlay", { from: api.now() }); });
    api.audio.addEventListener("pause", () => send("takePlayerHostStop"));
    api.audio.addEventListener("seeked", () => send("takePlayerHostSeek", { to: api.now() }));
    api.loopBox?.addEventListener("change", () => send("takePlayerHostLoop", { on: api.loopBox.checked }));
  }

  shell.on("takePlayerHostLoaded", (p) => {
    if (p && p.ok === false && p.again) { sentKey = soundsKey = ""; feed(); return; }   // it wanted the sounds again
    if (p && p.ok === false) say(`The host couldn't take this take: ${p.error}.`);
  });
  shell.on("takePlayerHostState", (p) => {
    const api = getPlayer();
    if (!api || !on || !p) return;
    if (p.following) {
      if (!following) {   // the host started: the page's own clock steps aside
        following = true;
        quietly = true; if (!api.audio.paused) api.audio.pause(); quietly = false;
        say(p.tempo ? "Following the host's transport and tempo: the take's first beat is at the host's first beat."
          : "Following the host's transport: the take starts where the host's timeline starts, at its own tempo.");
      }
      api.showAt(p.at);
    } else if (following) {   // the host stopped: the page picks up where the host left the take
      following = false;
      api.showAt(null);
      quietly = true; api.at?.(p.at); quietly = false;
      say("The host stopped. Play here plays the take through the host on its own, at its own tempo.");
    }
  });

  box.addEventListener("change", () => {
    on = box.checked;
    keep("tp-host", on ? "on" : "off");
    const api = getPlayer();
    shell.send("takePlayerHostFollow", { on });
    if (!on) {
      shell.send("takePlayerHostStop");
      following = false;
      api?.showAt?.(null);
      api?.setOutside?.(false);
      say("Through this computer's output, as in a browser: the host doesn't hear the take.");
    } else {
      sentKey = soundsKey = "";
      api?.setOutside?.(true);
      feed();
    }
  });
  tempoBox?.addEventListener("change", () => {
    tempo = tempoBox.checked;
    keep("tp-host-tempo", tempo ? "on" : "off");
    shell.send("takePlayerHostTempo", { on: tempo });
    say(tempo ? "At the host's tempo while its transport runs: the sound is stretched, its pitch kept." : "At the take's own tempo, from the start of the host's timeline.");
  });
  shell.send("takePlayerHostFollow", { on });
  shell.send("takePlayerHostTempo", { on: tempo });

  root.addEventListener("vp-feed", () => { clearTimeout(feed.timer); feed.timer = setTimeout(feed, 150); });
  return { feed, get on() { return on; }, get tempo() { return tempo; } };
}

async function defaultDecode(bytes) {
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  const ctx = new Ctx();
  try { return await new Promise((ok, no) => ctx.decodeAudioData(bytes.slice(0), ok, no)); }
  finally { ctx.close?.(); }
}
