#!/usr/bin/env node
// node tools/check-restoration.mjs [报告文件或 -]   使用 - 从标准输入读取。
import { readFileSync } from 'node:fs';

class ReportError extends Error {}
function check(ok, message) {
  if (!ok) throw new ReportError(message);
}

function section(text, number) {
  const sections = text.split(/^#{1,6}\s+/m).filter(s => s.startsWith(number + ' '));
  check(sections.length === 1, `第 ${number} 节缺失或重复。`);
  return sections[0];
}

const scoreColumns = ['GPT 第一轮', 'GPT 第二轮', 'Claude 第一轮', 'Claude 第二轮'];
function table(text, number, prefix) {
  const rows = text.split('\n').map(s => s.trim()).filter(s => s.startsWith('|'))
    .map(s => s.slice(1).replace(/\|$/, '').split('|').map(v => v.trim().replaceAll('**', '')));
  const [header, separator, ...data] = rows;
  const columns = [...prefix, ...scoreColumns];
  check(header?.join('|') === columns.join('|') && separator?.length === columns.length
    && separator.every(v => /^:?-+:?$/.test(v)), `第 ${number} 节表头或分隔行有误。`);
  check(data.every(row => row.length === columns.length && row.every(Boolean)),
    `第 ${number} 节有缺失或多余的单元格。`);
  return data;
}

function audit(text) {
  const summary = section(text, '3.2');
  const totals = table(summary, '3.2', ['维度']).filter(row => row[0] === '总分');
  check(totals.length === 1, '第 3.2 节总分行缺失或重复。');
  const scores = new Map();
  const rows = table(section(text, '3.4'), '3.4', ['编号', '类型', '参照 UI']);
  for (const [id, , , ...values] of rows) {
    check(/^R(?:0[1-9]|[1-4]\d|50)$/.test(id), '第 3.4 节编号须在 R01 至 R50 之间。');
    check(!scores.has(id), `第 3.4 节编号 ${id} 重复。`);
    // 逐张分数最多一位小数。以十分之一分为单位累加，最后才舍入。
    scores.set(id, values.map((v, i) => {
      check(/^[1-5](?:\.\d)?$/.test(v) && Number(v) <= 5, `${id} 的 ${scoreColumns[i]} 分数无效。`);
      return Math.round(Number(v) * 10);
    }));
  }
  check(scores.size === 50, `第 3.4 节应有 50 张卡片，实际 ${scores.size} 张。`);
  const values = [...scores.values()];
  const sum = fn => values.reduce((n, row) => n + fn(row), 0);
  const mean = fn => (Math.round(sum(fn) * 10 / scores.size) / 100).toFixed(2);
  const lines = [];
  const gain = summary.match(/总分都提升\s*\+(\d+\.\d+)/)?.[1];
  for (const [name, i] of [['GPT', 0], ['Claude', 2]]) {
    const first = mean(r => r[i]);
    const second = mean(r => r[i + 1]);
    const delta = mean(r => r[i + 1] - r[i]);
    check(first === totals[0][i + 1] && second === totals[0][i + 2] && delta === gain,
      `${name} 均分或增幅与第 3.2 节不符，复算为 ${first} → ${second}（+${delta}）。`);
    const counts = [1, 0, -1].map(sign => values.filter(r => Math.sign(r[i + 1] - r[i]) === sign).length);
    const claim = summary.match(new RegExp(name + ' 认为 (\\d+) 张变好、(\\d+) 张持平(?:、(\\d+) 张变差)?[。；]'));
    check(claim && counts.every((n, j) => n === Number(claim[j + 1] ?? 0)),
      `${name} 升平降数量与第 3.2 节不符，复算为 ${counts.join(' / ')}。`);
    lines.push(`${name}  ${first} → ${second}（+${delta}）  上升 ${counts[0]}，持平 ${counts[1]}，下降 ${counts[2]}`);
  }
  const [a, b, c, d] = scores.get('R48');
  check(b > a && d < c, 'R48 未呈现 GPT 上升、Claude 下降的分歧。');
  lines.push(`R48  GPT ${a / 10} → ${b / 10}，Claude ${c / 10} → ${d / 10}`);
  const lower = [...scores].filter(([, r]) => r[3] < r[2]).map(([id]) => id).sort();
  const listed = summary.match(/Claude 认为变差的 (\d+) 张\**（([^）]+)）/);
  check(listed && Number(listed[1]) === lower.length
    && listed[2].match(/R\d+/g)?.sort().join() === lower.join(),
    `第 3.2 节列出的 Claude 降分样本有误，复算为 ${lower.join('、')}。`);

  const correlations = [0, 1].map(i => {
    const meanX = sum(r => r[i]) / scores.size;
    const meanY = sum(r => r[i + 2]) / scores.size;
    const x = r => r[i] - meanX;
    const y = r => r[i + 2] - meanY;
    return (sum(r => x(r) * y(r)) / Math.sqrt(sum(r => x(r) ** 2) * sum(r => y(r) ** 2))).toFixed(2);
  });
  const reported = summary.match(/相关系数第一轮为\s*([\d.]+)，第二轮为\s*([\d.]+)/);
  check(reported && correlations.every((v, i) => v === reported[i + 1]),
    `两轮相关系数与第 3.2 节不符，复算为 ${correlations.join(' / ')}。`);
  lines.push(`两轮 Pearson 相关系数  ${correlations.join(' / ')}`);
  const firstGap = r => Math.abs(r[0] - r[2]);
  const secondGap = r => Math.abs(r[1] - r[3]);
  const gaps = [mean(firstGap), mean(secondGap), mean(r => (firstGap(r) + secondGap(r)) / 2)];
  const stated = summary.match(/第一轮平均绝对分差\s*([\d.]+)\s*分，第二轮\s*([\d.]+)\s*分，两轮合计\s*100\s*对评分的平均绝对分差为\s*([\d.]+)\s*分/);
  check(stated && gaps.every((v, i) => v === stated[i + 1]),
    `第 3.2 节平均绝对分差缺失或不符，第一轮、第二轮与合计复算为 ${gaps.join(' / ')}。`);
  lines.push(`平均绝对分差  第一轮 ${gaps[0]}，第二轮 ${gaps[1]}，合计 100 对 ${gaps[2]}`);
  console.log(['50 张卡片的均分、升平降数量、相关系数和平均绝对分差核对通过。', ...lines].join('\n'));
}

try {
  check(process.argv.length <= 3, '用法 node tools/check-restoration.mjs [报告文件或 -]');
  const file = process.argv[2] ?? new URL('../docs/restoration-report.md', import.meta.url);
  audit(readFileSync(file === '-' ? 0 : file, 'utf8'));
} catch (err) {
  console.error('复算失败。' + (err instanceof ReportError ? err.message : '无法读取报告，请检查输入和读取权限。'));
  process.exitCode = 1;
}
