// 离线回归：node --test tools/preview-card.test.mjs
// 覆盖 2026-12-16 真机对照发现的两处离线预览错误（讲座通知 i07）：
// markdown 里的 <text_tag> 被原样打印；1px 宽的竖分隔列被画成大块灰色。
import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const tool = join(root, 'tools/preview-card.mjs');
const i07 = join(root, 'evidence/2026-12-16-memory/runs/i07/out/card.json');
const preview = (file, ...flags) => execFileSync(process.execPath, [tool, file, ...flags], { encoding: 'utf8' });
const fixture = card => { const f = join(mkdtempSync(join(tmpdir(), 'preview-card-')), 'card.json'); writeFileSync(f, JSON.stringify(card)); return f; };
// 每个 column 渲染成一个以 flex: 开头的 div，取出它的 style 便于断言
const columnStyles = html => [...html.matchAll(/<div style="(flex:[^"]*)"/g)].map(m => m[1]);

test('i07：<text_tag> 画成橙色标签，不再露出原文', () => {
  const html = preview(i07);
  assert.doesNotMatch(html, /text_tag/);
  assert.match(html, /<span style="display:inline-block;[^"]*border-radius:4px;[^"]*background:#FEEAD2;color:#C25705">日程 ↗<\/span>/);
});

test('i07：1px 竖分隔列按 1px 占位，不再按比例撑成色块', () => {
  const cols = columnStyles(preview(i07));
  const rule = cols.filter(s => s.includes('background:#E9E2DE'));
  assert.equal(rule.length, 1);
  assert.match(rule[0], /^flex:0 0 1px;width:1px;/);
  // 同一卡片里 41px 的日期列、44px 的标签列也按固定宽度
  assert(cols.some(s => s.startsWith('flex:0 0 41px;width:41px;')));
  assert(cols.some(s => s.startsWith('flex:0 0 44px;width:44px;')));
});

test('暗色模式下 <text_tag> 同样不露原文', () => {
  const html = preview(i07, '--dark');
  assert.doesNotMatch(html, /text_tag/);
  assert.match(html, /background:#C2570540;color:#FEEAD2">日程 ↗<\/span>/);
});

test('未知颜色或无颜色的 <text_tag> 按 neutral 画；与 <font>、加粗并存；weighted 和 auto 列不变', () => {
  const f = fixture({ schema: '2.0', body: { elements: [{ tag: 'column_set', columns: [
    { tag: 'column', width: 'weighted', weight: 2, elements: [{ tag: 'markdown', content: "**标题** <text_tag color='no-such'>甲</text_tag> <text_tag>乙</text_tag> <font color='red'>丙</font>" }] },
    { tag: 'column', width: 'auto', elements: [] },
    { tag: 'column', width: '16px', elements: [] },
  ] }] } });
  const html = preview(f);
  assert.doesNotMatch(html, /text_tag/);
  assert.equal(html.match(/background:#EFF0F1;color:#646A73">[甲乙]<\/span>/g)?.length, 2);
  assert.match(html, /<b>标题<\/b>/);
  assert.match(html, /<span style="color:#F54A45">丙<\/span>/);
  assert.deepEqual(columnStyles(html).map(s => s.split(';min-width')[0]), ['flex:2', 'flex:0 0 auto', 'flex:0 0 16px;width:16px']);
});

test('手机宽度叠放时，固定像素列只定宽度、不占高度', () => {
  const f = fixture({ schema: '2.0', body: { elements: [{ tag: 'column_set', flex_mode: 'stretch', columns: [
    { tag: 'column', width: 'weighted', weight: 1, elements: [{ tag: 'markdown', content: '甲' }] },
    { tag: 'column', width: '1px', background_style: 'grey', elements: [] },
  ] }] } });
  const cols = columnStyles(preview(f, '--width', '375'));
  assert.equal(cols[1].split(';min-width')[0], 'flex:none;width:1px');
});

test('图片占位按卡片写的尺寸：固定像素按原值，比例按宽度换算', () => {
  const card = { schema: '2.0', body: { elements: [
    { tag: 'img', img_key: 'img_v3_x', size: '40px 40px', corner_radius: '10px' },
    { tag: 'img', img_key: 'img_v3_y', size: '77:29', corner_radius: '12px' },
  ] } };
  const html = preview(fixture(card), '--width', '375');
  assert.match(html, /width:40px;height:40px;flex:none;[^"]*border-radius:10px/);
  assert.match(html, /width:100%;aspect-ratio:77\/29;[^"]*border-radius:12px/);
});
