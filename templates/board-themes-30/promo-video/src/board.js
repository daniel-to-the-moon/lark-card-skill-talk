/* board.js — lays out the real card JSON (Feishu card 2.0 subset used by this board)
   into a flat display list, and paints it on a 2D canvas.
   Layout is identical for all 30 themes; only colours, radii and images differ,
   so two themes can be blended primitive by primitive. */
'use strict';
const Board = (() => {
  const W = 1000;
  const FONT = '"Nimbus Sans","Helvetica Neue",Helvetica,Arial,"Noto Sans CJK SC","DejaVu Sans",sans-serif';
  const SIZES = { notation: [12, 20], normal: [14, 22], heading: [16, 24], 'heading-3': [17, 26],
    'heading-2': [20, 28], 'heading-1': [24, 32], 'heading-0': [30, 40] };
  const DEFAULT_TEXT = '#1F2329';
  const mctx = document.createElement('canvas').getContext('2d');

  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const px = v => parseFloat(v) || 0;
  const pad4 = s => { if (!s) return [0, 0, 0, 0]; const a = String(s).split(/\s+/).map(px); return a.length === 1 ? [a[0], a[0], a[0], a[0]] : a.length === 2 ? [a[0], a[1], a[0], a[1]] : a; };
  const fontStr = (size, bold) => (bold ? '700 ' : '400 ') + size + 'px ' + FONT;
  function tw(s, size, bold) { mctx.font = fontStr(size, bold); return mctx.measureText(s).width; }

  function build(card, theme) {
    const cs = card.config.style;
    const col = name => { // 'cus-4' | 'orange' | '#hex'
      if (!name) return null;
      if (name[0] === '#') return hex(name);
      const c = cs.color[name]; if (c) return hex(c.light_mode);
      return hex(DEFAULT_TEXT);
    };
    const tsize = n => { const m = cs.text_size && cs.text_size[n]; return SIZES[m ? m.pc : n] || SIZES.normal; };
    const named = {}; let mod = -1, modCount = 0; const mods = [];
    const R = (x, y, w, h, c, r, extra) => Object.assign({ k: 'rect', x, y, w, h, c, r: r || 0, mod }, extra || {});
    const shift = (prims, dx, dy) => { for (const p of prims) { p.x += dx; p.y += dy; } return prims; };

    function inline(src) { // -> runs
      const runs = []; let bold = false, color = null, tag = null;
      const re = /<font color='([^']+)'>|<\/font>|\*\*|<text_tag color='([^']+)'>|<\/text_tag>/g; let i = 0, m;
      const push = s => { if (s) runs.push({ s, bold, color, tag }); };
      while ((m = re.exec(src))) { push(src.slice(i, m.index)); i = re.lastIndex;
        if (m[0] === '**') bold = !bold; else if (m[1]) color = m[1]; else if (m[0] === '</font>') color = null;
        else if (m[2]) tag = m[2]; else tag = null; }
      push(src.slice(i)); return runs;
    }
    function textBlock(content, sizeName, align, w, opt) { // -> {h, prims}
      opt = opt || {}; const [fs, lh] = tsize(sizeName); const prims = []; let y = 0;
      for (let line of content.split('\n')) {
        let indent = 0;
        if (line.startsWith('> ')) { line = line.slice(2); indent = 12; }
        // tokens
        const toks = [];
        for (const r of inline(line)) {
          if (r.tag) { toks.push(Object.assign({ w: tw(r.s, 12, false) + 8 }, r)); continue; }
          for (const part of r.s.split(/(\s+)/)) if (part) toks.push({ s: part, bold: r.bold, color: r.color, w: tw(part, fs, r.bold), sp: /^\s+$/.test(part) });
        }
        const lines = [[]]; let cw = 0;
        for (const t of toks) {
          if (cw + t.w > w - indent + 0.5 && !t.sp && lines[lines.length - 1].length) { lines.push([]); cw = 0; }
          if (t.sp && cw === 0) continue;
          lines[lines.length - 1].push(t); cw += t.w;
        }
        const y0 = y;
        for (const ln of lines) {
          while (ln.length && ln[ln.length - 1].sp) ln.pop();
          const lw = ln.reduce((a, t) => a + t.w, 0);
          let x = indent + (align === 'center' ? (w - indent - lw) / 2 : align === 'right' ? (w - indent - lw) : 0);
          // merge adjacent tokens of same style into one string
          let cur = null;
          for (const t of ln) {
            if (t.tag) { cur = null;
              prims.push(R(x + 4, y + (lh - 18) / 2, t.w, 18, hex('#FEEAD2'), 4));
              prims.push({ k: 'text', x: x + 8, y: y + lh / 2, s: t.s, size: 12, bold: false, c: hex('#DE7802'), mod });
              x += t.w + 4; continue; }
            if (cur && cur.bold === t.bold && cur.cn === t.color) { cur.s += t.s; }
            else { cur = { k: 'text', x, y: y + lh / 2, s: t.s, size: fs, bold: t.bold, c: col(t.color || opt.color || DEFAULT_TEXT), cn: t.color, mod }; prims.push(cur); }
            x += t.w;
          }
          y += lh;
        }
        if (indent) prims.push(R(0, y0 + 2, 2, y - y0 - 4, hex('#BBBFC4'), 1));
      }
      return { h: y, prims };
    }
    function table(content, w) {
      const rows = content.split('\n').filter(l => !/^\|\s*:?-/.test(l)).map(l => l.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(s => s.trim()));
      const cx = [0, 0.38, 0.72, 1], rh = 28, prims = []; const H = rows.length * rh; const line = [31, 35, 41];
      prims.push(R(0, 0, w, H, null, 6, { stroke: line, sa: 0.16 }));
      rows.forEach((r, i) => {
        if (i) prims.push(R(0, i * rh - 0.5, w, 1, line, 0, { a: 0.16 }));
        r.forEach((cell, j) => { const tb = textBlock(i === 0 ? '**' + cell + '**' : cell, 'notation', 'left', 400);
          prims.push(...shift(tb.prims, cx[j] * w + 10, i * rh + (rh - tb.h) / 2)); });
      });
      for (let j = 1; j < 3; j++) prims.push(R(cx[j] * w - 0.5, 0, 1, H, line, 0, { a: 0.16 }));
      return { h: H, prims };
    }
    function stack(els, w, gap, path) { // vertical stack -> {h, prims}
      const prims = []; let y = 0, first = true;
      els.forEach((el, i) => {
        const m = pad4(el.margin); const r = lay(el, w - m[1] - m[3], path + '/' + i);
        if (!first) y += gap; first = false;
        y += m[0]; prims.push(...shift(r.prims, m[3], y)); y += r.h + m[2];
      });
      return { h: y, prims };
    }
    function natural(el) { // natural width for width:auto columns
      const c = el.elements && el.elements[0]; if (!c) return 0;
      if (c.tag === 'markdown') { const [fs] = tsize(c.text_size); return Math.max(...c.content.split('\n').map(l => inline(l).reduce((a, r) => a + tw(r.s, fs, r.bold), 0))) + 1; }
      if (c.tag === 'person_list') return 20 * 3 - 4 * 2;
      return 60;
    }
    function lay(el, w, path) {
      const id = el.element_id;
      let out;
      switch (el.tag) {
        case 'interactive_container': {
          const isModule = /^\/e\/0\/c\/\d\/\d$/.test(path); const prev = mod;
          if (isModule) { mod = modCount++; }
          const p = pad4(el.padding), gap = el.vertical_spacing !== undefined ? px(el.vertical_spacing) : 8;
          const inner = stack(el.elements || [], w - p[1] - p[3], gap, path);
          const h = inner.h + p[0] + p[2]; const prims = [];
          if (el.background_style) prims.push(R(0, 0, w, h, col(el.background_style), px(el.corner_radius), { bg: 1, id: id || undefined }));
          if (el.horizontal_align === 'center') { /* text already centred */ }
          prims.push(...shift(inner.prims, p[3], p[0]));
          if (isModule) { const mid = id || (el.elements[0] && el.elements[0].element_id) || ('m' + mod); prims.unshift({ k: 'mark', x: 0, y: 0, w, h, id: 'mod_' + mid, modMark: 1 }); for (const q of prims) q.mod = mod; mod = prev; }
          out = { h, prims }; break; }
        case 'column_set': {
          const gap = el.horizontal_spacing !== undefined ? px(el.horizontal_spacing) : 8; const cols = el.columns;
          let fixed = gap * (cols.length - 1), weight = 0; const ws = cols.map(c => {
            if (c.width === 'weighted') { weight += (c.weight || 1); return null; }
            const v = c.width === 'auto' ? natural(c) + pad4(c.padding)[1] + pad4(c.padding)[3] : px(c.width); fixed += v; return v; });
          const rest = Math.max(0, w - fixed);
          const res = cols.map((c, i) => { const cw = ws[i] === null ? rest * (c.weight || 1) / weight : ws[i]; const p = pad4(c.padding);
            const inner = stack(c.elements || [], cw - p[1] - p[3], c.vertical_spacing !== undefined ? px(c.vertical_spacing) : 8, path + '/c/' + i);
            return { c, cw, p, inner, h: inner.h + p[0] + p[2] }; });
          const H = Math.max(...res.map(r => r.h)); const prims = []; let x = 0;
          if (el.background_style) prims.push(R(0, 0, w, H, col(el.background_style), 0, { bg: 1, id: id || undefined }));
          for (const r of res) {
            if (r.c.background_style) prims.push(R(x, 0, r.cw, H, col(r.c.background_style), 0, { bg: 1 }));
            const free = H - r.h; const dy = r.c.vertical_align === 'center' ? free / 2 : r.c.vertical_align === 'bottom' ? free : 0;
            let dx = 0; if (r.c.horizontal_align === 'right') { const mw = Math.max(0, ...r.inner.prims.map(q => q.x + (q.w || 0))); dx = Math.max(0, r.cw - r.p[1] - r.p[3] - mw); }
            prims.push(...shift(r.inner.prims, x + r.p[3] + dx, r.p[0] + dy)); x += r.cw + gap;
          }
          out = { h: H, prims }; break; }
        case 'markdown': {
          if (el.content.startsWith('|')) { out = table(el.content, w); break; }
          if (id === 'notes_badge') { out = { h: 24, prims: [R(1, 4, 16, 16, col('cus-11'), 8), { k: 'text', x: 9, y: 12.5, s: '2', size: 11, bold: true, c: [255, 255, 255], al: 'center', mod }] }; break; }
          out = textBlock(el.content, el.text_size, el.text_align, w); break; }
        case 'img': {
          let iw = w, ih; const m = /^(\d+):(\d+)$/.exec(el.size || '');
          if (m) ih = w * m[2] / m[1]; else { const s = (el.size || '').split(/\s+/).map(px); iw = s[0]; ih = s[1]; }
          const key = el.img_key.startsWith('POSTER') ? 'cover' : el.img_key.split('_').pop();
          out = { h: ih, prims: [{ k: 'img', x: 0, y: 0, w: iw, h: ih, r: px(el.corner_radius), key, id: 'img_' + key, mod }] }; break; }
        case 'chart': {
          const sp = el.chart_spec, h = px(el.height), prims = [];
          if (sp.type === 'linearProgress') {
            const v = sp.data.values[0][sp.xField] / sp.max;
            prims.push(R(0, 0, w, h, hex(sp.track.style.fill), h / 2, { id: 'track' }));
            prims.push(R(0, 0, w * v, h, hex(sp.progress.style.fill), h / 2, { id: 'fill', grow: 1 }));
          } else {
            const vals = sp.data.values, n = vals.length, band = w / (n - 0.15), bw = band * 0.85, max = sp.axes[1].max;
            vals.forEach((d, i) => { const bh = h * d.minutes / max;
              prims.push(R(i * band, h - bh, bw, bh, hex(sp.color[d.level === 'Peak' ? 1 : 0]), 0, { id: 'bar' + i, bar: 1, val: d.minutes, day: d.day, rr: [4, 4, 2, 2], peak: d.level === 'Peak' })); });
            prims.push({ k: 'mark', x: 0, y: 0, w, h, id: 'chart', mod });
          }
          out = { h, prims }; break; }
        case 'person': out = { h: 24, prims: [R(0, 0, 24, 24, hex('#BBBFC4'), 12, { ring: 1 }), R(30, 7, 30, 10, hex('#BBBFC4'), 5, { a: 0.75 })] }; break;
        case 'person_list': { const prims = []; ['#8F959E', '#BBBFC4', '#DEE0E3'].forEach((c, i) => prims.push(R(i * 16, 2, 20, 20, hex(c), 10, { ring: 1 }))); out = { h: 24, prims }; break; }
        case 'div': { const t = textBlock(el.text.content, el.text.text_size, 'left', w - 24); const prims = [{ k: 'img', x: 0, y: 3, w: 16, h: 16, r: Math.min(4, theme.radius.tiny), key: 'progress', id: 'img_progress', mod }, ...shift(t.prims, 24, 0)]; out = { h: t.h, prims }; break; }
        case 'checker': { const t = textBlock(el.text.content, 'normal', 'left', w - 24, { color: el.text.text_color });
          for (const q of t.prims) { q.id = 'chk_' + el.name + '_text'; if (el.checked) { q.strike = 1; q.a = 0.6; } }
          out = { h: 22, prims: [{ k: 'check', x: 0, y: 3, w: 16, h: 16, on: el.checked ? 1 : 0, c: col(el.text.text_color), id: 'chk_' + el.name, mod }, ...shift(t.prims, 24, 0)] }; break; }
        case 'collapsible_panel': {
          const hp = pad4(el.header.padding); const title = textBlock((el.expanded ? el.header.expanded_title : el.header.title).content, 'normal', 'left', w - hp[1] - hp[3] - 20);
          const hh = title.h + hp[0] + hp[2]; const prims = []; let h = hh;
          let body = null; if (el.expanded) { const p = pad4(el.padding); body = stack(el.elements, w - p[1] - p[3], px(el.vertical_spacing), path); h += body.h + p[0] + p[2]; }
          const br = px(el.border && el.border.corner_radius) || 8;
          prims.push(R(0, 0, w, hh, col(el.header.background_color), 0, { rr: el.expanded ? [br, br, 0, 0] : [br, br, br, br], id: 'panel_' + id }));
          prims.push(...shift(title.prims, hp[3], hp[0]));
          prims.push({ k: 'chev', x: w - hp[1] - 12, y: hh / 2, up: el.expanded ? 1 : 0, c: hex('#8F959E'), mod });
          if (body) { const p = pad4(el.padding); prims.push(...shift(body.prims, p[3], hh + p[0])); }
          if (el.border) prims.push(R(0.5, 0.5, w - 1, h - 1, null, br, { stroke: col(el.border.color), sa: 1 }));
          out = { h, prims }; break; }
        default: out = { h: 0, prims: [] };
      }
      for (const q of out.prims) if (q.mod === undefined || q.mod === -1) q.mod = mod;
      return out;
    }
    // root
    const root = card.body.elements[0]; const p = pad4(root.padding);
    const inner = stack(root.elements, W - p[1] - p[3], px(root.vertical_spacing), '/e');
    const H = inner.h + p[0] + p[2];
    const prims = shift(inner.prims, p[3], p[0]);
    const modRects = {};
    for (const q of prims) { if (q.id && !named[q.id]) named[q.id] = { x: q.x, y: q.y, w: q.w, h: q.h }; if (q.k === 'mark' && q.modMark) modRects[q.mod] = named[q.id]; }
    return { w: W, h: H, bg: col(root.background_style), prims, named, modRects, theme };
  }

  /* ---------- painting ---------- */
  const lerp = (a, b, k) => a + (b - a) * k;
  const rgb = (a, b, k) => b && k > 0 ? 'rgb(' + Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ')' : 'rgb(' + a[0] + ',' + a[1] + ',' + a[2] + ')';
  function rr(ctx, x, y, w, h, r) {
    if (typeof r === 'number') { r = Math.max(0, Math.min(r, w / 2, h / 2)); if (r < 0.01) { ctx.rect(x, y, w, h); return; } r = [r, r, r, r]; }
    else r = r.map(v => Math.max(0, Math.min(v, w / 2, h / 2)));
    ctx.moveTo(x + r[0], y); ctx.lineTo(x + w - r[1], y); if (r[1]) ctx.arc(x + w - r[1], y + r[1], r[1], -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - r[2]); if (r[2]) ctx.arc(x + w - r[2], y + h - r[2], r[2], 0, Math.PI / 2);
    ctx.lineTo(x + r[3], y + h); if (r[3]) ctx.arc(x + r[3], y + h - r[3], r[3], Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r[0]); if (r[0]) ctx.arc(x + r[0], y + r[0], r[0], Math.PI, Math.PI * 1.5); ctx.closePath();
  }
  /* paint(ctx, A, B, k, o)
     A,B: built boards; k: 0..1 blend (number);
     o.img(themeId,key) -> CanvasImageSource | null
     o.mod(i, rect) -> {dx,dy,s,a} | null   per-module transform (assembly, lift)
     o.fx(prim) -> override object | null   interaction state
     o.only: 'bg' paints the canvas only; o.noBg skips it; o.radius: board frame radius */
  function paint(ctx, A, B, k, o) {
    o = o || {}; const pa = A.prims, pb = B ? B.prims : pa; if (!B) k = 0;
    if (!o.noBg) { ctx.fillStyle = rgb(A.bg, B && B.bg, k); ctx.beginPath(); rr(ctx, 0, 0, A.w, A.h, o.radius === undefined ? 14 : o.radius); ctx.fill(); }
    if (o.only === 'bg') return;
    let curMod = -2, saved = false, skip = false;
    for (let i = 0; i < pa.length; i++) {
      const a = pa[i], b = pb[i];
      if (a.mod !== curMod) { if (saved) { ctx.restore(); saved = false; } curMod = a.mod; skip = false;
        const t = o.mod && a.mod >= 0 ? o.mod(a.mod, A.modRects[a.mod]) : null;
        if (t) { if (t.a !== undefined && t.a <= 0.001) { skip = true; } else { ctx.save(); saved = true; const r = A.modRects[a.mod], cx = r.x + r.w / 2, cy = r.y + r.h / 2;
          ctx.translate(cx + (t.dx || 0), cy + (t.dy || 0)); ctx.scale(t.s || 1, t.s || 1); ctx.translate(-cx, -cy); if (t.a !== undefined) ctx.globalAlpha *= t.a;
          if (t.shadow) { ctx.fillStyle = 'rgba(0,0,0,' + t.shadow + ')'; ctx.beginPath(); rr(ctx, r.x + 4, r.y + 14, r.w - 8, r.h, 30); ctx.filter = 'blur(18px)'; ctx.fill(); ctx.filter = 'none'; } } } }
      if (skip) continue;
      const f = o.fx && a.id ? o.fx(a) : null;
      let alpha = a.a === undefined ? 1 : a.a; if (f && f.a !== undefined) alpha = f.a;
      if (alpha !== 1) { ctx.save(); ctx.globalAlpha *= alpha; }
      switch (a.k) {
        case 'rect': {
          let x = a.x, y = a.y, w = a.w, h = a.h;
          if (f) { if (f.w !== undefined) w = f.w * a.w; if (f.hs !== undefined) { const nh = a.h * f.hs; y = a.y + a.h - nh; h = nh; } if (f.s) { const cx = x + w / 2, cy = y + h / 2; w *= f.s; h *= f.s; x = cx - w / 2; y = cy - h / 2; } }
          const r = a.rr ? a.rr : lerp(a.r, b.r, k);
          ctx.beginPath(); rr(ctx, x, y, w, h, r);
          if (a.c) { ctx.fillStyle = f && f.c ? f.c : rgb(a.c, b.c, k); ctx.fill(); }
          if (a.stroke) { ctx.strokeStyle = rgb(a.stroke, b.stroke, k); ctx.globalAlpha *= a.sa; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha /= a.sa; }
          break; }
        case 'text': {
          let sz = a.size; ctx.font = fontStr(sz, a.bold); ctx.textBaseline = 'middle'; ctx.textAlign = a.al || 'left';
          ctx.fillStyle = rgb(a.c, b.c, k); const s = f && f.s !== undefined && typeof f.s === 'string' ? f.s : a.s;
          ctx.fillText(s, a.x, a.y + sz * 0.06);
          const strike = f && f.strike !== undefined ? f.strike : (a.strike ? 1 : 0);
          if (strike > 0) { const w = ctx.measureText(s).width; ctx.fillRect(a.x, a.y, w * strike, 1); }
          break; }
        case 'img': {
          const r = lerp(a.r, b.r, k); const ia = o.img(A.theme.id, a.key), ib = k > 0 ? o.img(B.theme.id, a.key) : null;
          ctx.save(); ctx.beginPath(); rr(ctx, a.x, a.y, a.w, a.h, r); ctx.clip();
          const draw = im => { if (!im) return; const s = Math.max(a.w / im.width, a.h / im.height), sw = a.w / s, sh = a.h / s;
            ctx.drawImage(im, (im.width - sw) / 2, a.key === 'cover' ? 0 : (im.height - sh) / 2, sw, sh, a.x, a.y, a.w, a.h); };
          if (k < 1 || !ib) draw(ia); if (ib && k > 0) { if (o.imgWipe) o.imgWipe(ctx, a, k, B.theme); else ctx.globalAlpha *= k; draw(ib); }
          ctx.restore(); break; }
        case 'check': {
          const on = f && f.on !== undefined ? f.on : a.on; ctx.beginPath(); rr(ctx, a.x, a.y, a.w, a.h, 3);
          if (on > 0) { ctx.fillStyle = 'rgba(51,112,255,' + Math.min(1, on * 2) + ')'; ctx.fill(); }
          if (on < 0.5) { ctx.save(); ctx.globalAlpha *= 1 - on * 2; ctx.strokeStyle = 'rgb(143,149,158)'; ctx.lineWidth = 1.5; ctx.beginPath(); rr(ctx, a.x + 0.75, a.y + 0.75, a.w - 1.5, a.h - 1.5, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.restore(); }
          if (on > 0.3) { const p = Math.min(1, (on - 0.3) / 0.7); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
            const pts = [[4, 8.3], [7, 11.2], [12.2, 5.2]]; const l1 = 4.2, l2 = 7.9, d = p * (l1 + l2); ctx.moveTo(a.x + pts[0][0], a.y + pts[0][1]);
            const q1 = Math.min(1, d / l1); ctx.lineTo(a.x + lerp(pts[0][0], pts[1][0], q1), a.y + lerp(pts[0][1], pts[1][1], q1));
            if (d > l1) { const q2 = (d - l1) / l2; ctx.lineTo(a.x + lerp(pts[1][0], pts[2][0], q2), a.y + lerp(pts[1][1], pts[2][1], q2)); } ctx.stroke(); }
          break; }
        case 'chev': { ctx.strokeStyle = rgb(a.c, b.c, k); ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const d = a.up ? -1 : 1;
          ctx.moveTo(a.x - 4, a.y - 2 * d); ctx.lineTo(a.x, a.y + 2 * d); ctx.lineTo(a.x + 4, a.y - 2 * d); ctx.stroke(); break; }
      }
      if (alpha !== 1) ctx.restore();
    }
    if (saved) ctx.restore();
  }
  return { W, FONT, build, paint, rr, hex, fontStr };
})();
