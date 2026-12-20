/* audio.js — original synthesized soundtrack, generated sample by sample from the film's own cue times.
   No samples, no downloads. Deterministic. */
'use strict';
const Score = (() => {
  const SR = 48000;
  function make(c) {
    const T = c.T, n = Math.ceil(T.total * SR), L = new Float32Array(n), R = new Float32Array(n);
    let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const add = (buf, i, v) => { if (i >= 0 && i < n) buf[i] += v; };
    // plucked tone: a few decaying partials
    function pluck(t, midi, gain, dur, pan, bright) { const f = hz(midi), i0 = Math.round(t * SR), len = Math.round(dur * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
      for (let i = 0; i < len; i++) { const x = i / SR, a = Math.min(1, x / 0.004) * Math.exp(-x * 5 / dur); const v = a * (Math.sin(2 * Math.PI * f * x) + (bright || 0.3) * Math.exp(-x * 9) * Math.sin(4 * Math.PI * f * x) + 0.12 * Math.exp(-x * 14) * Math.sin(6 * Math.PI * f * x)); add(L, i0 + i, v * gl); add(R, i0 + i, v * gr); } }
    // soft pad chord with slow attack/release
    function pad(t0, t1, notes, gain, att, rel) { const i0 = Math.round(t0 * SR), len = Math.round((t1 - t0) * SR);
      notes.forEach((m, k) => { const f = hz(m), det = 1 + 0.0015 * (k % 2 ? 1 : -1); for (let i = 0; i < len; i++) { const x = i / SR, d = (t1 - t0) - x; const a = Math.min(1, x / att) * Math.min(1, d / rel); const e = a * a * (3 - 2 * a) * gain / notes.length; const trem = 1 + 0.08 * Math.sin(2 * Math.PI * 0.21 * x + k);
          add(L, i0 + i, e * trem * (Math.sin(2 * Math.PI * f * x) + 0.25 * Math.sin(2 * Math.PI * f * 2 * x + 1))); add(R, i0 + i, e * trem * (Math.sin(2 * Math.PI * f * det * x + 0.7) + 0.25 * Math.sin(2 * Math.PI * f * det * 2 * x))); } }); }
    // low hit: pitch-dropping sine + short noise
    function boom(t, gain, f0, dur) { const i0 = Math.round(t * SR), len = Math.round(dur * SR); let ph = 0; for (let i = 0; i < len; i++) { const x = i / SR, f = f0 * (0.45 + 0.55 * Math.exp(-x * 9)); ph += 2 * Math.PI * f / SR; const v = gain * Math.exp(-x * 4.2 / dur) * Math.sin(ph) + (x < 0.03 ? gain * 0.25 * rnd() * (1 - x / 0.03) : 0); add(L, i0 + i, v); add(R, i0 + i, v); } }
    // tick: tiny filtered click
    function tick(t, gain, f, pan) { const i0 = Math.round(t * SR), len = Math.round(0.05 * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < len; i++) { const x = i / SR, v = Math.exp(-x * 120) * (Math.sin(2 * Math.PI * f * x) * 0.8 + rnd() * 0.25 * Math.exp(-x * 300)); add(L, i0 + i, v * gl); add(R, i0 + i, v * gr); } }
    // airy noise swell (one-pole filtered)
    function swell(t0, t1, gain, shape) { const i0 = Math.round(t0 * SR), len = Math.round((t1 - t0) * SR); let lp = 0, lp2 = 0; for (let i = 0; i < len; i++) { const k = i / len, e = shape(k), cut = 0.02 + 0.25 * k * k; lp += cut * (rnd() - lp); lp2 += cut * (lp - lp2); const v = lp2 * e * gain * 3; add(L, i0 + i, v); add(R, i0 + i + 211, v); } }
    const PENT = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88]; // A minor pentatonic
    /* opening */
    pad(0.3, T.reveal + 0.6, [45, 52, 57], 0.10, 1.6, 1.4);
    c.open.forEach((o, k) => { if (k === 0) { boom(o[0], 0.5, 82, 1.6); pluck(o[0], 57, 0.16, 2.6, 0, 0.5); } else { tick(o[0], 0.22, 1800 + k * 260, k % 2 ? 0.4 : -0.4); pluck(o[0], PENT[k + 2], 0.13, 0.9, k % 2 ? 0.3 : -0.3); } });
    boom(c.open[c.open.length - 1][0], 0.34, 70, 1.2);
    /* reveal: swell that lands when the board is whole */
    swell(T.reveal, T.wide - 0.25, 0.20, k => k * k * (1 - Math.pow(k, 12)));
    pad(T.reveal + 0.3, T.wide + 0.4, [45, 52, 60, 64], 0.13, 3.2, 0.8);
    boom(T.wide - 0.2, 0.42, 62, 1.8); pad(T.wide - 0.2, T.corner + 1.0, [45, 57, 60, 64, 67], 0.12, 0.5, 2.0);
    /* middle: one chord per close-up, a pluck for every theme change */
    pad(T.corner + 0.6, T.color + 1.0, [41, 53, 57, 60, 64], 0.11, 1.4, 1.8);
    pad(T.color + 0.6, T.art + 1.0, [43, 55, 59, 62, 67], 0.11, 1.4, 1.8);
    pad(T.art + 0.6, T.inter + 1.0, [45, 57, 60, 64, 69], 0.11, 1.4, 1.8);
    pad(T.inter + 0.6, T.run + 0.5, [41, 53, 57, 60, 65], 0.10, 1.4, 1.5);
    let step = 0;
    for (const e of c.ev) { if (e.run) continue; const m = PENT[3 + (step * 2) % 7]; step++; pluck(e.t, m, e.kind === 'morph' ? 0.13 : 0.16, 1.6, (step % 2 ? 0.25 : -0.25)); pluck(e.t + 0.012, m - 12, 0.07, 1.2, 0); if (e.chip) tick(e.t, 0.2, 2400, 0); }
    for (const t of c.clicks) tick(t, 0.26, 2100, 0.1); for (const t of c.hovers) tick(t, 0.08, 3200, 0.3);
    /* the run: a climbing line, one note per theme, over a rising swell */
    const run = c.ev.filter(e => e.run); swell(T.run + 1.5, T.wall, 0.26, k => Math.pow(k, 2.4));
    pad(T.run, T.wall + 0.1, [45, 52, 57, 64], 0.11, 3.0, 0.15);
    run.forEach((e, k) => { const m = PENT[k % 5 + Math.floor(k / 6)] + (k > 23 ? 12 : 0); pluck(e.t, m, 0.10 + 0.07 * k / run.length, 0.5 + 0.5 * (1 - k / run.length), ((k % 4) - 1.5) / 3, 0.45); if (k % 2 === 0) tick(e.t, 0.05 + 0.08 * k / run.length, 4200, 0); });
    /* the wall: a hit, then stillness */
    boom(T.wall, 0.6, 58, 2.6); pluck(T.wall, 45, 0.2, 3.5, 0, 0.5); pad(T.wall, T.end + 0.5, [45, 57, 64], 0.07, 0.4, 1.8);
    /* end card */
    pad(T.end + 0.3, T.total - 0.05, [45, 52, 57, 60, 64, 69], 0.14, 0.7, 2.6); pluck(T.end + 0.35, 69, 0.15, 3.0, 0.15); pluck(T.end + 0.35, 57, 0.14, 3.2, -0.15); pluck(T.end + 0.9, 76, 0.08, 2.4, 0);
    /* light stereo echo, soft limiter, fades */
    const d1 = Math.round(0.19 * SR), d2 = Math.round(0.31 * SR); for (let i = d2; i < n; i++) { L[i] += 0.22 * R[i - d1] + 0.1 * L[i - d2]; R[i] += 0.22 * L[i - d1] + 0.1 * R[i - d2]; }
    let peak = 0; for (let i = 0; i < n; i++) { const f = Math.min(1, i / (0.02 * SR), (n - i) / (0.7 * SR)); L[i] = Math.tanh(L[i] * 1.5) * 0.8 * f; R[i] = Math.tanh(R[i] * 1.5) * 0.8 * f; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
    return { L, R, peak, SR };
  }
  return { make, SR };
})();
