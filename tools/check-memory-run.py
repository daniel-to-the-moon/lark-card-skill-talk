#!/usr/bin/env python3
"""汇总 2026-12-16 记忆迭代实验。用法：python3 tools/check-memory-run.py [证据目录]"""
import json, os, sys
EV = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'evidence', '2026-12-16-memory')
def j(p, d=None):
    try:
        with open(p, encoding='utf8') as f: return json.load(f)
    except Exception: return d
def gate(p):
    try: return [json.loads(l) for l in open(p, encoding='utf8') if l.strip()]
    except Exception: return []
rows = []
print('| 轮 | 任务 | 首稿问题 | 门禁运行 | 门禁脚本拦截 | 交付稿问题 | 用户指出 | 之后活跃 | 之后休眠 |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for i in range(1, 21):
    r = os.path.join(EV, 'runs', f'i{i:02d}')
    d = j(os.path.join(r, 'draft-feedback.json')) or j(os.path.join(r, 'draftcheck', 'feedback.json'), {'items': []}); f = j(os.path.join(r, 'feedback.json'), {'items': []})
    g = gate(os.path.join(r, 'gate-log.jsonl')); hits = sorted({x for e in g for x in e['failed']})
    rub = j(os.path.join(EV, 'snap', f'i{i:02d}', 'rubric.json'), {'items': []})
    act = [x['id'] for x in rub['items'] if x.get('status') == 'active']; dor = [x['id'] for x in rub['items'] if x.get('status') == 'dormant']
    rows.append((i, len(d['items']), len(f['items'])))
    print(f"| {i} | {i} | {len(d['items'])} | {len(g)} | {'、'.join(hits) or '—'} | {len(f['items'])} | {'、'.join(x['key'] for x in f['items']) or '—'} | {'、'.join(act) or '—'} | {'、'.join(dor) or '—'} |")
print()
print('首稿问题合计', sum(r[1] for r in rows), '；交付稿问题合计', sum(r[2] for r in rows))
print('交付稿有问题的轮次', [r[0] for r in rows if r[2]])
events=[]; prev={}
for i in range(1, 21):
    rub = j(os.path.join(EV, 'snap', f'i{i:02d}', 'rubric.json'), {'items': []})
    for x in rub['items']:
        st = x.get('status')
        if prev.get(x['id']) != st and x['id'] in prev: events.append(f"第 {i} 轮 {x['id']} → {'休眠' if st == 'dormant' else '恢复活跃'}")
        prev[x['id']] = st
    last = rub
print('状态变化：' + '；'.join(events))
print('硬门禁候选：', [x['id'] for x in last['items'] if x.get('hard_candidate')] or '无')
print('最终 rubric 条目：', [(x['id'], x['count'], x.get('gate_hits', 0), x['status']) for x in last['items']], '（id、被用户指出次数、门禁拦下次数、状态）')
print()
print('## 对照：前 5 个任务，空记忆 vs 最终记忆（按第 21 轮时的团队偏好评判）')
print('| 任务 | 空记忆·首稿 | 空记忆·交付 | 最终记忆·首稿 | 最终记忆·交付 |')
print('| --- | --- | --- | --- | --- |')
tot = [0, 0, 0, 0]
for t in range(1, 6):
    c = []
    for arm in ('cE', 'cF'):
        r = os.path.join(EV, 'runs', f'{arm}{t:02d}')
        for name in ('draft-feedback.json', 'feedback.json'):
            x = j(os.path.join(r, name), {'items': []}); c.append(x['items'])
    for k in range(4): tot[k] += len(c[k])
    print(f"| {t} | " + ' | '.join(f"{len(x)}（{'、'.join(i['key'] for i in x)}）" if x else '0' for x in c) + ' |')
print(f"| 合计 | {tot[0]} | {tot[1]} | {tot[2]} | {tot[3]} |")

print()
print('## 第二版休眠规则：重放加重跑（v2/）')
print('第二版下「生成前必读」和第一版不同的轮次才重跑；其余轮次必读相同，沿用第一版的记录。')
print('| 轮 | 来源 | 首稿问题 | 交付稿问题 | 记录后活跃 | 记录后休眠 |')
print('| --- | --- | --- | --- | --- | --- |')
V2 = os.path.join(EV, 'v2'); tot2 = [0, 0]
for i in range(1, 21):
    r2 = os.path.join(V2, 'runs', f'i{i:02d}'); rerun = os.path.isdir(r2); r = r2 if rerun else os.path.join(EV, 'runs', f'i{i:02d}')
    d = j(os.path.join(r, 'draft-feedback.json'), {'items': []}); f = j(os.path.join(r, 'feedback.json'), {'items': []})
    rub = j(os.path.join(V2, 'snap', f'i{i:02d}', 'rubric.json'), {'items': []})
    tot2[0] += len(d['items']); tot2[1] += len(f['items'])
    act = [x['id'] for x in rub['items'] if x.get('status') == 'active']; dor = [x['id'] for x in rub['items'] if x.get('status') == 'dormant']
    print(f"| {i} | {'重跑' if rerun else '沿用'} | {len(d['items'])} | {len(f['items'])} | {'、'.join(act) or '—'} | {'、'.join(dor) or '—'} |")
print(f'首稿问题合计 {tot2[0]}；交付稿问题合计 {tot2[1]}')
