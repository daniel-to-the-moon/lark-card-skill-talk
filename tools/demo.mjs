// Run from any directory. Only the installed, fingerprinted validator is executed.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';

const args = process.argv.slice(2);
const step = args.includes('--step');
const skill = args.indexOf('--skill');
const root = skill < 0 ? ['create-lark-card', 'create-theme-card'].map(n => join(homedir(), '.agents', 'skills', n)).find(d => existsSync(d)) ?? join(homedir(), '.agents', 'skills', 'create-lark-card') : args[skill + 1];
const sha = data => createHash('sha256').update(data).digest('hex');
const validatorSha = 'e8d6f7d4afb6933d9d49b44333469e4b1763fe290f153d8278592ba097de2f38';

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function validate(card, validator, schema, badIcon = false) {
  // Native TypeScript loading avoids the validator's package-manager shebang.
  const child = spawnSync(process.execPath, [validator, '--json', '--schema', schema], {
    input: JSON.stringify(card), encoding: 'utf8', timeout: 15000
  });
  check(!child.error && child.stdout, '校验器未返回结果。请检查 Node 版本、根 schema 和图标目录。');
  const { valid, errors } = JSON.parse(child.stdout);
  check(Array.isArray(errors) && typeof valid === 'boolean' && valid === (errors.length === 0)
    && child.status === (valid ? 0 : 1), '校验器返回格式或退出码异常。');
  console.log(`   结构${valid ? '通过' : '拦截'}，退出码 ${child.status}，错误 ${errors.length} 项`);
  if (badIcon) {
    const [error] = errors;
    check(errors.length === 1 && error.path === '$.body.elements[0].icon.token'
      && error.keyword === 'houseRule/standardIconRegistry' && error.actual === card.body.elements[0].icon.token,
    '实际结果与预期的图标拦截不符，请核对图标枚举。');
    console.log(`   ${error.path}  ${error.keyword}`);
  } else {
    check(valid, '实际结果与预期的结构通过不符，请核对样例和校验规则。');
  }
}

async function demo() {
  check(root && (skill < 0 || !root.startsWith('--')) && args.length === Number(step) + (skill < 0 ? 0 : 2),
    '用法 node tools/demo.mjs [--step] [--skill 本机已核验的技能目录]');
  const validator = join(root, 'scripts', 'validate_card.ts');
  const schema = join(root, 'references', 'card-schema.json');
  check(sha(readFileSync(validator)) === validatorSha, '校验器与本次回放版本不一致，未执行。可直接展示 docs/demo.md 的实测记录。');

  const source = readFileSync(new URL('../docs/practice.md', import.meta.url), 'utf8');
  const expected = source.match(/^\|\s*G1\s*\|[^\n]*?新增用户\s*([\d,]+)/m)?.[1];
  const raw = readFileSync(new URL('../samples/weekly-report.card.json', import.meta.url), 'utf8');
  const card = JSON.parse(raw);
  const icon = card.body.elements[0].icon;
  const [label, value] = card.body.elements[3].columns[0].elements;
  const summary = card.config.summary;
  const original = icon.token;
  check(expected === '1,280' && original === 'report_outlined' && label.content.includes('新增用户')
    && value.content === `**${expected}**` && summary.content.includes(`新增用户 ${expected}`),
  'G1 或周报样例已变化，请先核对原文、摘要、正文和图标。');

  const prompt = step ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  const pause = () => prompt?.question('按回车继续…');
  try {
    console.log(`G1 原文 · 本周新增用户 ${expected}`);
    console.log(`1  原始周报 · ${original}`);
    validate(card, validator, schema);
    await pause();

    icon.token = 'report_typo_outlined';
    console.log(`2  只改图标 · ${icon.token}`);
    validate(card, validator, schema, true);
    await pause();

    icon.token = original;
    console.log(`3  恢复图标 · ${icon.token}`);
    validate(card, validator, schema);
    await pause();

    const wrong = '1,820';
    summary.content = summary.content.replace(`新增用户 ${expected}`, `新增用户 ${wrong}`);
    value.content = `**${wrong}**`;
    const bodyNumber = value.content.replaceAll('**', '');
    const summaryNumber = summary.content.match(/新增用户\s*([\d,]+)/)?.[1];
    check(bodyNumber === summaryNumber && bodyNumber !== expected, '数字对照未构造成功。');
    console.log(`4  只改新增用户 · 摘要 ${summaryNumber}，正文 ${bodyNumber}`);
    validate(card, validator, schema);
    await pause();

    console.log(`独立核对 · G1 原文 ${expected} ≠ 卡片 ${bodyNumber}，退回修改。`);
  } finally {
    prompt?.close();
  }
}

demo().catch(error => {
  // Do not emit machine-specific paths or raw validator JSON to a shared screen.
  console.error(error.code || error instanceof SyntaxError || error instanceof TypeError
    ? '无法读取演示输入或执行校验器。请检查本机技能目录和 Node 版本，或查看 docs/demo.md。'
    : error.message);
  process.exitCode = 2;
});
