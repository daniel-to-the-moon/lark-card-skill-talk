// 离线预览：把「学习手记」模板生成的 Card JSON 2.0 渲染成近似飞书样式的 HTML，用于截图存证。
// 用法：node tools/preview-card.mjs card.json [--width 600] [--dark] [--label 说明] > preview.html
// 只覆盖模板用到的组件：interactive_container、column_set/column、markdown（含 <font>、<text_tag>）、collapsible_panel、chart（pie/line/bar）、standard_icon。
// column 的 width 支持 auto、weighted 和固定像素（如 "41px"、做竖分隔线的 "1px"）。
// 这是近似渲染，不是飞书客户端：字体、间距、图表细节以真机为准；暗色模式下图表沿用卡片里的亮色配置。
// 2026-12-16 按真机截图（docs/evidence-runs/2026-12-16-real-device.md §6）修正：text_tag 标签、固定宽度的分隔列、平滑折线、刻度步长、峰值引线。
// 已知仍不同：折叠面板按 expanded 画，真机电脑端不一定展开；环形图中心小字真机更大；真机宽度填满会话区。
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const file = args.find((a, i) => !a.startsWith('--') && !['--width', '--label'].includes(args[i - 1]));
if (!file) { console.error('用法 node tools/preview-card.mjs card.json [--width 600] [--dark] [--label 说明]'); process.exit(2); }
const card = JSON.parse(readFileSync(file, 'utf8'));
const dark = args.includes('--dark'), width = +opt('--width', 600), label = opt('--label', '');
const palette = card.config?.style?.color || {}, sizes = card.config?.style?.text_size || {};
const mobile = width < 480;
const color = c => c && palette[c] ? palette[c][dark ? 'dark_mode' : 'light_mode'] : ({ grey: '#8F959E', red: '#F54A45', green: '#34C724', blue: '#3370FF', orange: '#FF8800', yellow: '#FFC60A' }[c] || c || 'inherit');
const PX = { 'heading-0': 30, 'heading-1': 24, 'heading-2': 20, 'heading-3': 17, 'heading-4': 16, heading: 20, normal: 14, notation: 12 };
const size = s => { const v = sizes[s]; const k = v ? (mobile ? v.mobile : v.pc) || v.default : s; return PX[k] || 14; };
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const pad = p => p || '0';
// markdown 里 <text_tag color='…'> 的近似配色：[浅色底, 文字色]；暗色模式用半透明文字色做底、浅色底做字。未知颜色按 neutral。
const TAG = { neutral: ['#EFF0F1', '#646A73'], blue: ['#E1EAFF', '#245BDB'], turquoise: ['#D5F6F2', '#078372'], lime: ['#EEF6C6', '#667901'], orange: ['#FEEAD2', '#C25705'], violet: ['#ECE2FE', '#6425D0'], indigo: ['#E0E9FF', '#4954E6'], wathet: ['#D9F3FD', '#037EAA'], green: ['#D9F5D6', '#237B19'], yellow: ['#FAF1D1', '#946B00'], red: ['#FDE2E2', '#D83931'], purple: ['#F8DEF8', '#9F2CB2'], carmine: ['#FDDDEF', '#B8216E'] };
const textTag = (c, t) => { const [bg, fg] = TAG[c] || TAG.neutral; return `<span style="display:inline-block;padding:0 6px;border-radius:4px;font-size:12px;line-height:20px;white-space:nowrap;vertical-align:middle;background:${dark ? fg + '40' : bg};color:${dark ? bg : fg}">${t}</span>`; };

