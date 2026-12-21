#!/usr/bin/env node
// 封面生成器：默认保留主题海报，只把主题名的位置换成卡片自己的短标题。
// 写标题：node scripts/make_cover.mjs title --text "学习|周报" --theme swiss-lime --out cover.png
//   需要本机有 Chrome、Edge 或 Firefox 和中文字体；也可以用环境变量 COVER_BROWSER 指定浏览器。没有浏览器时输出无字海报。
// 其他画法只用 Node 自带模块，封面里不写字：
// 按内容画：node scripts/make_cover.mjs bars --values 42,35,50,28,61,0,24 --theme swiss-lime --out cover.png
//           node scripts/make_cover.mjs arcs --done 18 --total 25 --theme night-bento --out cover.png
// 没有合适数据时画纯纹样：node scripts/make_cover.mjs motif --theme cobalt-syllabus --out cover.png
// 重画 30 套无字封面：node scripts/make_cover.mjs all --out art
// 不用主题时，用 --fill "#F6EB94" --line "#7CCDF5" [--mute "#DCCB6E"] 代替 --theme。
// 从 Skill 目录运行并使用 --theme 时，要加 --themes <模板目录>/themes.json。
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const W = 1540, H = 580, here = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2], opt = {};
for (let i = 3; i < process.argv.length; i += 2) opt[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const die = m => { console.error(m); process.exit(1); };
const rgb = h => /^#[0-9a-f]{6}$/i.test(h || '') ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : die('颜色要写成 #RRGGBB：' + h);
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const table = (() => { let t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = ~0; for (const v of b) c = table[(c ^ v) & 255] ^ (c >>> 8); return (~c) >>> 0; };
const chunk = (k, d) => { const b = Buffer.concat([Buffer.from(k), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
// shade(x,y) 返回 [覆盖率, 颜色]；用到边缘的距离做抗锯齿
function png(fill, shade, out) {
  const raw = Buffer.alloc((W * 3 + 1) * H); let p = 0;
  for (let y = 0; y < H; y++) { raw[p++] = 0; for (let x = 0; x < W; x++) { const [a, c] = shade(x + .5, y + .5), k = Math.max(0, Math.min(1, a)); for (let i = 0; i < 3; i++) raw[p++] = Math.round(fill[i] + (c[i] - fill[i]) * k); } }
  const h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
const cov = (d, w) => w / 2 - Math.abs(d) + .5; // d：到线中心的距离，w：线宽
const box = (x, y, x0, y0, x1, y1, r) => { const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0); return r - Math.hypot(dx, dy) + .5; };

function bars(v, line, mute) {
  if (!v.length || v.some(n => !(n >= 0))) die('--values 要是非负数，用逗号隔开'); const max = Math.max(...v); if (!max) die('--values 不能全是 0');
  const L = 110, R = W - 110, base = H - 70, top = 80, step = (R - L) / v.length, bw = Math.min(step * .52, 110), peak = v.indexOf(max);
  return (x, y) => { const i = Math.min(v.length - 1, Math.max(0, Math.floor((x - L) / step))), c = L + step * (i + .5), h = v[i] / max * (base - top), z = v[i] === 0;
    return [z ? box(x, y, c - bw / 2, base - 8, c + bw / 2, base, 4) : box(x, y, c - bw / 2, base - Math.max(h, 8), c + bw / 2, base, Math.min(14, Math.max(h, 8) / 2)), i === peak ? line : mute]; };
}
function arcs(done, total, line, mute) {
  if (!(Number.isInteger(total) && total > 0 && total <= 40 && Number.isInteger(done) && done >= 0 && done <= total)) die('--done 和 --total 要是整数，且 0≤done≤total≤40');
  const r0 = 60, pitch = (H * 1.36 - r0) / total;
  return (x, y) => { const r = Math.hypot(x - W * .5, y - H - 10), i = Math.round((r - r0) / pitch); if (i < 0 || i >= total) return [0, line]; const on = i < done; return [cov(r - r0 - i * pitch, on ? pitch * .5 : pitch * .2), on ? line : mute]; };
}
const MOTIF = {
  waves: (x, y) => { const p = 74, a = 20, k = 2 * Math.PI / 270, i = Math.round((y - 60 - a * Math.sin(x * k)) / p), d = y - 60 - i * p - a * Math.sin(x * k); return cov(d / Math.hypot(1, a * k * Math.cos(x * k)), 9); },
  corner: r => (x, y) => { let b = 0; for (let i = 0; i < 9; i++) { const e = 90 + i * 100, q = Math.min(r, e), dx = W - x, dy = y + 20; const cx = e - q, cy = e - q; const d = Math.hypot(Math.max(dx - cx, 0), Math.max(dy - cy, 0)) + Math.min(Math.max(dx - cx, dy - cy), 0) - q; b = Math.max(b, cov(d, 9)); } return b; },
  dome: (x, y) => { const r = Math.hypot(x - W * .5, y - H), i = Math.round((r - 60) / 62); return i < 0 || i > 11 ? 0 : cov(r - 60 - i * 62, 9); },
  arcs: (x, y) => { const r = Math.hypot(x - W, y - H), i = Math.round((r - 60) / 66); return i < 0 || i > 17 ? 0 : cov(r - 60 - i * 66, 9); },
  diag: (x, y) => { const u = (x + y) / Math.SQRT2, p = 58; return cov(u - Math.round(u / p) * p, 9); },
  rays: (x, y) => { const dx = x - 150, dy = y - H * .5; if (dx < 0) return 0; const s = .17, a = Math.atan2(dy, dx), i = Math.round(a / s), r = Math.hypot(dx, dy); return r < 70 ? 0 : cov(r * Math.sin(a - i * s), 8); },
  grid: (x, y) => { const p = 232, gx = x - 148, gy = y - 174, ix = Math.round(gx / p), iy = Math.round(gy / p), dx = gx - ix * p, dy = gy - iy * p; return Math.max(cov(dx, 8), cov(dy, 8), (ix + 2 * iy + 20) % 5 === 0 ? 20 - Math.hypot(dx, dy) + .5 : 0); },
  reeds: (x, y) => { const p = 70, i = Math.round((x - 35) / p), h = 150 + 330 * Math.sin(Math.PI * (i + 1) / 24) ** 2; return y < H - h ? 0 : cov(x - 35 - i * p, 9); },
};
const motif = n => { const [k, r] = n.split(':'); if (!MOTIF[k]) die('没有这种纹样：' + n); return k === 'corner' ? MOTIF.corner(+r) : MOTIF[k]; };

// 保留主题海报，只在原来主题名的位置写上卡片自己的短标题。写字要借用本机浏览器和中文字体；没有浏览器就输出无字底版
const BROWSERS = [process.env.COVER_BROWSER, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Firefox.app/Contents/MacOS/firefox', 'firefox'].filter(Boolean);
function title(text, plate, out) {
  const lines = (text || '').split('|').map(s => s.trim()).filter(Boolean), width = s => [...s].reduce((n, c) => n + (/[\u2e80-\uffef]/.test(c) ? 1 : .56), 0);
  if (!lines.length || lines.length > 2 || lines.some(s => width(s) > 5)) die('--text 写 1 到 2 行，用 | 分行，每行最多 5 个汉字，例如 "学习|周报"');
  const names = [...themes().flatMap(t => [t.name, t.id])].map(n => n.toLowerCase().replace(/[^a-z]/g, ''));
  if (names.includes(lines.join('').toLowerCase().replace(/[\s-]/g, ''))) die('标题不能是主题名，要写和卡片内容有关的短标题');
  if (!fs.existsSync(plate)) die('找不到海报底版：' + plate);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cover-')), page = path.join(dir, 'page.html'), shot = path.join(dir, 'shot.png'), esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  try {
    fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden}body{width:${W}px;height:${H}px;background:url(data:image/png;base64,${fs.readFileSync(plate).toString('base64')});position:relative}p{position:absolute;left:72px;bottom:48px;margin:0;font:700 136px/154px "PingFang SC","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif;color:#111;white-space:nowrap}</style><p>${lines.map(esc).join('<br>')}</p>`);
    for (const b of BROWSERS) {
      const fox = /firefox/i.test(b), url = pathToFileURL(page).href;
      const r = spawnSync(b, fox ? ['--headless', '--no-remote', '--profile', dir, `--window-size=${W},${H}`, '--screenshot', shot, url] : ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${dir}`, `--window-size=${W},${H}`, `--screenshot=${shot}`, url], { timeout: 40000, stdio: 'ignore' });
      if (r.error && r.error.code === 'ENOENT' || !fs.existsSync(shot)) continue;
      const png = fs.readFileSync(shot); if (png.length < 33 || png.readUInt32BE(16) !== W || png.readUInt32BE(20) !== H) continue;
      fs.copyFileSync(shot, out); console.log('已生成', out, '（打开看一眼：没有中文字体时会显示成方块）'); return;
    }
    fs.copyFileSync(plate, out); console.log('没有可用的浏览器，已输出无字海报', out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const themes = () => JSON.parse(fs.readFileSync(opt.themes || path.join(here, 'themes.json'), 'utf8')).themes;
const colours = t => ({ fill: rgb(t.cover.fillHex), line: rgb(t.cover.lineHex) });
if (!opt.out) die('缺少 --out');
if (mode === 'title') {
  const t = themes().find(v => v.id === opt.theme) || die('title 要用 --theme 指定主题');
  title(opt.text, path.join(path.dirname(opt.themes || path.join(here, 'themes.json')), 'art/plates', t.id + '.png'), opt.out);
} else if (mode === 'all') { fs.mkdirSync(opt.out, { recursive: true }); for (const t of themes()) { const { fill, line } = colours(t), f = motif(t.cover.motif); png(fill, (x, y) => [f(x, y), line], path.join(opt.out, t.id + '.png')); } console.log('已重画全部主题封面'); }
else {
  const t = opt.theme && (themes().find(v => v.id === opt.theme) || die('没有这个主题：' + opt.theme));
  const c = t ? colours(t) : { fill: rgb(opt.fill), line: rgb(opt.line) }, mute = opt.mute ? rgb(opt.mute) : mix(c.fill, c.line, mode === 'arcs' ? .5 : .32);
  const f = mode === 'bars' ? bars((opt.values || '').split(',').map(v => v.trim() === '' ? NaN : +v), c.line, mute) : mode === 'arcs' ? arcs(+opt.done, +opt.total, c.line, mute)
    : mode === 'motif' ? (m => (x, y) => [m(x, y), c.line])(motif(opt.motif || (t && t.cover.motif) || 'waves')) : die('用法见文件开头：title | bars | arcs | motif | all');
  png(c.fill, f, opt.out); console.log('已生成', opt.out);
}
