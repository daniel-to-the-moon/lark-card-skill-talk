/* render.js — page-side helpers driven by render.py over Marionette:
   stills / contact sheets for review, and offline encoding with WebCodecs. */
'use strict';
const RenderPage = (() => {
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const errors = []; window.addEventListener('error', e => errors.push(String(e.message) + ' @' + e.lineno)); window.addEventListener('unhandledrejection', e => errors.push('rej ' + (e.reason && e.reason.stack || e.reason)));
  let ready = null; const init = () => ready || (ready = Film.init());
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  async function still(t, q) { await init(); await Film.frame(ctx, t); return cv.toDataURL('image/jpeg', q || 0.9).split(',')[1]; }
  async function sheet(times, cols, w, noBlur) { await init(); const h = Math.round(w * 9 / 16), rows = Math.ceil(times.length / cols);
    const s = document.createElement('canvas'); s.width = cols * w; s.height = rows * h; const x = s.getContext('2d'); x.imageSmoothingQuality = 'high';
    for (let i = 0; i < times.length; i++) { await Film.frame(ctx, times[i], noBlur ? 1 : 8); const px = (i % cols) * w, py = Math.floor(i / cols) * h; x.drawImage(cv, px, py, w, h);
      x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(px, py, 74, 22); x.fillStyle = '#fff'; x.font = '15px sans-serif'; x.fillText(times[i].toFixed(2), px + 6, py + 16); }
    return s.toDataURL('image/jpeg', 0.85).split(',')[1]; }

  // storyboard sheet: full-quality key frames with a caption strip under each
  async function board(items, cols, w) { await init(); const h = Math.round(w * 9 / 16), cap = 54, rows = Math.ceil(items.length / cols);
    const s = document.createElement('canvas'); s.width = cols * w + (cols + 1) * 16; s.height = rows * (h + cap + 16) + 16; const x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#101010'; x.fillRect(0, 0, s.width, s.height);
    for (let i = 0; i < items.length; i++) { await Film.frame(ctx, items[i].t); const px = 16 + (i % cols) * (w + 16), py = 16 + Math.floor(i / cols) * (h + cap + 16); x.drawImage(cv, px, py, w, h);
      x.fillStyle = '#F4F1EA'; x.textBaseline = 'middle'; x.font = '700 24px "Noto Sans CJK SC",sans-serif'; x.fillText(items[i].label, px + 2, py + h + 28); x.font = '400 20px "Nimbus Sans",sans-serif'; x.textAlign = 'right'; x.fillStyle = '#A8A49C'; x.fillText(items[i].time, px + w - 2, py + h + 28); x.textAlign = 'left'; }
    return s.toDataURL('image/jpeg', 0.92).split(',')[1]; }

  /* video: frames f0..f1-1 through one encoder; chunks are drained by the driver while it runs */
  const job = { out: [], done: true, frame: 0, err: null, desc: null };
  function encode(f0, f1, cfg, fps, maxBlur) { fps = fps || Film.FPS;
    let src = cv, sx = null; if (cfg.width !== cv.width) { src = document.createElement('canvas'); src.width = cfg.width; src.height = cfg.height; sx = src.getContext('2d'); sx.imageSmoothingQuality = 'high'; }
    Object.assign(job, { out: [], done: false, frame: f0, err: null, desc: null });
    (async () => { await init();
      const enc = new VideoEncoder({ output: (c, meta) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); if (meta && meta.decoderConfig && meta.decoderConfig.description) { const d = meta.decoderConfig.description; job.desc = b64(new Uint8Array(d.buffer || d, d.byteOffset || 0, d.byteLength)); }
          job.out.push([c.timestamp, c.type === 'key' ? 1 : 0, b64(b)]); }, error: e => { job.err = String(e); } });
      enc.configure(cfg);
      for (let f = f0; f < f1 && !job.err; f++) { await Film.frame(ctx, f / fps, maxBlur); if (sx) sx.drawImage(cv, 0, 0, src.width, src.height);
        const vf = new VideoFrame(src, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(vf, { keyFrame: (f - f0) % 60 === 0 }); vf.close(); job.frame = f + 1;
        while (enc.encodeQueueSize > 2 || job.out.length > 40) await new Promise(r => setTimeout(r, 4)); }
      await enc.flush(); enc.close(); job.done = true; })().catch(e => { job.err = String(e && e.stack || e); job.done = true; });
    return true; }
  const take = () => { const o = job.out; job.out = []; return { chunks: o, done: job.done, frame: job.frame, err: job.err, desc: job.desc }; };

  /* audio: synthesize once; hand out 16-bit PCM (for an MP3 encoder on the python side) or Opus packets */
  let score = null; const getScore = async () => { await init(); return score || (score = Score.make(Film.cues())); };
  async function pcm(i0, len) { const s = await getScore(); len = Math.max(0, Math.min(len, s.L.length - i0)); const o = new Int16Array(len * 2); for (let i = 0; i < len; i++) { o[i * 2] = Math.round(s.L[i0 + i] * 32767); o[i * 2 + 1] = Math.round(s.R[i0 + i] * 32767); } return { total: s.L.length, peak: s.peak, data: b64(new Uint8Array(o.buffer)) }; }
  async function audio() { const s = await getScore(), n = s.L.length; const cues = Film.cues(); const packets = []; let err = null, desc = null;
    const enc = new AudioEncoder({ output: (c, meta) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); if (meta && meta.decoderConfig && meta.decoderConfig.description) { const d = meta.decoderConfig.description; desc = b64(new Uint8Array(d.buffer || d, d.byteOffset || 0, d.byteLength)); } packets.push([c.timestamp, c.duration, b64(b)]); }, error: e => { err = String(e); } });
    enc.configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 });
    const B = 48000; for (let i = 0; i < n; i += B) { const len = Math.min(B, n - i), d = new Float32Array(len * 2); d.set(s.L.subarray(i, i + len), 0); d.set(s.R.subarray(i, i + len), len);
      const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: len, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / 48000), data: d }); enc.encode(ad); ad.close(); }
    await enc.flush(); enc.close();
    const rms = []; for (let sec = 0; sec * 48000 < n; sec++) { let a = 0, c = 0; for (let i = sec * 48000; i < Math.min(n, (sec + 1) * 48000); i++) { a += s.L[i] * s.L[i]; c++; } rms.push(+Math.sqrt(a / c).toFixed(3)); }
    return { packets, err, desc, peak: s.peak, rms, samples: n, cues }; }
  /* preview frames: the frame at t as WebP at several sizes/qualities; null when it equals the previous frame */
  let pv = null;
  async function preview(t, variants, first) { await init(); await Film.frame(ctx, t);
    const blob64 = (c, q) => new Promise(r => c.toBlob(async bl => r(b64(new Uint8Array(await bl.arrayBuffer()))), 'image/webp', q));
    if (!pv || first) pv = { cs: {}, last: null };
    const out = []; let same = null;
    for (const [w, h, q] of variants) { const key = w + 'x' + h; let c = pv.cs[key];
      if (!c) { c = pv.cs[key] = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d', { alpha: false, willReadFrequently: true }); c.x.imageSmoothingQuality = 'high'; c.t = -1; }
      if (c.t !== t) { // two-step downscale keeps fine lines from shimmering
        if (!pv.half) { pv.half = document.createElement('canvas'); pv.half.width = 960; pv.half.height = 540; pv.hx = pv.half.getContext('2d', { alpha: false }); pv.hx.imageSmoothingQuality = 'high'; }
        if (pv.ht !== t) { pv.hx.drawImage(cv, 0, 0, 960, 540); pv.ht = t; }
        c.x.drawImage(pv.half, 0, 0, w, h); c.t = t; }
      if (same === null) { const d = c.x.getImageData(0, 0, w, h).data; let eq = !!pv.last && pv.last.length === d.length; if (eq) for (let i = 0; i < d.length; i += 4) if (d[i] !== pv.last[i] || d[i + 1] !== pv.last[i + 1] || d[i + 2] !== pv.last[i + 2]) { eq = false; break; } pv.last = d; same = eq; if (same) return null; }
      out.push(await blob64(c, q)); }
    return out; }
  return { init, still, sheet, board, encode, take, audio, pcm, preview, errors, cv, ctx };
})();
window.RenderPage = RenderPage;
window.Film = Film;
