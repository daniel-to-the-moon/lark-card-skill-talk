// Offline, deterministic component examples. No browser, renderer or account required.
import { announcementDemo } from './announcement-demo.mjs';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const html = process.argv.includes('--html');
const log = html ? console.error : console.log;
const load = name => JSON.parse(readFileSync(new URL('../samples/' + name + '.card.json', import.meta.url)));
const select = (card, tag) => card.body.elements.find(x => x.tag === tag);
const escape = v => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const text = s => escape(s.replace(/<[^>]+>|\*\*/g, ''));
const num = n => n.toLocaleString('en-US');

const selfCheck = load('announcement-check');
const teamCheck = load('announcement-form');
const tasks = container => container.elements.filter(n=>n.tag==='checker');
const form = select(teamCheck, 'form');
assert.equal(tasks(selfCheck.body).length, 2);
assert.deepEqual(tasks(selfCheck.body), tasks(form));
assert.ok(tasks(form).every(item => item.name && !item.behaviors && item.checked === false));
assert.equal(new Set(tasks(form).map(t=>t.name)).size, 2);
assert.ok(form.elements.some(n=>n.tag==='button' && n.form_name===form.name && n.form_action_type==='submit'));
log('自查与团队版 · 两项任务及顺序一致，团队版有表单提交按钮，未连接回调。');
const fold = load('release-review-fold');
const open = structuredClone(fold);
const panel = select(open, 'collapsible_panel');
assert.equal(panel.expanded, false);
panel.expanded = true;
const restored = structuredClone(open);
select(restored, 'collapsible_panel').expanded = false;
assert.deepEqual(restored, fold);
log('发布复盘 · 「' + panel.header.title.content + '」由默认收起改为默认展开。');
log('已比对整张卡，只有 expanded 从 false 变为 true。');

