// SPDX-License-Identifier: CC0-1.0
/**
 * A very small neural network, written out in full so it can be read: a few
 * layers of weighted sums with tanh between them, trained with Adam on a
 * mean squared error that skips values that weren't measured (a harmonic
 * above the top of the spectrum, a band with nothing in it).
 *
 * No library, no GPU: a network of a few thousand numbers trains in seconds
 * in Node or a browser, and runs inside the voice every 64 samples.
 */
import { seeded } from "./dsp.js";

/** A new network: sizes like [6, 48, 48, 49]. Weights start small and seeded, so training replays exactly. */
export function makeNet(sizes, seed = 7) {
  const rnd = seeded(seed);
  const layers = [];
  for (let l = 0; l + 1 < sizes.length; l++) {
    const nIn = sizes[l], nOut = sizes[l + 1], scale = Math.sqrt(1 / nIn);
    const w = new Float64Array(nIn * nOut), b = new Float64Array(nOut);
    for (let i = 0; i < w.length; i++) w[i] = (rnd() * 2 - 1) * scale * 1.7;
    layers.push({ nIn, nOut, w, b });
  }
  return { sizes: [...sizes], layers };
}

/** Run the network on one input. Returns the output (a new Float64Array). Hidden layers use tanh; the last is linear. */
export function forward(net, x, keep = null) {
  let a = Float64Array.from(x);
  if (keep) keep.push(a);
  net.layers.forEach((L, li) => {
    const out = new Float64Array(L.nOut);
    for (let o = 0; o < L.nOut; o++) {
      let s = L.b[o];
      const row = o * L.nIn;
      for (let i = 0; i < L.nIn; i++) s += L.w[row + i] * a[i];
      out[o] = li < net.layers.length - 1 ? Math.tanh(s) : s;
    }
    a = out;
    if (keep) keep.push(a);
  });
  return a;
}

/**
 * Train on examples [{ x, y, mask?, weight? }] (mask: 1 where y was measured). Adam, mini-batches.
 * Returns the loss after each epoch.
 */
export function train(net, examples, { epochs = 30, batch = 64, rate = 0.003, seed = 11, onEpoch = null } = {}) {
  const rnd = seeded(seed);
  const m = net.layers.map((L) => ({ w: new Float64Array(L.w.length), b: new Float64Array(L.b.length) }));
  const v = net.layers.map((L) => ({ w: new Float64Array(L.w.length), b: new Float64Array(L.b.length) }));
  const g = net.layers.map((L) => ({ w: new Float64Array(L.w.length), b: new Float64Array(L.b.length) }));
  const order = examples.map((_, i) => i);
  const losses = [];
  let step = 0;
  const b1 = 0.9, b2 = 0.999, eps = 1e-8;
  for (let ep = 0; ep < epochs; ep++) {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let total = 0, count = 0;
    for (let s = 0; s < order.length; s += batch) {
      for (const gl of g) { gl.w.fill(0); gl.b.fill(0); }
      const end = Math.min(order.length, s + batch);
      let used = 0;
      for (let k = s; k < end; k++) {
        const ex = examples[order[k]], acts = [];
        const out = forward(net, ex.x, acts);
        const wgt = ex.weight ?? 1;
        // output error, only where measured
        let delta = new Float64Array(out.length);
        for (let o = 0; o < out.length; o++) {
          if (ex.mask && !ex.mask[o]) continue;
          const e = out[o] - ex.y[o];
          delta[o] = 2 * e * wgt; total += e * e * wgt; count++;
        }
        used++;
        for (let li = net.layers.length - 1; li >= 0; li--) {
          const L = net.layers[li], a = acts[li], G = g[li];
          const back = li > 0 ? new Float64Array(L.nIn) : null;
          for (let o = 0; o < L.nOut; o++) {
            const d = delta[o];
            if (d === 0) continue;
            G.b[o] += d;
            const row = o * L.nIn;
            for (let i = 0; i < L.nIn; i++) { G.w[row + i] += d * a[i]; if (back) back[i] += d * L.w[row + i]; }
          }
          if (back) { const h = acts[li]; for (let i = 0; i < back.length; i++) back[i] *= 1 - h[i] * h[i]; delta = back; }
        }
      }
      step++;
      const c1 = 1 - b1 ** step, c2 = 1 - b2 ** step;
      net.layers.forEach((L, li) => {
        for (const key of ["w", "b"]) {
          const P = L[key], M = m[li][key], V = v[li][key], G = g[li][key];
          for (let i = 0; i < P.length; i++) {
            const gr = G[i] / used;
            M[i] = b1 * M[i] + (1 - b1) * gr; V[i] = b2 * V[i] + (1 - b2) * gr * gr;
            P[i] -= (rate * (M[i] / c1)) / (Math.sqrt(V[i] / c2) + eps);
          }
        }
      });
    }
    losses.push(count ? total / count : 0);
    onEpoch?.(ep, losses[ep]);
  }
  return losses;
}

/** A network as plain JSON (weights rounded to 5 significant digits, about 6 bytes each). */
export function saveNet(net) {
  const r = (x) => Number(x.toPrecision(5));
  return { sizes: net.sizes, layers: net.layers.map((L) => ({ w: Array.from(L.w, r), b: Array.from(L.b, r) })) };
}
export function loadNet(json) {
  return { sizes: json.sizes, layers: json.layers.map((L, i) => ({ nIn: json.sizes[i], nOut: json.sizes[i + 1], w: Float64Array.from(L.w), b: Float64Array.from(L.b) })) };
}
export const parameterCount = (net) => net.layers.reduce((s, L) => s + L.w.length + L.b.length, 0);
