#!/usr/bin/env bash
# 对卡片 Skill 做一次可复现的离线实践，并生成实践记录。
# 用法：
#   bash tools/practice.sh --skill <Skill 根目录> [--eval <评测项目根目录>] [--out <输出目录>]
# 需要 Node 22.18+（可用环境变量 NODE_BIN 指定 node 所在目录）。
# 只做本地运行：不调用模型、不渲染官方预览、不发送消息。
set -u

SKILL=""; EVAL=""; OUT="practice-out"
while [ $# -gt 0 ]; do
  case "$1" in
    --skill) SKILL="$2"; shift 2 ;;
    --eval) EVAL="$2"; shift 2 ;;
    --out) OUT="$2"; shift 2 ;;
    *) echo "未知参数：$1"; exit 2 ;;
  esac
done
[ -n "$SKILL" ] || { echo "必须提供 --skill <Skill 根目录>"; exit 2; }
[ -n "${NODE_BIN:-}" ] && export PATH="$NODE_BIN:$PATH"

REPO="$(cd "$(dirname "$0")/.." && pwd)"
SKILL="$(cd "$SKILL" && pwd)"
mkdir -p "$OUT/logs"; OUT="$(cd "$OUT" && pwd)"
REC="$OUT/practice-record.md"

NODE_V="$(node -v 2>/dev/null || echo none)"
major="${NODE_V#v}"; major="${major%%.*}"
if [ "$NODE_V" = none ] || [ "$major" -lt 22 ] 2>/dev/null; then
  echo "需要 Node 22.18+，当前：$NODE_V（可设置 NODE_BIN）"; exit 2
fi

{
  echo "# 实践记录"
  echo
  echo "- 时间：$(date '+%Y-%m-%d %H:%M %Z')"
  echo "- 系统：$(uname -sm)"
  echo "- Node：$NODE_V"
  echo "- Skill 名称：$(grep -m1 '^name:' "$SKILL/SKILL.md" | sed 's/name: *//')"
  echo "- SKILL.md 行数：$(wc -l < "$SKILL/SKILL.md" | tr -d ' ')"
  echo
  echo "## 1. 包完整性"
  echo
  echo '```'
  node "$REPO/tools/verify_manifest.mjs" "$SKILL"
  echo '```'
  echo
  echo "## 2. Skill 自带测试"
  echo
  echo "| 脚本 | 退出码 | 耗时(s) |"
  echo "| :--- | :--- | :--- |"
} > "$REC"

found=0
for t in "$SKILL"/scripts/test_*.mjs; do
  [ -e "$t" ] || continue
  found=1
  n="$(basename "$t" .mjs)"; s=$(date +%s)
  (cd "$SKILL" && node "$t") > "$OUT/logs/$n.log" 2>&1; rc=$?
  echo "| $n | $rc | $(( $(date +%s) - s )) |" >> "$REC"
  echo "[test] $n rc=$rc"
done
[ $found = 1 ] || echo "| （该版本没有自带测试脚本） | - | - |" >> "$REC"

{
  echo
  echo "## 3. 样例卡片校验（validate_card.ts）"
  echo
  echo "| 卡片 | 结果 |"
  echo "| :--- | :--- |"
} >> "$REC"
for c in "$REPO"/samples/*.card.json "$OUT"/*.card.json; do
  [ -e "$c" ] || continue
  n="$(basename "$c")"
  res="$(cd "$SKILL" && npm exec --yes --package=tsx -- tsx scripts/validate_card.ts "$c" 2>&1 | grep -v 'npm warn' | tr '\n' ' ' | cut -c1-300)"
  echo "| $n | $res |" >> "$REC"
  echo "[validate] $n: $res"
done

if [ -n "$EVAL" ]; then
  EVAL="$(cd "$EVAL" && pwd)"
  { echo; echo "## 4. 评测项目离线回归"; echo; echo "| 套件 | tests | pass | fail |"; echo "| :--- | :--- | :--- | :--- |"; } >> "$REC"
  for suite in "eval/harness-v3/tests" "experiments/lark-im-ab50-repair-20261012/tests"; do
    [ -d "$EVAL/$suite" ] || continue
    log="$OUT/logs/$(echo "$suite" | tr '/' '_').log"
    (cd "$EVAL" && node --test --test-concurrency=1 "$suite"/*.test.mjs) > "$log" 2>&1
    g(){ grep -E "^# $1 " "$log" | tail -1 | awk '{print $3}'; }
    echo "| $suite | $(g tests) | $(g pass) | $(g fail) |" >> "$REC"
    echo "[eval] $suite tests=$(g tests) pass=$(g pass) fail=$(g fail)"
  done
  { echo; echo "回归日志中“找不到绝对路径”（ENOENT）报错的次数：$(cat "$OUT"/logs/*_tests.log 2>/dev/null | grep -cE "ENOENT: no such file or directory, [a-z]+ '/")"
    echo "这类失败通常来自源码中写死的作者本机路径，属于环境问题；其余失败需逐条查看日志。"; } >> "$REC"
fi

{
  echo
  echo "## 5. 未覆盖的部分"
  echo
  echo "- 官方预览（@lark/card-preview）依赖内网 npm 源，外部环境通常无法渲染。"
  echo "- 真实发送需要飞书应用与授权，本脚本不做。"
  echo "- 卡片生成本身需要你在自己的 Agent 里加载 Skill 完成，见 docs/practice.md 第 4 步。"
  echo
  echo "完整日志：logs/"
} >> "$REC"
echo "实践记录：$REC"
