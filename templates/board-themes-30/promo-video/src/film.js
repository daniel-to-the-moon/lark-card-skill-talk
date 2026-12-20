/* film.js — the promo film. Every frame is a pure function of time t (seconds).
   Scene source: the real card JSON laid out by board.js, themes.json and art/. */
'use strict';
const Film = (() => {
  const FW = 1920, FH = 1080, FPS = 30;
  const TH = THEMES.themes, N = TH.length;
  const idx = id => TH.findIndex(t => t.id === id);
  const CJK = '"Noto Sans CJK SC","Nimbus Sans",sans-serif';
  const LAT = '"Nimbus Sans","Noto Sans CJK SC",sans-serif';
  const INK = '#F4F1EA';

  /* ---------- math ---------- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, c01 = v => clamp(v, 0, 1);
  const lerp = (a, b, k) => a + (b - a) * k;
  const eio = x => { x = c01(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const eio5 = x => { x = c01(x); return x < .5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2; };
  const eout = x => 1 - Math.pow(1 - c01(x), 3);
  const eoutx = x => { x = c01(x); return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  const ein = x => { x = c01(x); return x * x * x; };
  const smooth = x => { x = c01(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => c01((t - a) / (b - a));
  const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const css = (c, a) => 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')';
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  function hsl(c) { const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function fromHsl(h, s, l) { const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255]; }

  /* ---------- timeline ---------- */
  const T = { coverIn: 0.5, reveal: 4.7, wide: 8.7, corner: 13.7, color: 19.4, art: 25.4, inter: 30.8, strip: 37.3, run: 40.7 }; // wall/still/end/fade/total follow the run
  // theme switch events
  const EV = []; const ev = (t, id, dur, kind, extra) => EV.push(Object.assign({ t, to: typeof id === 'number' ? id : idx(id), dur, kind: kind || 'wipe' }, extra || {}));
  const wd = i => ({ sharp: 0.7, mixed: 0.9, round: 1.1 })[TH[i].pattern];
  const OPEN = [[0.5, 'night-bento', 1.0], [2.2, 'tomato-ink', 0.5], [2.75, 'swiss-lime', 0.36], [3.2, 'evergreen-points', 0.42], [3.65, 'cobalt-syllabus', 0.6]];
  ev(-10, 'cobalt-syllabus', 0.01);
  for (const [t, id] of [[9.7, 'peach-skin'], [11.1, 'olive-grove'], [12.5, 'night-bento']]) ev(t, id, wd(idx(id)));
  for (const [t, id] of [[15.9, 'swiss-lime'], [17.3, 'butter-mission']]) ev(t, id, 0.8, 'morph');
  for (const [t, id] of [[21.4, 'deep-wallet'], [22.8, 'candy-tiles'], [24.2, 'sunset-mesh']]) ev(t, id, wd(idx(id)));
  for (const [t, id] of [[27.5, 'bauhaus-toy'], [28.6, 'velvet-night'], [29.7, 'mint-leaf']]) ev(t, id, wd(idx(id)) * 0.8);
  ev(38.9, 'gym-night', 0.9, 'wipe', { chip: 1 }); ev(39.85, 'night-bento', 0.9, 'wipe', { chip: 1 });
  const RUN = []; { let t = T.run; for (let i = 1; i < N; i++) { const gap = 0.11 + 0.5 * Math.pow(1 - (i - 1) / (N - 2), 2); RUN.push({ t, i, gap }); ev(t, i, clamp(gap * 1.15, 0.16, 0.7), 'wipe', { run: 1 }); t += gap; }
    T.runEnd = t; T.wall = t + 0.6; T.still = T.wall + 3.0; T.end = T.still + 1.3; T.fade = T.end + 4.0; T.total = T.fade + 0.8; }
  EV.sort((a, b) => a.t - b.t);
  function stateAt(t) { // -> {base, layers:[{to,p,ev}], cur, curEv}
    let j = 0; while (j < EV.length && EV[j].t + EV[j].dur <= t) j++;
    // j = first not-completed; everything before it is done
    const base = EV[Math.max(0, j - 1)].to, layers = []; let cur = base, curEv = EV[Math.max(0, j - 1)];
    for (let k = j; k < EV.length && EV[k].t <= t; k++) { layers.push({ to: EV[k].to, p: c01((t - EV[k].t) / EV[k].dur), ev: EV[k] }); cur = EV[k].to; curEv = EV[k]; }
    return { base, layers, cur, curEv };
  }

  /* ---------- assets ---------- */
  const boards = []; const coverBg = []; const tiles = []; const stage = [];
  const imgs = new Map(); // themeIdx -> {cover,...}
  const KEYS = ['cover', 'megaphone', 'stats', 'progress', 'quiz'];
  async function loadTheme(i) { if (imgs.has(i)) return imgs.get(i); const o = {};
    for (const k of KEYS) { const blob = await (await fetch(ART[TH[i].id + '/' + k])).blob(); o[k] = await createImageBitmap(blob); }
    imgs.set(i, o); return o; }
  async function ensure(list) { for (const i of list) if (!imgs.has(i)) await loadTheme(i);
    if (imgs.size > 9) for (const k of [...imgs.keys()]) { if (imgs.size <= 7) break; if (!list.includes(k)) { for (const b of Object.values(imgs.get(k))) b.close(); imgs.delete(k); } } }
  const imgOf = (id, key) => { const o = imgs.get(idx(id)); return o ? o[key] : null; };
  let named, BH, shadowSprite, fall, dith, stageCv, scrimCv, stageImg, stageKey = '';
  function stageFor(c) { const key = c.map(v => Math.round(v * 4)).join(','); if (key === stageKey) return; stageKey = key; const d = stageImg.data, n = FW * FH;
    const r0 = c[0], g0 = c[1], b0 = c[2], r1 = c[3] - r0, g1 = c[4] - g0, b1 = c[5] - b0;
    for (let i = 0, j = 0; i < n; i++, j += 4) { const f = fall[i], q = dith[i]; d[j] = r0 + r1 * f + q; d[j + 1] = g0 + g1 * f + q; d[j + 2] = b0 + b1 * f + q; d[j + 3] = 255; }
    stageCv.getContext('2d').putImageData(stageImg, 0, 0);
}
  // the same stage with a soft, dithered right edge: laid over the board in the colour shot
  let scrimKey = '', scrimImg = null;
  function scrimFor() { if (scrimKey === stageKey) return; scrimKey = stageKey; if (!scrimImg) scrimImg = scrimCv.getContext('2d').createImageData(FW, FH); const d = scrimImg.data; d.set(stageImg.data);
    for (let y = 0, i = 0; y < FH; y++) for (let x = 0; x < FW; x++, i++) { const u = x <= 640 ? 0 : x >= 980 ? 1 : (x - 640) / 340; d[i * 4 + 3] = x <= 640 ? 255 : (1 - u * u * (3 - 2 * u)) * 255 + dith[i] * 1.5; }
    scrimCv.getContext('2d').putImageData(scrimImg, 0, 0); }
  const TILE = 0.42;
  async function init(progress) {
    const probe = document.createElement('canvas'); probe.width = probe.height = 4; const pc = probe.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < N; i++) {
      boards[i] = Board.build(CARDS[TH[i].id], TH[i]);
      const im = await loadTheme(i);
      pc.drawImage(im.cover, 6, 6, 4, 4, 0, 0, 4, 4); const d = pc.getImageData(1, 1, 1, 1).data; coverBg[i] = [d[0], d[1], d[2]];
      const c = document.createElement('canvas'); c.width = Math.round(1000 * TILE); c.height = Math.round(boards[i].h * TILE); const x = c.getContext('2d');
      x.scale(TILE, TILE); Board.paint(x, boards[i], null, 0, { img: imgOf }); tiles[i] = c;
      const [h, s] = hsl(coverBg[i]); stage[i] = fromHsl(h, Math.min(s, 0.6) * 0.5, 0.036).concat(fromHsl(h, Math.min(s, 0.75) * 0.8, lum(boards[i].bg) < 0.035 ? 0.27 : 0.21)); // [base rgb, light rgb]
      await ensure([i]); if (progress) progress(i);
    }
    named = boards[0].named; BH = boards[0].h;
    // soft shadow sprite for the board
    shadowSprite = document.createElement('canvas'); shadowSprite.width = 700; shadowSprite.height = 640; { const x = shadowSprite.getContext('2d'); x.filter = 'blur(28px)'; x.fillStyle = '#000'; x.beginPath(); Board.rr(x, 100, 100, 500, 436, 16); x.fill(); }
    // stage light: a smooth falloff computed in floating point and dithered before it is quantised, so it cannot band
    fall = new Float32Array(FW * FH); dith = new Float32Array(FW * FH); { let sd = 0x9e3779b9; const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let r = Math.imul(sd ^ sd >>> 15, 1 | sd); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
      for (let y = 0, i = 0; y < FH; y++) for (let x = 0; x < FW; x++, i++) { const dx = (x - 1200) / 1150, dy = (y - 470) / 800, d2 = dx * dx + dy * dy; fall[i] = Math.exp(-d2 * 1.9) * 0.9 + 0.1 * Math.exp(-d2 * 0.5); dith[i] = rnd() + rnd() - 1; } }
    stageCv = document.createElement('canvas'); stageCv.width = FW; stageCv.height = FH; scrimCv = document.createElement('canvas'); scrimCv.width = FW; scrimCv.height = FH; stageImg = stageCv.getContext('2d').createImageData(FW, FH);
  }

  /* ---------- camera ---------- */
  // cam {x,y,z}: world point (x,y) sits at screen centre.
  const anchor = (wx, wy, sx, sy, z) => ({ x: wx - (sx - FW / 2) / z, y: wy - (sy - FH / 2) / z, z });
  let CAMS, SEGS;
  function setupCams() {
    const cv = named.img_cover; const zc = FW / cv.w;
    CAMS = {
      cover0: { x: cv.x + cv.w / 2, y: cv.y + cv.h / 2, z: zc * 1.07 },
      cover: { x: cv.x + cv.w / 2, y: cv.y + cv.h / 2, z: zc },
      wide: anchor(500, BH / 2, 1270, 540, 1.14),
      runA: anchor(500, BH / 2, 1290, 520, 1.0),
      corner: anchor(0, 0, 760, 150, 3.9),
      color: anchor(640, 262, 1350, 540, 2.0),
      art: anchor(500, BH / 2, 1290, 528, 0.93),
      inter: anchor(334, 556, 0, 540, 2.4),
      runB: anchor(500, BH / 2, 1290, 520, 1.06),
      wall: (() => { const z = 0.2977; return anchor(-2225, -1488, 960, 540, z); })(),
      end: (() => { const z = 0.27; return anchor(-2225, -1488, 960, 540, z); })(),
    };
    SEGS = [
      { t0: 0.5, t1: T.reveal, a: 'cover0', b: 'cover', e: x => 1 - Math.pow(1 - x, 2) },
      { t0: T.reveal, t1: T.wide, a: 'cover', b: 'wide', e: eio },
      { t0: T.corner, t1: T.corner + 1.9, a: 'wide', b: 'corner', e: eio },
      { t0: T.color, t1: T.color + 1.8, a: 'corner', b: 'color', e: eio },
      { t0: T.art, t1: T.art + 1.5, a: 'color', b: 'art', e: eio },
      { t0: T.inter, t1: T.inter + 1.6, a: 'art', b: 'inter', e: eio },
      { t0: T.strip, t1: T.strip + 1.4, a: 'inter', b: 'runA', e: eio },
      { t0: T.run, t1: T.runEnd + 0.3, a: 'runA', b: 'runB', e: x => x * x },
      { t0: T.wall, t1: T.still, a: 'runB', b: 'wall', e: eio5 },
      { t0: T.still, t1: T.total, a: 'wall', b: 'end', e: x => x },
    ];
  }
  function camAt(t) {
    let s = SEGS[0]; for (const g of SEGS) if (t >= g.t0) s = g;
    const a = CAMS[s.a], b = CAMS[s.b]; const k = s.e(seg(t, s.t0, s.t1));
    const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), k));
    const w = Math.abs(a.z - b.z) < 1e-6 ? k : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
    return { x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w), z };
  }
  const toScreen = (cam, wx, wy) => [(wx - cam.x) * cam.z + FW / 2, (wy - cam.y) * cam.z + FH / 2];
  const applyCam = (ctx, cam) => { ctx.translate(FW / 2 - cam.x * cam.z, FH / 2 - cam.y * cam.z); ctx.scale(cam.z, cam.z); };

  /* ---------- pattern wipe ---------- */
  // Builds a clip made of the theme's own line pattern, the lines thickening until they fill.
  function patternClip(ctx, kind, p, g) { // g: {ox,oy,ang,pitch,cx,cy,rad} region centre/radius to cover
    ctx.beginPath();
    const far = Math.hypot(g.ox - g.cx, g.oy - g.cy) + g.rad;
    const ease = smooth;
    if (kind !== 'sharp') {
      const pitch = kind === 'mixed' ? g.pitch * 2 : g.pitch, spread = far * 0.6, f = p * (far + spread) * 1.02, cap = kind === 'mixed' ? 0.5 : 1;
      const n = Math.ceil(far / pitch) + 1; let full = -1;
      for (let i = 0; i <= n; i++) { const th = ease((f - i * pitch) / spread) * cap; if (th >= 0.999 && full === i - 1 && cap === 1) { full = i; continue; }
        if (th <= 0.004) break; const half = th * pitch / 2 + (th > 0.98 ? 0.8 : 0), r = i * pitch;
        ctx.moveTo(g.ox + r + half, g.oy); ctx.arc(g.ox, g.oy, r + half, 0, Math.PI * 2);
        if (r - half > 0) { ctx.moveTo(g.ox + r - half, g.oy); ctx.arc(g.ox, g.oy, r - half, 0, Math.PI * 2, true); } }
      if (full >= 0) { ctx.moveTo(g.ox + full * pitch + pitch / 2 + 0.8, g.oy); ctx.arc(g.ox, g.oy, full * pitch + pitch / 2 + 0.8, 0, Math.PI * 2); }
    }
    if (kind !== 'round') {
      const ca = Math.cos(g.ang), sa = Math.sin(g.ang); const uc = (g.cx) * ca + (g.cy) * sa, u0 = uc - g.rad, range = g.rad * 2;
      const spread = range * (kind === 'sharp' ? 0.42 : 0.6), f = u0 + p * (range + spread) * 1.02, pitch = g.pitch * (kind === 'mixed' ? 1.5 : 1.25);
      const i0 = Math.floor(u0 / pitch) - 1, n = Math.ceil(range / pitch) + 3; let fullTo = null;
      const vc = -(g.cx) * sa + (g.cy) * ca, L = g.rad + 4;
      const quad = (ua, ub) => { const pt = (u, v) => [u * ca - v * sa, u * sa + v * ca]; const a = pt(ua, vc - L), b = pt(ub, vc - L), c = pt(ub, vc + L), d = pt(ua, vc + L);
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
      for (let i = i0; i < i0 + n; i++) { const u = i * pitch, th = ease((f - u) / spread); if (th <= 0.004) break;
        if (th >= 0.999 && (fullTo === null || fullTo === i - 1)) { fullTo = i; continue; }
        const half = th * pitch / 2 + (th > 0.98 ? 0.8 : 0); quad(u - half, u + half); }
      if (fullTo !== null) quad(i0 * pitch - pitch, fullTo * pitch + pitch / 2 + 0.8);
    }
    ctx.clip();
  }
  const ANG = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];
  function wipeGeom(e, i) { // geometry in board coords, derived from the theme's data
    const th = TH[i], cv = named.img_cover; const g = { cx: 500, cy: BH / 2, rad: Math.hypot(500, BH / 2) + 8, pitch: 30 + th.radius.module * 0.5 };
    const corners = [[cv.x + cv.w, cv.y + cv.h], [1000, 0], [0, BH], [1000, BH]];
    const o = corners[i % 4]; g.ox = o[0]; g.oy = o[1]; g.ang = ANG[i % 4];
    if (e.chip) { const c = chipPos(i); g.ox = c[0]; g.oy = c[1]; g.ang = -Math.PI / 2; } // a clicked chip sends the pattern up from where it was clicked
    if (e.run) { g.ox = cv.x + cv.w; g.oy = cv.y + cv.h; g.ang = i % 2 ? 0 : Math.PI / 4; }
    return g;
  }

  /* ---------- board with theme state ---------- */
  function drawBoard(ctx, st, o) {
    const base = boards[st.base];
    if (st.layers.length === 1 && st.layers[0].ev.kind === 'morph') { const l = st.layers[0]; Board.paint(ctx, base, boards[l.to], eio(l.p), o); return; }
    Board.paint(ctx, base, null, 0, o);
    for (const l of st.layers) { if (l.p <= 0) continue; ctx.save(); patternClip(ctx, TH[l.to].pattern, l.p, wipeGeom(l.ev, l.to)); Board.paint(ctx, boards[l.to], null, 0, o); ctx.restore(); }
  }
  // blended value across the state (stage colour, chips, numbers…)
  function blend(st, f, mixf, e) { let v = f(st.base); for (const l of st.layers) v = mixf(v, f(l.to), (e || eio)(l.p)); return v; }

  /* ---------- overlay helpers ---------- */
  function line(ctx, s, x, y, size, o, t, tin, tout) { // masked slide-in text line; y = baseline
    o = o || {}; const a = seg(t, tin, tin + (o.din || 0.7)), b = tout === undefined ? 0 : seg(t, tout, tout + 0.45);
    if (a <= 0 || b >= 1) return;
    ctx.save(); ctx.font = (o.w || 700) + ' ' + size + 'px ' + (o.font || CJK); ctx.textBaseline = 'alphabetic'; ctx.textAlign = o.al || 'left';
    const h = size * 1.3; ctx.beginPath(); ctx.rect(-50, y - size * 1.02, FW + 100, h); ctx.clip();
    const dy = (1 - eoutx(a)) * h - ein(b) * h; ctx.globalAlpha = (o.a === undefined ? 1 : o.a) * Math.min(1, a * 3) * (1 - b);
    ctx.fillStyle = o.c || INK; if (o.ls) ctx.letterSpacing = o.ls + 'px';
    ctx.fillText(s, x, y + dy); ctx.restore();
  }
  const splitName = n => { const w = n.split(' '); if (w.length < 2) return [n]; if (w.length === 2) return w; return [w.slice(0, 2).join(' '), w.slice(2).join(' ')]; };
  function themeName(ctx, t, x, y, size, alpha) { // current theme name, sliding per switch
    let e = EV[0], pe = EV[0]; for (let k = 0; k < EV.length; k++) if (EV[k].t <= t) { pe = e; e = EV[k]; }
    const next = EV.find(q => q.t > e.t); const gap = next ? next.t - e.t : 9; const k = gap < 0.5 ? 1 : eout(seg(t, e.t, e.t + 0.3)); // fast switches cut on the beat
    const draw = (i, off, a) => { const ls = splitName(TH[i].name); ctx.save(); ctx.font = '700 ' + size + 'px ' + LAT; ctx.letterSpacing = (-size * 0.035) + 'px'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK;
      ls.forEach((s, j) => { const by = y + j * size * 0.98; ctx.save(); ctx.beginPath(); ctx.rect(x - 20, by - size * 0.95, 760, size * 1.26); ctx.clip(); ctx.globalAlpha = alpha * a; ctx.fillText(s, x, by + off * size * 1.2); ctx.restore(); }); ctx.restore(); };
    if (k < 1 && pe !== e) draw(pe.to, -k, 1 - k);
    draw(e.to, 1 - k, Math.min(1, k * 2));
    ctx.save(); ctx.font = '400 30px ' + LAT; ctx.fillStyle = INK; ctx.globalAlpha = alpha * 0.62; ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = '1px';
    ctx.fillText(String(e.to + 1).padStart(2, '0') + ' / ' + N, x + 3, y - size * 1.12 - 8); ctx.restore();
  }
  const STRIP = { x0: 430, x1: 1802, y: 1016 };
  const chipScreen = i => [STRIP.x0 + (STRIP.x1 - STRIP.x0) * (i + 0.5) / N, STRIP.y];
  function chipPos(i) { const s = chipScreen(i), c = CAMS.runA; return [(s[0] - FW / 2) / c.z + c.x, (s[1] - FH / 2) / c.z + c.y]; } // world coords under the wide camera
  function strip(ctx, t, st) {
    const a = eout(seg(t, T.strip + 0.5, T.strip + 1.5)) * (1 - seg(t, T.wall, T.wall + 0.5)); if (a <= 0) return;
    const cur = st.cur, curT = st.curEv.t;
    for (let i = 0; i < N; i++) { const [x, y] = chipScreen(i); const ap = eout(seg(t, T.strip + 0.5 + i * 0.022, T.strip + 1.1 + i * 0.022));
      const on = i === cur ? eout(seg(t, curT, curT + 0.16)) : 0; const s = 30 * (0.6 + 0.4 * ap) * (1 + on * 0.4), r = TH[i].radius.module / 40 * s * 0.5;
      ctx.save(); ctx.globalAlpha = a * ap; ctx.translate(x, y + (1 - ap) * 14 - on * 12);
      ctx.beginPath(); Board.rr(ctx, -s / 2, -s / 2, s, s, r); ctx.fillStyle = css(coverBg[i]); ctx.fill();
      ctx.restore(); }
  }
  function cursor(ctx, x, y, press, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const s = 2.3 * (1 - 0.12 * press); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(5.6, 17); ctx.lineTo(9.4, 25.6); ctx.lineTo(13, 24); ctx.lineTo(9.3, 15.6); ctx.lineTo(16.4, 15.6); ctx.closePath();
    ctx.fillStyle = '#111'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 1.8; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
  function ring(ctx, x, y, k) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = (1 - k) * 0.7; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 8 + eout(k) * 30, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }

  /* ---------- interaction script ---------- */
  const IT = { check: 33.5, b0: 34.7, b1: 35.35, b2: 36.0, bEnd: 36.75, cta: 37.0, chip1: 38.9, chip2: 39.85 };
  function cursorAt(t) { // screen position; targets resolved through the camera of their moment
    const ci = CAMS.inter, w = (id, fx, fy) => { const r = named[id]; return toScreen(ci, r.x + r.w * fx, r.y + r.h * fy); };
    const bar = i => { const r = named['bar' + i]; return toScreen(ci, r.x + r.w / 2, named.chart.y + named.chart.h - Math.min(r.h, 34) * 0.5); };
    const K = [[32.3, [1750, 1200]], [IT.check - 0.1, w('chk_retry', 0.55, 0.6)], [IT.check + 0.5, w('chk_retry', 0.55, 0.6)], [IT.b0, bar(3)], [IT.b0 + 0.3, bar(3)], [IT.b1, bar(4)], [IT.b1 + 0.3, bar(4)], [IT.b2, bar(5)], [IT.bEnd, bar(5)],
      [IT.cta - 0.05, w('quiz_cta', 0.62, 0.55)], [IT.cta + 0.45, w('quiz_cta', 0.62, 0.55)], [38.0, [1560, 930]],
      [IT.chip1 - 0.08, chipScreen(23).map((v, i) => v + (i ? 6 : 3))], [IT.chip1 + 0.35, chipScreen(23).map((v, i) => v + (i ? 6 : 3))], [IT.chip2 - 0.08, chipScreen(0).map((v, i) => v + (i ? 6 : 3))], [IT.chip2 + 0.4, chipScreen(0).map((v, i) => v + (i ? 6 : 3))], [41.3, [560, 1190]]];
    // the camera moves between 37.3 and 38.7: follow the board while resting on the button
    if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = eio(seg(t, K[i - 1][0], K[i][0])); return [lerp(K[i - 1][1][0], K[i][1][0], k), lerp(K[i - 1][1][1], K[i][1][1], k)]; }
    return K[K.length - 1][1];
  }
  const bump = x => (x <= 0 || x >= 1) ? 0 : Math.sin(Math.PI * x);
  const hoverBar = t => t >= IT.b0 - 0.12 && t < IT.b1 - 0.15 ? 3 : t >= IT.b1 - 0.15 && t < IT.b2 - 0.15 ? 4 : t >= IT.b2 - 0.15 && t < IT.bEnd + 0.1 ? 5 : -1;
  function fxAt(t) {
    if (t < T.inter || t > T.run) return null; const hb = hoverBar(t);
    return a => { const id = a.id;
      if (id === 'chk_retry') return { on: eout(seg(t, IT.check, IT.check + 0.32)) };
      if (id === 'chk_retry_text') { const k = eout(seg(t, IT.check + 0.08, IT.check + 0.5)); return { strike: k, a: lerp(1, 0.6, k) }; }
      if (a.bar && t > IT.b0 - 0.3 && t < IT.bEnd + 0.4) { const mine = id === 'bar' + hb; const dim = smooth(seg(t, IT.b0 - 0.12, IT.b0 + 0.1)) * (1 - smooth(seg(t, IT.bEnd + 0.1, IT.bEnd + 0.35))); return { a: mine ? 1 : lerp(1, 0.45, dim) }; }
      if (id === 'quiz_cta') { const b = bump(seg(t, IT.cta, IT.cta + 0.36)); return b > 0 ? { s: 1 - 0.06 * b, c: css(mixc(a.c, lum(a.c) > 0.4 ? [0, 0, 0] : [255, 255, 255], 0.2 * b)) } : null; }
      return null; };
  }
  function tooltip(ctx, t, st) { const hb = hoverBar(t); if (hb < 0) return; const tk = TH[st.cur].tokens; const r = named['bar' + hb];
    const start = hb === 3 ? IT.b0 - 0.12 : hb === 4 ? IT.b1 - 0.15 : IT.b2 - 0.15; const k = eout(seg(t, start, start + 0.18));
    const pr = boards[st.cur].prims.find(q => q.id === 'bar' + hb); const s = pr.day + '  ' + pr.val + ' min';
    ctx.save(); ctx.font = Board.fontStr(11, true); const w = ctx.measureText(s).width + 16, x = r.x + r.w / 2 - w / 2, y = r.y - 28 + (1 - k) * 5; ctx.globalAlpha = k;
    ctx.fillStyle = tk.p; ctx.beginPath(); Board.rr(ctx, x, y, w, 21, Math.min(TH[st.cur].radius.tiny, 10)); ctx.fill(); ctx.beginPath(); ctx.moveTo(r.x + r.w / 2 - 4.5, y + 20.5); ctx.lineTo(r.x + r.w / 2, y + 25.5); ctx.lineTo(r.x + r.w / 2 + 4.5, y + 20.5); ctx.fill();
    ctx.fillStyle = tk.pt; ctx.textBaseline = 'middle'; ctx.fillText(s, x + 8, y + 11.2); ctx.restore(); }

  /* ---------- art showcase ---------- */
  const SHOW = { cover: [790, 232, 1000, 1000 * 29 / 77], megaphone: [790, 652, 232, 232], stats: [1046, 652, 232, 232], progress: [1302, 652, 232, 232], quiz: [1558, 652, 232, 232] };
  function artLift(t, key, j) { const up = eio(seg(t, T.art + 0.25 + j * 0.09, T.art + 1.45 + j * 0.09)), dn = eio(seg(t, T.inter - 0.05 + (4 - j) * 0.06, T.inter + 1.25 + (4 - j) * 0.06)); return up * (1 - dn); }

  /* ---------- the frame ---------- */
  function needed(t) { const s = new Set(); for (const tt of [t, t + 0.5 / FPS]) { const st = stateAt(tt); s.add(st.base); st.layers.forEach(l => s.add(l.to)); }
    if (t < T.reveal + 0.2) for (let k = 0; k < OPEN.length; k++) if (t >= OPEN[k][0] - 0.1) { s.add(idx(OPEN[k][1])); if (k) s.add(idx(OPEN[k - 1][1])); }
    return [...s]; }

  function bleedCover(ctx, i, cam) { // full-bleed cover: the art where the camera puts it, its ground colour everywhere else
    ctx.fillStyle = css(coverBg[i]); ctx.fillRect(0, 0, FW, FH); const cv = named.img_cover, im = imgs.get(i).cover; ctx.imageSmoothingQuality = 'high';
    const [x, y] = toScreen(cam, cv.x, cv.y); ctx.drawImage(im, x, y, cv.w * cam.z, cv.h * cam.z); }

  function draw(ctx, t) {
    const cam = camAt(t), st = stateAt(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    /* stage */
    const sc = blend(st, i => stage[i], mixc);
    stageFor(sc); ctx.drawImage(stageCv, 0, 0);

    if (t < T.reveal) { /* ---- opening: full-bleed covers ---- */
      let k = -1; for (let j = 0; j < OPEN.length; j++) if (t >= OPEN[j][0]) k = j;
      ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, FW, FH);
      if (k >= 0) { const [t0, id, d] = OPEN[k], i = idx(id), p = seg(t, t0, t0 + d);
        if (k > 0) bleedCover(ctx, idx(OPEN[k - 1][1]), cam);
        ctx.save(); const g = { cx: FW / 2, cy: FH / 2, rad: Math.hypot(FW, FH) / 2 + 8, pitch: 76 + TH[i].radius.module, ox: [FW, 0, FW, 0, FW][k], oy: [FH, FH, 0, 0, FH][k], ang: ANG[(k + 1) % 4] };
        patternClip(ctx, TH[i].pattern, p, g); bleedCover(ctx, i, cam); ctx.restore(); }
    } else { /* ---- the scene ---- */
      const o = { img: imgOf, fx: fxAt(t), radius: 10,
        imgWipe: (c, a, k, th) => patternClip(c, th.pattern, k, { cx: a.x + a.w / 2, cy: a.y + a.h / 2, rad: Math.hypot(a.w, a.h) / 2 + 2, pitch: 7 + th.radius.module * 0.12, ox: a.x + a.w, oy: a.y + a.h, ang: ANG[idx(th.id) % 4] }) };
      // assembly of modules around the cover during the pull-back
      if (t < T.wide + 0.6) { const cv = named.img_cover, ccx = cv.x + cv.w / 2, ccy = cv.y + cv.h / 2;
        o.mod = (m, r) => { if (m === 0) return null; const dx = r.x + r.w / 2 - ccx, dy = r.y + r.h / 2 - ccy, d = Math.hypot(dx, dy), n = d / 900;
          const q = eout(seg(t, T.reveal + 0.9 + n * 1.5, T.reveal + 2.3 + n * 1.5)); if (q >= 1) return null; return { dx: dx / d * (1 - q) * 150, dy: dy / d * (1 - q) * 150 + (1 - q) * 40, s: 1 + (1 - q) * 0.1, a: smooth(q * 1.6) }; }; }
      const lift = KEYS.map((k, j) => artLift(t, k, j)); const lifted = lift.some(v => v > 0);
      const dim = lifted ? Math.max(...lift) : 0;
      /* wall of 30: columns slide in at different speeds and bleed past the frame */
      const wallOut = smooth(seg(t, T.end - 0.5, T.end + 0.9));
      const colOff = c => (c % 2 ? 0 : 260) + (c === 5 ? 0 : (c % 2 ? -1 : 1) * (1500 + c * 260) * (1 - eout(seg(t, T.wall + 0.15, T.still + 0.5))));
      if (t >= T.wall && wallOut < 1) { ctx.save(); applyCam(ctx, cam); ctx.imageSmoothingQuality = 'high';
        for (let i = 0; i < N - 1; i++) { const col = i % 6, row = Math.floor(i / 6), x = (col - 5) * 1090, y = (row - 4) * 962 + colOff(col); const d = Math.abs(col - 5) / 5;
          const a = eout(seg(t, T.wall + 0.2 + d * 0.9, T.wall + 1.1 + d * 0.9)) * (1 - wallOut); if (a <= 0) continue; const s = lerp(1, 0.94, wallOut);
          ctx.globalAlpha = a * 0.55; ctx.drawImage(shadowSprite, x - 240, y - 200 + 40, 1480, 1280 * BH / 872 + 40);
          ctx.globalAlpha = a; ctx.drawImage(tiles[i], x + 500 * (1 - s), y + BH / 2 * (1 - s), 1000 * s, BH * s); }
        ctx.restore(); }
      /* board */
      ctx.save(); applyCam(ctx, cam); if (wallOut > 0) { if (wallOut >= 1) ctx.globalAlpha = 0; else ctx.globalAlpha = 1 - wallOut; }
      const boardA = ctx.globalAlpha; { ctx.globalAlpha = 0.5 * boardA; ctx.drawImage(shadowSprite, -200 - 20, -200 + 30, 1400 + 40, 1280 * BH / 872); ctx.globalAlpha = boardA; }
      if (lifted) { const base = o.fx; o.fx = a => a.k === 'img' && lift[KEYS.indexOf(a.key)] > 0.001 ? { a: 0 } : base ? base(a) : null; }
      if (boardA > 0.004) drawBoard(ctx, st, o);
      tooltip(ctx, t, st);
      ctx.restore();
      /* opening hand-over: the cover's ground colour still bleeds, then contracts onto the cover */
      if (t < T.reveal + 2.2) { const q = eio(seg(t, T.reveal + 0.15, T.reveal + 2.0)); const cv = named.img_cover, [x, y] = toScreen(cam, cv.x, cv.y), w = cv.w * cam.z, h = cv.h * cam.z;
        const i = idx('cobalt-syllabus'); const x0 = lerp(0, x, q), y0 = lerp(0, y, q), x1 = lerp(FW, x + w, q), y1 = lerp(FH, y + h, q);
        if (q < 1) { ctx.save(); ctx.beginPath(); Board.rr(ctx, x0, y0, x1 - x0, y1 - y0, TH[i].radius.item * cam.z * q); ctx.clip(); ctx.fillStyle = css(coverBg[i]); ctx.fillRect(0, 0, FW, FH); ctx.drawImage(imgs.get(i).cover, x, y, w, h); ctx.restore(); } }
      /* art lifted out of the board */
      if (lifted) { ctx.save(); ctx.globalAlpha = Math.min(1, dim * 1.15); ctx.drawImage(stageCv, 0, 0); ctx.restore();
        KEYS.forEach((key, j) => { const k = lift[j]; const r = named['img_' + key]; const [bx, by] = toScreen(cam, r.x, r.y); const bw = r.w * cam.z, bh = r.h * cam.z; const S = SHOW[key];
          const arc = Math.sin(Math.PI * k) * -30; const x = lerp(bx, S[0], k), y = lerp(by, S[1], k) + arc, w = lerp(bw, S[2], k), h = lerp(bh, S[3], k);
          const rad = i => { const th = TH[i].radius; const rb = (key === 'cover' ? th.item : key === 'progress' ? Math.min(4, th.tiny) : th.small); return lerp(rb * cam.z, (key === 'cover' ? th.item : th.small) * (key === 'cover' ? 2.4 : 3.2), k); };
          const paintArt = i => { const im = imgs.get(i)[key]; ctx.save(); ctx.beginPath(); Board.rr(ctx, x, y, w, h, rad(i)); ctx.clip(); const s = Math.max(w / im.width, h / im.height), sw = w / s, sh2 = h / s; ctx.drawImage(im, (im.width - sw) / 2, key === 'cover' ? 0 : (im.height - sh2) / 2, sw, sh2, x, y, w, h); ctx.restore(); };
          if (k > 0.02) { ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.drawImage(shadowSprite, 100 - 40, 100 - 40, 580, 516, x - w * 0.08, y - h * 0.08 + 26 * k, w * 1.16, h * 1.16); ctx.restore(); }
          paintArt(st.base);
          for (const l of st.layers) { if (l.p <= 0) continue; ctx.save(); const g = { cx: x + w / 2, cy: y + h / 2, rad: Math.hypot(w, h) / 2 + 4, pitch: 22 + TH[l.to].radius.module * 0.5, ox: x + w, oy: y + h, ang: ANG[l.to % 4] };
            patternClip(ctx, TH[l.to].pattern, c01(l.p * 1.15 - j * 0.03), g); paintArt(l.to); ctx.restore(); }
        }); }

      /* split screen for the colour shot */
      { const k = eio(seg(t, T.color + 0.15, T.color + 1.5)) * (1 - eio(seg(t, T.art - 0.1, T.art + 1.1))); if (k > 0) { scrimFor(); ctx.drawImage(scrimCv, -980 * (1 - k), 0); } }
      /* ---- words ---- */
      const X = 118;
      // wide: theme name + one statement
      { line(ctx, '同一套', X, 510, 128, {}, t, T.wide - 0.1, T.corner - 0.1); line(ctx, '看板结构', X, 670, 128, {}, t, T.wide + 0.02, T.corner - 0.05); }
      // corner radii
      { const tin = T.corner + 1.0, tout = T.color - 0.15; line(ctx, '一套圆角', X, 430, 124, {}, t, tin, tout);
        const a = eout(seg(t, tin + 0.35, tin + 1.0)) * (1 - smooth(seg(t, tout, tout + 0.4)));
        if (a > 0) { const labels = ['大模块', '条目', '按钮', '小图'], keys = ['module', 'item', 'small', 'tiny'];
          keys.forEach((k, j) => { const v = Math.round(blend(st, i => TH[i].radius[k], lerp)); const x = X + j * 140; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic';
            ctx.font = '700 68px ' + LAT; ctx.letterSpacing = '-2px'; ctx.fillText(String(v), x, 590); ctx.letterSpacing = '0px'; ctx.globalAlpha = a * 0.66; ctx.font = '400 28px ' + CJK; ctx.fillText(labels[j], x + 2, 640); ctx.restore(); }); } }
      // colours
      { const tin = T.color + 1.0, tout = T.art - 0.1; line(ctx, '19 个颜色值', X, 318, 100, {}, t, tin, tout);
        const names = Object.keys(TH[0].tokens); const sz = 96, gap = 16;
        names.forEach((n, j) => { const a = eout(seg(t, tin + 0.3 + j * 0.035, tin + 0.9 + j * 0.035)) * (1 - smooth(seg(t, tout - 0.1 + j * 0.01, tout + 0.3 + j * 0.01))); if (a <= 0) return;
          const x = X + (j % 5) * (sz + gap), y = 404 + Math.floor(j / 5) * (sz + gap);
          let c = Board.hex(TH[st.base].tokens[n]); let r = TH[st.base].radius.small; for (const l of st.layers) { const k = eio(c01((t - l.ev.t - j * 0.03) / 0.45)); c = mixc(c, Board.hex(TH[l.to].tokens[n]), k); r = lerp(r, TH[l.to].radius.small, k); }
          ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 18); ctx.beginPath(); Board.rr(ctx, x, y, sz, sz, r * 1.3); ctx.fillStyle = css(c); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.stroke();
          ctx.restore(); }); }
      // art
      { const tin = T.art + 0.9, tout = T.inter - 0.25; line(ctx, '一张封面', X, 480, 112, {}, t, tin, tout); line(ctx, '4 张配图', X, 620, 112, {}, t, tin + 0.12, tout + 0.05); }
      // run: name + strip
      { const a = smooth(seg(t, T.strip + 0.7, T.strip + 1.4)) * (1 - smooth(seg(t, T.wall, T.wall + 0.3))); if (a > 0) themeName(ctx, t, X, 430, 104, a); }
      strip(ctx, t, st);
      // cursor
      if (t > 32.2 && t < 41.6) { const [x, y] = cursorAt(t); const clicks = [IT.check, IT.cta, IT.chip1, IT.chip2]; let press = 0; for (const c of clicks) { press = Math.max(press, bump(seg(t, c - 0.07, c + 0.2))); ring(ctx, x, y, seg(t, c, c + 0.5)); }
        cursor(ctx, x, y, press, 1); }
      // end card: the title, one line, stillness
      { const te = T.end; line(ctx, '30 套主题', FW / 2, 560, 210, { al: 'center', din: 0.9 }, t, te + 0.3); line(ctx, '同一套看板结构', FW / 2, 672, 46, { al: 'center', w: 400, a: 0.8, ls: 8 }, t, te + 0.85);
        for (let i = 0; i < N; i++) { const a = eout(seg(t, te + 1.3 + i * 0.03, te + 1.9 + i * 0.03)); if (a <= 0) continue; const sz = 20, x = FW / 2 + (i - (N - 1) / 2) * 30, y = 800 + (1 - a) * 12;
          ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); Board.rr(ctx, x - sz / 2, y - sz / 2, sz, sz, TH[i].radius.module / 40 * sz * 0.5); ctx.fillStyle = css(coverBg[i]); ctx.fill(); ctx.restore(); } }
    }
    /* the note: always on the stage, never on board content */
    { const left = smooth(seg(t, T.wide - 0.2, T.wide + 0.6)) * (1 - smooth(seg(t, T.inter + 0.1, T.inter + 0.6))) + smooth(seg(t, T.strip + 1.1, T.strip + 1.6)) * (1 - smooth(seg(t, T.wall, T.wall + 0.4)));
      const right = smooth(seg(t, T.inter + 1.3, T.inter + 1.8)) * (1 - smooth(seg(t, T.strip - 0.1, T.strip + 0.3))), mid = smooth(seg(t, T.end + 1.3, T.end + 2.0));
      const put = (a, x, al) => { if (a <= 0) return; ctx.save(); ctx.font = '400 20px ' + CJK; ctx.fillStyle = INK; ctx.globalAlpha = 0.52 * a; ctx.textBaseline = 'alphabetic'; ctx.letterSpacing = '1px'; ctx.textAlign = al; ctx.fillText('离线预览 · 模拟数据', x, 1030); ctx.restore(); };
      put(left, 118, 'left'); put(right, 1884, 'right'); put(mid, FW / 2, 'center'); }
    const fade = Math.max(1 - smooth(seg(t, 0.0, 0.5)), smooth(seg(t, T.fade, T.total - 0.1))); if (fade > 0 && t >= T.reveal) { ctx.fillStyle = 'rgba(0,0,0,' + fade + ')'; ctx.fillRect(0, 0, FW, FH); }
  }

  /* motion blur: average sub-frames over a 180° shutter when the camera is moving fast */
  let acc = null;
  function samplesAt(t) { const a = camAt(t), b = camAt(t + 0.5 / FPS); const d = Math.hypot((b.x - a.x) * a.z, (b.y - a.y) * a.z) + Math.abs(Math.log(b.z / a.z)) * 1100; return d < 2.5 ? 1 : Math.min(8, Math.ceil(d / 5) + 1); }
  async function frame(ctx, t, maxSamples) {
    await ensure(needed(t)); const n = Math.min(maxSamples || 8, samplesAt(t));
    if (n <= 1) { draw(ctx, t); return 1; }
    if (!acc) { acc = document.createElement('canvas'); acc.width = FW; acc.height = FH; } const ax = acc.getContext('2d');
    for (let i = 0; i < n; i++) { draw(ax, t + (i / n) * 0.5 / FPS); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(acc, 0, 0); } ctx.globalAlpha = 1; return n;
  }
  const cues = () => ({ T, open: OPEN.map(o => [o[0], o[2]]), ev: EV.filter(e => e.t > 0).map(e => ({ t: e.t, to: e.to, kind: e.kind, run: e.run ? 1 : 0, chip: e.chip ? 1 : 0 })), clicks: [IT.check, IT.cta, IT.chip1, IT.chip2], hovers: [IT.b0, IT.b1, IT.b2] });
  // shots, for the storyboard and for re-rendering one shot at a time
  const shots = () => [['01-open', 0, OPEN[1][0]], ['02-covers', OPEN[1][0], T.reveal], ['03-reveal', T.reveal, T.wide], ['04-wide', T.wide, T.corner], ['05-radius', T.corner, T.color], ['06-colour', T.color, T.art],
    ['07-art', T.art, T.inter], ['08-interact', T.inter, T.strip], ['09-pick', T.strip, T.run], ['10-run', T.run, T.wall], ['11-wall', T.wall, T.end], ['12-end', T.end, T.total]].map(s => ({ id: s[0], t0: s[1], t1: s[2] }));
  return { FW, FH, FPS, T, EV, RUN, cues, shots, init: async p => { await init(p); setupCams(); }, frame, draw, stateAt, camAt, duration: T.total, themes: TH };
})();
