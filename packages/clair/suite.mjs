// SPDX-License-Identifier: CC0-1.0
// The suite's way into Clair: notes as the pieces hold them, turned into Clair's MIDI events, played
// live on an AudioContext or rendered offline. Consort's preview, the Take Player's sketch and
// MIDIcurator's preview all go through here (packages/clair/README.md).
//
// A note: { t, end } in seconds, n (a MIDI note number, fractional for a pitch between keys), vel
// (1..127), and optionally cents (away from n), bend [{t, v}] in semitones, press [{t, v}] and slide
// [{t, v}] from 0 to 1, pan (-1..1) and level (1 = as played). Each note gets an MPE member channel
// of its own while it sounds, so its bend, pressure and slide stay its own; with more than 15
// overlapping notes, the next ones go to another group (another Clair), as Clair's Consort adapter did.
import { createClair, bank } from './clair.mjs'
export { createClair, bank } from './clair.mjs'

const RANGE = 48   // Clair's member channels bend ±48 semitones until an RPN says otherwise

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v)))
const bendBytes = (semis) => { const b = clamp(8192 + 8192 * semis / RANGE, 0, 16383); return [b & 127, b >> 7] }
/** The value in force at time t in a list of {t, v} points (the first point before it starts). */
const valueAt = (list, t, otherwise) => {
  if (!list || !list.length) return otherwise
  let v = list[0].v
  for (const p of list) { if (p.t > t + 1e-9) break; v = p.v }
  return v
}

/** Notes → { groups: [[{time, data, pan?, level?}]], duration } (seconds from the first note's clock). */
export function clairEvents(notes) {
  const groups = [], free = []
  let duration = 0
  for (const note of [...notes].sort((a, b) => a.t - b.t)) {
    const t = Math.max(0, note.t), end = Math.max(t + 0.005, note.end)
    let slot = free.findIndex((x) => x <= t + 1e-8)
    if (slot < 0) slot = free.length
    free[slot] = end
    const c = 1 + slot % 15, q = (groups[Math.floor(slot / 15)] ??= [])
    const key = clamp(note.n, 0, 127), extra = note.n - key + (note.cents ?? 0) / 100
    const put = (time, ...data) => q.push({ time, data })
    const at = (time) => {
      put(time, 0xe0 + c, ...bendBytes(extra + valueAt(note.bend, time, 0)))
      put(time, 0xb0 + c, 74, clamp(valueAt(note.slide, time, 0.5) * 127, 0, 127))
      put(time, 0xd0 + c, clamp(valueAt(note.press, time, 0) * 127, 0, 127))
    }
    at(t)
    q.push({ time: t, data: [0x90 + c, key, clamp(note.vel ?? 96, 1, 127)], pan: note.pan, level: note.level ?? 1 })
    // Every later point of any curve, until the note ends.
    const times = new Set()
    for (const list of [note.bend, note.press, note.slide]) for (const p of list || []) if (p.t > t && p.t < end) times.add(p.t)
    for (const time of [...times].sort((a, b) => a - b)) at(time)
    put(end, 0x80 + c, key, 64)
    duration = Math.max(duration, end)
  }
  for (const q of groups) q.sort((a, b) => a.time - b.time)   // stable: a channel's bend still comes before its note
  return { groups, duration }
}

/** Global breath (CC2), [{t, v}] with v from 0 to 127, as events for every group. */
export function breathEvents(points) {
  return (points || []).map((p) => ({ time: Math.max(0, p.t), data: [0xb0, 2, clamp(p.v, 0, 127)] }))
}

/**
 * Play notes on a live AudioContext from `when` (its clock; default: a moment from now).
 * Resolves to { stop(), done } once Clair is ready; rejects where the browser has no AudioWorklet,
 * so the caller can fall back to its own voice.
 */
export async function playClair(ac, notes, { patch = bank.Clearwater, when, breath, destination = ac.destination, gain = 1 } = {}) {
  const { groups, duration } = clairEvents(notes)
  const asked = when ?? ac.currentTime + 0.06
  const voices = await Promise.all(groups.map(() => createClair(ac, { patch })))
  const out = ac.createGain(); out.gain.value = gain; out.connect(destination)
  const start = Math.max(asked, ac.currentTime + 0.005)
  const extra = breathEvents(breath)
  voices.forEach((v, i) => { v.node.connect(out); v.schedule([...groups[i], ...extra].sort((a, b) => a.time - b.time), start) })
  let ended = false, timer = 0, resolve
  const done = new Promise((r) => { resolve = r })
  const stop = () => {
    if (ended) return
    ended = true; clearTimeout(timer)
    for (const v of voices) v.dispose()
    out.disconnect(); resolve()
  }
  timer = setTimeout(stop, (start - ac.currentTime + duration + (patch.release ?? 0.4) + 0.4) * 1000)
  return { stop, done, start }
}

/**
 * Render notes offline: an AudioBuffer of `channels` channels (1: a mono mix), `tail` seconds after
 * the last note. `also(ctx, out)` may add other sounds (drums) to the same render.
 * Rejects where OfflineAudioContext has no AudioWorklet.
 */
export async function renderClair(notes, { patch = bank.Clearwater, sampleRate = 44100, channels = 1, tail = 1.5, length, breath, gain = 1, also } = {}) {
  const { groups, duration } = clairEvents(notes)
  const seconds = length ?? duration + tail
  const ctx = new OfflineAudioContext(channels, Math.max(1, Math.ceil(sampleRate * seconds)), sampleRate)
  const out = ctx.createGain(); out.gain.value = gain; out.connect(ctx.destination)
  const voices = await Promise.all(groups.map(() => createClair(ctx, { patch })))
  const extra = breathEvents(breath)
  voices.forEach((v, i) => { v.node.connect(out); v.schedule([...groups[i], ...extra].sort((a, b) => a.time - b.time), 0) })
  if (also) await also(ctx, ctx.destination)
  return ctx.startRendering()
}

/** The six sounds, in the kit's order, for a menu. */
export const sounds = Object.keys(bank)
