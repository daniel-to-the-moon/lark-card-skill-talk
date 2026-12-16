#!/usr/bin/env python3
# replay2.py <到第几轮>：用第二版休眠规则重放。某轮若 runs2/iNN 存在（重跑过）就用它，否则用第一版的记录。
# 每轮前比较第二版与第一版的生成前必读；不同就停下，提示这一轮需要重跑。
import json, os, shutil, subprocess, sys
S = os.environ['EXP']; N = 'node'
upto = int(sys.argv[1]); MEM = S + '/skill2/memory'
tasks = {t['id']: t for t in json.load(open(S + '/judge/tasks.json', encoding='utf8'))}
for f in ('rubric.json', 'notes.md', 'log.jsonl'):
    p = os.path.join(MEM, f); os.path.exists(p) and os.remove(p)
def items(notes): return sorted(l.split(']')[0] for l in notes.splitlines() if l.startswith('- ['))
for i in range(1, upto + 1):
    v2notes = open(MEM + '/notes.md', encoding='utf8').read() if os.path.exists(MEM + '/notes.md') else ''
    v1notes = open(f'{S}/snap/i{i-1:02d}/notes.md', encoding='utf8').read() if i > 1 else ''
    rerun = f'{S}/runs2/i{i:02d}'
    if items(v2notes) != items(v1notes) and not os.path.exists(rerun + '/feedback.json'):
        print(f'STOP {i}: 必读不同 v1={items(v1notes)} v2={items(v2notes)}'); sys.exit(0)
    if os.path.exists(rerun + '/feedback.json'): src = rerun; tag = 'rerun'
    else:
        src = f'{S}/replay/i{i:02d}'; shutil.rmtree(src, ignore_errors=True); shutil.copytree(f'{S}/runs/i{i:02d}', src); tag = 'v1'
        if not os.path.exists(src + '/draft-feedback.json'): shutil.copy(src + '/draftcheck/feedback.json', src + '/draft-feedback.json')
        appl = ['accent', 'summary'] + (['periodic_conclusion'] if tasks[i]['periodic'] else [])
        with open(src + '/gate-log.jsonl', 'a') as f: f.write(json.dumps({'failed': [], 'applicable': appl, 'replay': True}) + '\n')
    out = subprocess.run([N, S + '/skill2/scripts/remember.cjs', str(i), src], env={**os.environ, 'MEMORY_DIR': MEM}, capture_output=True, text=True).stdout.strip()
    os.makedirs(f'{S}/snap2/i{i:02d}', exist_ok=True)
    for f in ('rubric.json', 'notes.md', 'log.jsonl'): shutil.copy(f'{MEM}/{f}', f'{S}/snap2/i{i:02d}/')
    print(i, tag, out)
