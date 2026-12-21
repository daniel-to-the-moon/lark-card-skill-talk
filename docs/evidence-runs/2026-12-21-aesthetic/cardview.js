// cardview.js — offline approximation of a Feishu Card 2.0 (subset used by 学习手记) as DOM.
// Not Feishu. Fonts, chart drawing and spacing are approximations; good for side-by-side
// comparison of the SAME card in different palettes at a fixed width.
'use strict';
const CardView = (() => {
  const SIZES = { notation: [12, 18], normal: [14, 22], heading: [16, 24], 'heading-3': [17, 26],
    'heading-2': [20, 28], 'heading-1': [24, 32], 'heading-0': [30, 40] };
  let cs, mode;
  const color = n => { if (!n) return null; if (n[0] === '#' || n.startsWith('rgb')) return n;
    const c = cs.color && cs.color[n]; return c ? c[mode] : n; };
  const size = n => { const m = cs.text_size && cs.text_size[n]; return SIZES[m ? m.pc || m.default : n] || SIZES.normal; };
  const pad = s => (s || '0px').split(/\s+/).join(' ');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function md(src) {
    let out = '', bold = false, open = 0; const re = /<font color='([^']+)'>|<\/font>|\*\*/g; let i = 0, m;
    while ((m = re.exec(src))) { out += esc(src.slice(i, m.index)); i = re.lastIndex;
      if (m[0] === '**') { out += bold ? '</b>' : '<b>'; bold = !bold; }
      else if (m[1]) { out += `<span style="color:${color(m[1])}">`; open++; }
      else { out += '</span>'; open--; } }
    return out + esc(src.slice(i)).replace(/\n/g, '<br>');
  }
  function el(e) {
    const d = document.createElement('div');
    switch (e.tag) {
      case 'interactive_container': case 'column': {
        Object.assign(d.style, { display: 'flex', flexDirection: e.direction === 'horizontal' ? 'row' : 'column',
          gap: e.vertical_spacing || '0px', padding: pad(e.padding), background: color(e.background_style) || 'transparent',
          borderRadius: e.corner_radius || '0px', boxSizing: 'border-box' });
        if (e.tag === 'column') d.style.flex = String(e.weight || 1) + ' 1 0';
        if (e.border && e.border.color) d.style.border = '1px solid ' + color(e.border.color);
        for (const c of e.elements || []) d.appendChild(el(c));
        break; }
      case 'column_set': {
        Object.assign(d.style, { display: 'flex', gap: e.horizontal_spacing || '8px', alignItems: 'stretch' });
        for (const c of e.columns || []) d.appendChild(el(c));
        break; }
      case 'markdown': {
        const [fs, lh] = size(e.text_size);
        Object.assign(d.style, { fontSize: fs + 'px', lineHeight: lh + 'px', textAlign: e.text_align || 'left' });
        d.innerHTML = md(e.content); break; }
      case 'collapsible_panel': {
        const h = e.header || {}; const t = h.title ? md(h.title.content || '') : '';
        Object.assign(d.style, { border: '1px solid ' + (color(e.border && e.border.color) || '#ddd'),
          borderRadius: (e.border && e.border.corner_radius) || '8px', padding: '12px', background: color(e.background_style) || 'transparent' });
        d.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:14px;line-height:22px">${t}<span style="opacity:.6">${e.expanded ? '▴' : '▾'}</span></div>`;
        if (e.expanded) for (const c of e.elements || []) { const x = el(c); x.style.marginTop = '8px'; d.appendChild(x); }
        break; }
      case 'chart': d.appendChild(chart(e)); break;
      case 'standard_icon': d.textContent = '•'; break;
      default: d.textContent = '[' + e.tag + ']';
    }
    return d;
  }
  function chart(e) {
    const sp = e.chart_spec, H = parseFloat(e.height) || 180, W = 520, NS = 'http://www.w3.org/2000/svg';
    const ink = mode === 'dark_mode' ? '#CFC8C4' : '#6D6663';
    let s = `<svg xmlns="${NS}" width="100%" height="${H}" viewBox="0 0 ${W} ${H}">`;
    if (sp.type === 'line' || sp.type === 'bar') {
      const v = sp.data.values.map(d => d[sp.yField]), n = v.length, max = Math.ceil(Math.max(...v) / 10) * 10 + 10;
      const L = 34, R = 12, T = 18, B = 26, x = i => L + (W - L - R) * (i + 0.5) / n, y = a => T + (H - T - B) * (1 - a / max);
      for (let g = 0; g <= max; g += max / 4) s += `<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" stroke="rgba(128,120,116,.32)" stroke-dasharray="3 3"/><text x="${L - 6}" y="${y(g) + 4}" font-size="11" text-anchor="end" fill="${ink}">${Math.round(g)}</text>`;
      sp.data.values.forEach((d, i) => { s += `<text x="${x(i)}" y="${H - 8}" font-size="11" text-anchor="middle" fill="${ink}">${d[sp.xField]}</text>`; });
      const c0 = sp.color[0];
      if (sp.type === 'line') s += `<polyline fill="none" stroke="${c0}" stroke-width="2.5" points="${v.map((a, i) => x(i) + ',' + y(a)).join(' ')}"/>` + v.map((a, i) => `<circle cx="${x(i)}" cy="${y(a)}" r="3.5" fill="${c0}"/>`).join('');
      else v.forEach((a, i) => { s += `<rect x="${x(i) - 14}" y="${y(a)}" width="28" height="${y(0) - y(a)}" rx="4" fill="${c0}"/>`; });
      const pk = v.indexOf(Math.max(...v)); s += `<rect x="${x(pk) - 18}" y="${y(v[pk]) - 26}" width="36" height="18" rx="9" fill="${sp.color[1] || '#F9DC66'}"/><text x="${x(pk)}" y="${y(v[pk]) - 13}" font-size="11" font-weight="700" text-anchor="middle" fill="#3A2F00">${v[pk]}</text>`;
    } else if (sp.type === 'pie') {
      const vals = sp.data.values.map(d => d[sp.valueField]), tot = vals.reduce((a, b) => a + b, 0), cx = W / 2, cy = H / 2;
      const ro = (H / 2 - 10) * (sp.outerRadius || 0.9) / 0.92, ri = ro * (sp.innerRadius || 0.75) / (sp.outerRadius || 0.92);
      let a0 = -Math.PI / 2;
      vals.forEach((v, i) => { const a1 = a0 + 2 * Math.PI * v / tot, rr = (ro + ri) / 2, lg = a1 - a0 > Math.PI ? 1 : 0;
        s += `<path d="M${cx + rr * Math.cos(a0)},${cy + rr * Math.sin(a0)} A${rr},${rr} 0 ${lg} 1 ${cx + rr * Math.cos(a1 - 0.03)},${cy + rr * Math.sin(a1 - 0.03)}" fill="none" stroke="${sp.color[i]}" stroke-width="${ro - ri}"/>`; a0 = a1; });
      const t = sp.indicator && sp.indicator.title && sp.indicator.title.style.text, c = sp.indicator && sp.indicator.content && sp.indicator.content[0].style.text;
      const fg = mode === 'dark_mode' ? '#FFFCF6' : '#191716';
      if (t) s += `<text x="${cx}" y="${cy + 6}" font-size="28" font-weight="600" text-anchor="middle" fill="${fg}">${t}</text>`;
      if (c) s += `<text x="${cx}" y="${cy + 26}" font-size="11" text-anchor="middle" fill="${ink}">${c}</text>`;
    }
    const d = document.createElement('div'); d.innerHTML = s + '</svg>'; return d;
  }
  function render(card, m, width) {
    cs = card.config.style || {}; mode = m || 'light_mode';
    const root = document.createElement('div');
    Object.assign(root.style, { width: (width || 600) + 'px', fontFamily: '"Noto Sans CJK SC","PingFang SC","DejaVu Sans",sans-serif',
      color: mode === 'dark_mode' ? '#FFFCF6' : '#1F2329', background: mode === 'dark_mode' ? '#1F1D20' : '#FFFFFF' });
    const b = card.body; const inner = el({ tag: 'interactive_container', direction: 'vertical', padding: b.padding, vertical_spacing: b.vertical_spacing, elements: b.elements });
    root.appendChild(inner); return root;
  }
  return { render };
})();
window.CardView = CardView;
