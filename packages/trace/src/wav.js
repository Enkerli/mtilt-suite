// SPDX-License-Identifier: CC0-1.0
/**
 * WAV in and out, with no dependencies: the one audio file every piece of the
 * suite writes (takes keep their sound as WAV, LIBRARY_SPEC §8).
 *
 * readWav takes 8, 16, 24 and 32-bit PCM and 32 or 64-bit float, any number of
 * channels, and gives back one Float32Array per channel between -1 and 1.
 * writeWav writes 16-bit PCM (the default) or 32-bit float.
 */

/** @param {Uint8Array} bytes */
export function readWav(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (at) => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);
  if (bytes.length < 12 || tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("not a WAV file (no RIFF/WAVE header)");
  let at = 12, fmt = null, data = null;
  while (at + 8 <= bytes.length) {
    const id = tag(at), size = v.getUint32(at + 4, true), body = at + 8;
    if (id === "fmt ") {
      let format = v.getUint16(body, true);
      const channels = v.getUint16(body + 2, true), sampleRate = v.getUint32(body + 4, true), bits = v.getUint16(body + 14, true);
      if (format === 0xfffe && size >= 26) format = v.getUint16(body + 24, true); // WAVE_FORMAT_EXTENSIBLE: the sub-format's first two bytes
      fmt = { format, channels, sampleRate, bits };
    } else if (id === "data") {
      data = { at: body, size: Math.min(size, bytes.length - body) };
    }
    at = body + size + (size & 1);
  }
  if (!fmt || !data) throw new Error("WAV file without fmt or data chunk");
  const { format, channels, sampleRate, bits } = fmt;
  const step = bits / 8, frames = Math.floor(data.size / (step * channels));
  const out = Array.from({ length: channels }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      const p = data.at + (i * channels + c) * step;
      let x;
      if (format === 3) x = bits === 64 ? v.getFloat64(p, true) : v.getFloat32(p, true);
      else if (bits === 8) x = (bytes[p] - 128) / 128;
      else if (bits === 16) x = v.getInt16(p, true) / 32768;
      else if (bits === 24) x = (((bytes[p + 2] << 24) | (bytes[p + 1] << 16) | (bytes[p] << 8)) >> 8) / 8388608;
      else if (bits === 32) x = v.getInt32(p, true) / 2147483648;
      else throw new Error(`unsupported WAV: ${bits}-bit, format ${format}`);
      out[c][i] = x;
    }
  }
  return { sampleRate, channels: out };
}

/** One channel from many: the mean, which is what the analysis listens to. */
export function mixDown(channels) {
  if (channels.length === 1) return channels[0];
  const n = channels[0].length, out = new Float32Array(n);
  for (const ch of channels) for (let i = 0; i < n; i++) out[i] += ch[i] / channels.length;
  return out;
}

/**
 * @param {Float32Array | Float32Array[]} samples one channel, or one array per channel
 * @param {number} sampleRate
 * @param {{ float?: boolean }} [opts]
 */
export function writeWav(samples, sampleRate, { float = false } = {}) {
  const chans = Array.isArray(samples) ? samples : [samples];
  const channels = chans.length, frames = chans[0].length, bits = float ? 32 : 16, step = bits / 8;
  const size = frames * channels * step, bytes = new Uint8Array(44 + size), v = new DataView(bytes.buffer);
  const put = (at, s) => { for (let i = 0; i < 4; i++) bytes[at + i] = s.charCodeAt(i); };
  put(0, "RIFF"); v.setUint32(4, 36 + size, true); put(8, "WAVE");
  put(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, float ? 3 : 1, true); v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * channels * step, true);
  v.setUint16(32, channels * step, true); v.setUint16(34, bits, true);
  put(36, "data"); v.setUint32(40, size, true);
  let p = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++, p += step) {
      const x = chans[c][i];
      if (float) v.setFloat32(p, x, true);
      else v.setInt16(p, Math.max(-32768, Math.min(32767, Math.round(x * 32767))), true);
    }
  }
  return bytes;
}