const light = load('trend-line-chart');
const dark = structuredClone(light);
const chart = card => select(card, 'chart').chart_spec;
const points = chart(light).data.values;
assert.deepEqual(points, [5200, 5600, 6100, 6000, 6800, 7300].map((users, i) => ({ month: i + 1 + '月', users })));
const styles = [
  ['background', '#1B2230'],
  ['color.0', '#87B6FF'],
  ['label.style.fill', '#F3F6FC'],
  ['axes.0.label.style.fill', '#BCC8DC'],
  ['axes.0.domainLine.style.stroke', '#5C6E88'],
  ['axes.1.title.style.fill', '#BCC8DC'],
  ['axes.1.label.style.fill', '#BCC8DC'],
  ['axes.1.grid.style.stroke', '#39475B']
];
function palette(spec, restore) {
  for (const [path, color] of styles) {
    const keys = path.split('.');
    const key = keys.pop();
    const parent = obj => keys.reduce((v, k) => v[k], obj);
    assert.match(parent(spec)[key], /^#[0-9a-f]{6}$/i);
    parent(spec)[key] = restore ? parent(chart(light))[key] : color;
  }
}
palette(chart(dark), false);
assert.deepEqual(chart(dark).data.values, points);
assert.ok(Array.isArray(chart(dark).color));
const check = structuredClone(dark);
palette(chart(check), true);
assert.deepEqual(check, light);
const drops = points.filter((p, i) => i && p.users < points[i-1].users);
assert.deepEqual(drops, [points[3]]);
const net = points.at(-1).users - points[0].users;
const decline = points[2].users - points[3].users;
const insight = '6 月比 1 月增加 ' + num(net) + '（+' + (net * 100 / points[0].users).toFixed(1) + '%），只有 4 月比 3 月回落 ' + decline + '。';
log('活跃用户 · 浅色与暗色对照，只有图表的 8 处颜色变化。');
log('月份和数值逐项一致 · ' + points.map(p => p.month + ' ' + num(p.users)).join(' / '));
log(insight);

// Only the inspected, installed copy can run, never an executable from the samples or a bundle.
const skill = ['create-lark-card', 'create-theme-card'].map(n => join(homedir(), '.agents', 'skills', n)).find(d => existsSync(d)) ?? join(homedir(), '.agents', 'skills', 'create-lark-card');
const script = join(skill, 'scripts', 'validate_card.ts');
const digest = 'e8d6f7d4afb6933d9d49b44333469e4b1763fe290f153d8278592ba097de2f38';
const verified = existsSync(script) && createHash('sha256').update(readFileSync(script)).digest('hex') === digest;
if (verified) {
  for (const [name, card] of [['默认收起', fold], ['默认展开', open], ['浅色图表', light], ['暗色图表', dark], ['发布前自查', selfCheck], ['团队检查表单', teamCheck]]) {
    const run = spawnSync(process.execPath, [script, '--json', '--schema', join(skill,'references/card-schema.json')], {
      input: JSON.stringify(card), encoding: 'utf8', timeout: 15000
    });
    if (run.status !== 0 || !run.stdout) throw new Error(name + '未通过结构校验或校验器未能运行。');
    const report = JSON.parse(run.stdout);
    assert.equal(report.valid, true);
    assert.equal(report.errors.length, 0);
    log(name + ' · 结构校验通过，退出码 0，错误 0 项。');
  }
} else {
  log('未找到本次核验的本地校验器。仅完成字段与数据对照，跳过结构校验。');
}
log('此演示不调用飞书，未验证客户端渲染或发送。');

function review(card) {
  const parts = card.body.elements;
  const group = select(card, 'collapsible_panel');
  return `<h3>${text(parts[0].text.content)}</h3>
    ${parts.slice(1,6).map(item=>'<p>'+text(item.content)+'</p>').join('')}
    <details ${group.expanded ? 'open' : ''}><summary>${text(group.header.title.content)}</summary>
      <p>${text(group.elements[0].content)}</p></details>`;
}

function plot(card) {
  const { background, data, label, color, axes } = chart(card);
  const [xAxis, yAxis] = axes;
  const x = i => 68 + i * 85;
  const y = n => 245 - (n - 5000) / 12;
  const coords = data.values.map(({users}, i) => [x(i), y(users)]);
  return `<svg viewBox="0 0 560 300" role="img" aria-label="${escape(insight)}" style="background:${background}">
    <g fill="${yAxis.label.style.fill}" text-anchor="end" font-size="14">
      ${[5000,6000,7000].map(n => `<path d="M50 ${y(n)}H535" stroke="${yAxis.grid.style.stroke}"/><text x="45" y="${y(n)+4}">${num(n)}</text>`).join('')}
    </g>
    <path d="M50 261H535" stroke="${xAxis.domainLine.style.stroke}"/>
    <polyline fill="none" points="${coords.join(' ')}" stroke="${color[0]}" stroke-width="4"/>
    ${coords.map(([cx,cy],i)=>`<circle cx="${cx}" cy="${cy}" r="5" fill="${color[0]}"/>
      <text x="${cx}" y="${cy-14}" fill="${label.style.fill}">${num(data.values[i].users)}</text>
      <text x="${cx}" y="285" fill="${xAxis.label.style.fill}">${data.values[i].month}</text>`).join('')}
    <text x="334" y="195" fill="${label.style.fill}" font-size="16">4 月少 ${decline} 人</text>
  </svg>`;
}
if (html) console.log(`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>飞书卡片 Skill 实操练习</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:950px;padding:26px 5% 60px;color:#172b42;background:#f7f9fc;font:17px/1.65 system-ui,sans-serif}
h1{font-size:clamp(28px,5vw,44px);margin:0}h2{margin:38px 0 10px;font-size:24px}h3{font-size:21px;margin:0}
section{background:white;border:1px solid #dbe3ed;border-radius:14px;padding:clamp(12px,3vw,28px)}
p{white-space:pre-line;margin:8px 0}p:nth-of-type(2),p:nth-of-type(4){font-weight:bold;margin-top:18px}
small,section p:first-of-type{color:#50647d}summary,label{cursor:pointer}details{background:#f1f4f8;padding:12px 16px;border-radius:8px;margin-top:20px}
summary{list-style:none;font-weight:600}summary::-webkit-details-marker{display:none}summary::after{content:'⌄';float:right}details[open] summary::after{transform:rotate(180deg)}
svg{width:100%;display:block;border-radius:8px;text-anchor:middle;font-size:18px;font-weight:600}
input{position:absolute;opacity:0}label{display:inline-block;padding:8px 15px;margin-bottom:10px;border-radius:7px}
input:checked+label{color:white;background:#2457ae}input:focus-visible+label{outline:3px solid #e37916}
section{display:none}#folded:checked~.folded,#expanded:checked~.expanded,#light:checked~.light,#dark:checked~.dark{display:block}
.dark{background:#1b2230;color:#f3f6fc}
</style>
<h1>飞书卡片 Skill 实操练习</h1>
<small>离线示意，按样例字段绘制。页面中的排版、箭头和回落标注只用于讲解，飞书客户端效果需另验。</small>
<h2>谁需要一眼看到发布记录？</h2>
<div>
<input id="folded" name="panel" type="radio" checked><label for="folded">默认收起</label>
<input id="expanded" name="panel" type="radio"><label for="expanded">默认展开</label>
<section class="folded">${review(fold)}</section><section class="expanded">${review(open)}</section>
</div>
<h2>换成暗色后，哪一个月仍在回落？</h2>
<div>
<input id="light" name="chart" type="radio" checked><label for="light">浅色</label>
<input id="dark" name="chart" type="radio"><label for="dark">暗色</label>
<section class="light"><h3>上半年活跃用户趋势</h3>${plot(light)}</section>
<section class="dark"><h3>上半年活跃用户趋势</h3>${plot(dark)}</section>
</div>
<p>${escape(insight)}</p>
<script>document.querySelectorAll('[name="panel"]').forEach(r=>r.onchange=()=>document.querySelector('.'+r.id+' details').open=r.id==='expanded');</script>
${announcementDemo()}
</html>`);
