#!/usr/bin/env bash
# 复现 2026-12-21 的三维度实验。需要 Node.js 18+。在仓库任意位置运行均可；所有输出写进临时目录，不碰仓库里的 memory/。
set -u
D=$(cd "$(dirname "$0")" && pwd); S=$D/../../../templates/study-notes-card; TH=$D/../../../templates/board-themes-30/themes.json
W=$(mktemp -d); export MEMORY_DIR=$W/mem; mkdir -p "$MEMORY_DIR"
P=$D/week.json; edit(){ node -e "const p=JSON.parse(require('fs').readFileSync('$P','utf8'));$1;require('fs').writeFileSync('$2',JSON.stringify(p))"; }
echo "### E1 空记忆：门禁"; mkdir "$W/r0"; cp "$P" "$W/r0/plan.json"; node "$S/scripts/gate.cjs" "$W/r0/plan.json"; echo "exit=$?"
echo "### E1 用户挑了一版后给的反馈（第1轮）"; mkdir "$W/r1"; cat > "$W/r1/feedback.json" <<'J'
{"iter":1,"task":"周报","items":[
 {"key":"accent","say":"我们团队选了薄荷那一版，以后统一用薄荷色（accent 用 mint）。"},
 {"key":"palette","say":"我喜欢 Cobalt Syllabus 那种钴蓝配色，周报都用它。"},
 {"key":"first_glance","say":"首屏只放一个焦点：结论条，指标别抢。"}]}
J
node "$S/scripts/remember.cjs" 1 "$W/r1"; echo "--- notes.md"; cat "$MEMORY_DIR/notes.md"
echo "--- rubric checks"; node -e "for(const i of JSON.parse(require('fs').readFileSync('$MEMORY_DIR/rubric.json','utf8')).items)console.log(i.id, JSON.stringify(i.check))"
echo "### E1 第2轮：同一份周报计划（accent butter）过门禁"; mkdir "$W/r2"; cp "$P" "$W/r2/plan.json"; node "$S/scripts/gate.cjs" "$W/r2/plan.json"; echo "exit=$?"
echo "### E1 按记忆改成 mint 再跑"; edit "p.accent='mint'" "$W/r2/plan.json"; node "$S/scripts/gate.cjs" "$W/r2/plan.json" --applies first_glance; echo "exit=$?"
echo "### E1 想把挑中的钴蓝配色写进计划"; edit "p.accent='cobalt'" "$W/cobalt.json"; node "$S/scripts/compose.cjs" "$W/cobalt.json" "$W/cobalt-out"; echo "exit=$?"
echo "### E2 同一计划生成3次"; for i in 1 2 3; do node "$S/scripts/compose.cjs" "$P" "$W/run$i" >/dev/null; sha256sum "$W/run$i/card.json" | cut -c1-64; done
echo "### E3 数字互相矛盾：结论条和指标写 209 分钟、17/25 节，趋势周三改成 52、进度改成 18/25"
edit "p.blocks[2].values[2]=52;p.blocks[3].done=18" "$W/bad.json"
node "$S/scripts/compose.cjs" "$W/bad.json" "$W/bad-out"; echo "compose exit=$?"
node -e "const t=require('fs').readFileSync('$W/bad-out/card.json','utf8').replace(/\\\\u00a0|\u00a0/g,' ').replace(/<[^>]+>|\*\*/g,'');for(const k of ['209 分钟','240 分钟','17 节','18 节','8 节','7 节','68%','72%'])console.log(k, (t.match(new RegExp('(?<![0-9])'+k,'g'))||[]).length)"
echo "### E3 硬门禁能拦的：删掉周日、已完成超过总数、23字标题"
edit "p.blocks[2].values.pop()" "$W/h1.json"; node "$S/scripts/compose.cjs" "$W/h1.json" "$W/h1o"; echo "exit=$?"
edit "p.blocks[3].done=26" "$W/h2.json"; node "$S/scripts/compose.cjs" "$W/h2.json" "$W/h2o"; echo "exit=$?"
edit "p.title='一二三四五六七八九十一二三四五六七八九十一二三'" "$W/h3.json"; node "$S/scripts/compose.cjs" "$W/h3.json" "$W/h3o"; echo "exit=$?"
echo "### E4 同一份周报换上 board-themes-30 的四套主题（临时技能副本，不改模板）"
for t in cobalt-syllabus olive-grove night-bento swiss-lime; do node "$D/bridge.cjs" "$S" "$TH" $t "$W/skill-$t"; node "$W/skill-$t/scripts/compose.cjs" "$P" "$W/week-$t" >/dev/null && echo "$t compose ok"; done
node "$S/scripts/compose.cjs" "$P" "$W/week-study" >/dev/null
echo "五张卡片：临时目录下的 week-*/card.json；出图用同目录的 shoot.py"
