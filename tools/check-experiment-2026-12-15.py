#!/usr/bin/env python3
"""复核 evidence/2026-12-15 的实验结果。

用法（在仓库根目录）：
  python3 tools/check-experiment-2026-12-15.py --skill <解压后的 create-theme-card 目录> [--node <node 可执行文件>]

--skill 用仓库里的候选包 candidates/2026-12-14-create-theme-card/create-theme-card-iterated-20261214-v2.zip 解压得到。
校验器需要 Node 22.6 以上（用 --experimental-strip-types 直接运行 TypeScript）。
不传 --skill 时跳过校验，只做结构比对和模板脚本复跑。全程离线，不发送任何消息。
"""
import argparse, collections, hashlib, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EV = os.path.join(ROOT, 'evidence', '2026-12-15')
TASKS = ['T1', 'T2', 'T2b', 'T3', 'T4']


def load(p):
    with open(p, encoding='utf8') as f:
        return json.load(f)


def tags(o, acc=None):
    acc = [] if acc is None else acc
    if isinstance(o, dict):
        if 'tag' in o:
            acc.append(o['tag'])
        for v in o.values():
            tags(v, acc)
    elif isinstance(o, list):
        for v in o:
            tags(v, acc)
    return acc


def flat(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from flat(v, p + '/' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from flat(v, p + '/' + str(i))
    else:
        yield p, o


def validate(node, skill, path):
    with open(path, 'rb') as f:
        r = subprocess.run([node, '--experimental-strip-types', '--no-warnings',
                            os.path.join(skill, 'scripts', 'validate_card.ts'), '--json'],
                           stdin=f, capture_output=True, text=True)
    res = json.loads(r.stdout)
    errs = res.get('errors', [])
    house = collections.Counter(e['keyword'] for e in errs if e['keyword'].startswith('houseRule'))
    schema = [e for e in errs if not e['keyword'].startswith('houseRule')]
    return res['valid'], len(schema), house


def part1(node, skill):
    print('## 1. 不用 Skill（N1、N2）与用 Skill（S1、S2）')
    for arm in ['N1', 'N2', 'S1', 'S2']:
        for t in TASKS:
            for kind in (['draft', 'card'] if arm.startswith('S') else ['card']):
                p = os.path.join(EV, arm, f'{t}.{kind}.json')
                if not os.path.exists(p):
                    continue
                n = len(tags(load(p)))
                if skill:
                    ok, s, h = validate(node, skill, p)
                    print(f'{arm} {t}.{kind}: {"通过" if ok else "不通过"} 结构错误 {s} Skill 规则 {sum(h.values())} {dict(h)} 节点 {n}')
                else:
                    print(f'{arm} {t}.{kind}: 节点 {n}')
    print('\n同组两次运行的组件标签序列是否相同：')
    for a, b in [('N1', 'N2'), ('S1', 'S2')]:
        same = [t for t in TASKS if tags(load(os.path.join(EV, a, f'{t}.card.json'))) == tags(load(os.path.join(EV, b, f'{t}.card.json')))]
        print(f'  {a}/{b}: 相同 {same or "无"}')
    print('\nT2 → T2b 改动的字段：')
    for arm in ['N1', 'N2', 'S1', 'S2']:
        x = dict(flat(load(os.path.join(EV, arm, 'T2.card.json'))))
        y = dict(flat(load(os.path.join(EV, arm, 'T2b.card.json'))))
        d = [k for k in set(x) | set(y) if x.get(k) != y.get(k)]
        print(f'  {arm}: {d}')


def part2(node):
    print('\n## 2. 模板一致性：脚本生成（B）与锁模板让模型改（A1–A3）')
    compose = os.path.join(ROOT, 'templates', 'study-notes-card', 'scripts', 'compose.cjs')
    hashes = []
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(5):
            out = os.path.join(tmp, f'n{i}')
            subprocess.run([node, compose, os.path.join(EV, 'B', 'new.plan.json'), out], check=True, capture_output=True)
            with open(os.path.join(out, 'card.json'), 'rb') as f:
                hashes.append(hashlib.sha256(f.read()).hexdigest()[:16])
    print('脚本生成 5 次的 SHA-256 前 16 位：', hashes, '全部相同' if len(set(hashes)) == 1 else '不完全相同')
    ref = dict(flat(load(os.path.join(EV, 'B', 'new.card.json'))))
    for a in ['A1', 'A2', 'A3']:
        x = dict(flat(load(os.path.join(EV, a, 'card.json'))))
        d = sorted(k for k in set(x) | set(ref) if x.get(k) != ref.get(k))
        print(f'{a} 与脚本输出不同的字段 {len(d)} 个：')
        for k in d:
            print(f'    {k[-80:]}  模型={str(x.get(k))[:40]!r}  脚本={str(ref.get(k))[:40]!r}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--skill')
    ap.add_argument('--node', default='node')
    a = ap.parse_args()
    part1(a.node, a.skill)
    part2(a.node)