function md(n) {
  let h = esc(n.content || '');
  h = h.replace(/&lt;text_tag(?:\s+color=['"]?([\w-]+)['"]?)?\s*&gt;([\s\S]*?)&lt;\/text_tag&gt;/g, (_, c, t) => textTag(c, t));
  h = h.replace(/&lt;font color=['"]?([\w-]+)['"]?&gt;([\s\S]*?)&lt;\/font&gt;/g, (_, c, t) => `<span style="color:${color(c)}">${t}</span>`);
  h = h.replace(/\*\*([\s\S]+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>').replace(/\n/g, '<br>');
  return `<div style="font-size:${size(n.text_size)}px;line-height:1.5;text-align:${n.text_align || 'left'};margin:${n.margin || 0}">${h}</div>`;
}
function container(n) {
  const url = n.behaviors?.find(b => b.type === 'open_url')?.default_url;
  const style = `display:flex;flex-direction:${n.direction === 'horizontal' ? 'row' : 'column'};gap:${n.vertical_spacing || n.horizontal_spacing || '0px'};padding:${pad(n.padding)};background:${color(n.background_style) === 'inherit' ? 'transparent' : color(n.background_style)};border-radius:${n.corner_radius || 0};justify-content:${n.vertical_align === 'center' ? 'center' : 'flex-start'};${url ? 'cursor:pointer;' : ''}`;
  return `<div style="${style}"${url ? ` title="${esc(url)}"` : ''}>${(n.elements || []).map(render).join('')}</div>`;
}
function columns(n) {
  const cols = n.columns || [];
  const stack = mobile && n.flex_mode === 'stretch';
  // 固定像素宽度按原值占位，不参与按比例分配；否则 1px 的竖分隔列会被画成半张卡宽的色块。
  const flex = c => /^\d+(\.\d+)?px$/.test(c.width || '') ? `${stack ? 'none' : `0 0 ${c.width}`};width:${c.width}` : c.width === 'auto' ? '0 0 auto' : (c.weight || 1);
  return `<div style="display:flex;flex-direction:${stack ? 'column' : 'row'};gap:${n.horizontal_spacing || '8px'}">${cols.map(c => `<div style="flex:${flex(c)};min-width:0;display:flex;flex-direction:column;gap:${c.vertical_spacing || '4px'};padding:${pad(c.padding)};background:${c.background_style ? color(c.background_style) : 'transparent'};justify-content:${c.vertical_align === 'center' ? 'center' : 'flex-start'}">${(c.elements || []).map(render).join('')}</div>`).join('')}</div>`;
}
function panel(n) {
  const h = n.header || {}, open = !!n.expanded, title = open && h.expanded_title ? h.expanded_title : h.title;
  const arrow = `<span style="color:${color(h.icon?.color)};display:inline-block;transform:rotate(${open ? (h.icon_expanded_angle ?? 180) : 0}deg)">⌄</span>`;
  return `<div style="border:1px solid ${color(n.border?.color)};border-radius:${n.border?.corner_radius || '8px'};overflow:hidden">
<div style="display:flex;justify-content:space-between;align-items:center;padding:${pad(h.padding)};background:${color(h.background_color)}">${title ? render(title) : ''}${arrow}</div>
${open ? `<div style="display:flex;flex-direction:column;gap:${n.vertical_spacing || '8px'};padding:${pad(n.padding)}">${(n.elements || []).map(render).join('')}</div>` : ''}</div>`;
}
function chart(n) {
  const s = n.chart_spec, H = parseInt(n.height) || 200, W = 520, vals = s.data?.values || [];
  const bg = s.background || 'transparent', txt = '#645E5C';
  if (s.type === 'pie') {
    const total = vals.reduce((a, v) => a + v[s.valueField], 0) || 1, cx = W / 2, cy = H / 2, R = (H / 2 - 8) * (s.outerRadius || 1), r = R * ((s.innerRadius || 0) / (s.outerRadius || 1));
    let a0 = -Math.PI / 2; const arcs = vals.map((v, i) => {
      const a1 = a0 + 2 * Math.PI * v[s.valueField] / total, big = a1 - a0 > Math.PI ? 1 : 0, p = (a, rr) => `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
      const d = `M${p(a0, R)} A${R},${R} 0 ${big} 1 ${p(a1, R)} L${p(a1, r)} A${r},${r} 0 ${big} 0 ${p(a0, r)} Z`; a0 = a1;
      return `<path d="${d}" fill="${s.color?.[i % s.color.length] || '#ccc'}" stroke="${bg}" stroke-width="2"/>`;
    }).join('');
    const ind = s.indicator?.visible ? `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${s.indicator.title?.style?.fontSize || 24}" font-weight="600" fill="${s.indicator.title?.style?.fill || '#222'}">${esc(s.indicator.title?.style?.text || '')}</text>${(s.indicator.content || []).map(c => `<text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="${c.style?.fontSize || 11}" fill="${c.style?.fill || txt}">${esc(c.style?.text || '')}</text>`).join('')}` : '';
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;background:${bg};border-radius:8px">${arcs}${ind}</svg>`;
  }
  // line / bar
  const xs = vals.map(v => v[s.xField]), ys = vals.map(v => +v[s.yField]);
  const yAxis = (s.axes || []).find(a => a.orient === 'left') || {}, max = yAxis.max ?? Math.max(...ys, 1), min = yAxis.min ?? 0;
  // 刻度取 1、2、5 乘 10 的幂，约 6 格，接近飞书图表（VChart）的取法
  const raw = (max - min) / 6, mag = 10 ** Math.floor(Math.log10(raw || 1)), tick = [1, 2, 5, 10].map(k => k * mag).find(t => t >= raw) || mag;
  const L = 36, Rr = 12, T = 16, B = 24, iw = W - L - Rr, ih = H - T - B, step = iw / Math.max(xs.length, 1);
  const X = i => L + step * (i + 0.5), Y = v => T + ih - (v - min) / (max - min || 1) * ih;
  const ticks = []; for (let v = min; v <= max + 1e-9; v += tick) ticks.push(+v.toFixed(6));
  const grid = ticks.map(v => { const y = Y(v); return `<line x1="${L}" x2="${W - Rr}" y1="${y}" y2="${y}" stroke="#E7E3DF" stroke-dasharray="3 3"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="${txt}">${v}</text>`; }).join('');
  const xl = xs.map((x, i) => `<text x="${X(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${txt}">${esc(x)}</text>`).join('');
  const c0 = s.line?.style?.stroke || s.color?.[0] || '#333';
  let marks;
  if (s.type === 'bar') marks = ys.map((v, i) => `<rect x="${X(i) - step * 0.3}" y="${Y(v)}" width="${step * 0.6}" height="${T + ih - Y(v)}" rx="4" fill="${s.color?.[0] || c0}"/>`).join('');
  else { const pts = ys.map((v, i) => [X(i), Y(v)]), smooth = /monotone|basis|catmull/i.test(s.line?.style?.curveType || '');
    let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { if (!smooth) { d += ` L${pts[i]}`; continue; } const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p2 = pts[i], p3 = pts[i + 1] || p2; d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2}`; }
    marks = `<path d="${d}" fill="none" stroke="${c0}" stroke-width="${s.line?.style?.lineWidth || 2}"/>` + ys.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="${bg}" stroke="${c0}" stroke-width="2"/>`).join(''); }
  const mp = s.markPoint?.coordinate; let peak = '';
  if (mp) { const i = xs.indexOf(mp[s.xField]); if (i >= 0) { const px = X(i), py = Y(mp[s.yField]), dx = s.markPoint.itemContent?.offsetX ?? 0, lc = s.markPoint.itemLine?.line?.style?.stroke || '#E7A943';
    peak = `${dx ? `<line x1="${px + dx + 12}" y1="${py}" x2="${px}" y2="${py}" stroke="${lc}" stroke-width="1.4"/>` : ''}<circle cx="${px}" cy="${py}" r="5.5" fill="${s.markPoint.targetSymbol?.style?.fill || '#E7A943'}"/><text x="${px + dx}" y="${dx ? py + 4 : py - 10}" text-anchor="middle" font-size="12" font-weight="600" fill="#1F1D1A">${esc(s.markPoint.itemContent?.text?.text ?? mp[s.yField])}</text>`; } }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;background:${bg};border-radius:8px">${grid}${xl}${marks}${peak}</svg>`;
}
// 图片只画占位框，但尺寸按卡片写的来：固定像素（"40px 40px"）按原值，比例（"77:29"）按宽度换算高度，圆角照抄。
function img(n) {
  const px = /^(\d+)px(?:\s+(\d+)px)?$/.exec(n.size || ''), ratio = /^(\d+):(\d+)$/.exec(n.size || '');
  const box = px ? `width:${px[1]}px;height:${px[2] || px[1]}px;flex:none` : ratio ? `width:100%;aspect-ratio:${ratio[1]}/${ratio[2]}` : 'width:100%;height:120px';
  return `<div style="${box};background:#E9E2DE;border-radius:${n.corner_radius || '8px'};display:flex;align-items:center;justify-content:center;color:#8F959E;font-size:${px ? 9 : 12}px;overflow:hidden;text-align:center">${px ? '图' : '图片（需真实 img_key）'}</div>`;
}
function render(n) {
  if (!n || typeof n !== 'object') return '';
  switch (n.tag) {
    case 'markdown': return md(n);
    case 'plain_text': return `<div style="font-size:${size(n.text_size)}px">${esc(n.content || '')}</div>`;
    case 'interactive_container': return container(n);
    case 'column_set': return columns(n);
    case 'collapsible_panel': return panel(n);
    case 'chart': return chart(n);
    case 'hr': return '<hr style="border:none;border-top:1px solid #DEE0E3;margin:0">';
    case 'standard_icon': return `<span style="color:${color(n.color)}">●</span>`;
    case 'img': return img(n);
    default: return `<div style="font-size:12px;color:#F54A45">[未支持的组件 ${esc(n.tag)}]</div>`;
  }
}

const summary = card.config?.summary?.content;
const page = dark ? '#111' : '#F2F3F5', fg = dark ? '#E8E8E8' : '#1F2329';
const body = card.body || {};
console.log(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>卡片离线预览</title>
<style>body{margin:0;padding:16px;background:${page};color:${fg};font-family:-apple-system,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif}a{color:#3370FF}</style></head><body>
<div id="shot" style="width:${width}px">
<div style="font-size:11px;color:#8F959E;margin-bottom:6px">离线预览（非飞书客户端）${label ? ' · ' + esc(label) : ''} · ${width}px${dark ? ' · 暗色' : ''}</div>
<div style="display:flex;gap:10px;align-items:center;background:${dark ? '#1F1F1F' : '#fff'};border-radius:8px;padding:8px 10px;margin-bottom:10px">
<div style="width:32px;height:32px;border-radius:50%;background:#C9CDD4"></div><div style="min-width:0"><div style="font-size:13px;font-weight:600">测试群</div>
<div style="font-size:12px;color:#8F959E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">会话列表预览：${esc(summary || '[卡片]')}</div></div></div>
<div style="border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)">
<div style="display:flex;flex-direction:column;gap:${body.vertical_spacing || '0px'};padding:${pad(body.padding)}">${(body.elements || []).map(render).join('')}</div>
</div></div></body></html>`);
