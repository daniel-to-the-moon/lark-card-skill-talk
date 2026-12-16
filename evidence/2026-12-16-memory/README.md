# 记忆迭代实验原始文件（2026-12-16）

结论和局限见 [取证记录](../../docs/evidence-runs/2026-12-16-memory.md)。汇总表：`python3 tools/check-memory-run.py`。

## 目录

| 位置 | 内容 |
| --- | --- |
| `harness/tasks.json` | 20 个用户请求；`periodic` 标出周期汇报 |
| `harness/judge.cjs` | 模拟团队：8 条隐藏偏好，对一份计划和卡片给出意见 |
| `harness/prompt.tpl` | 发给生成代理的任务说明模板 |
| `harness/post.sh` | 每轮记录：评首稿、评交付稿、更新记忆、存快照 |
| `harness/judge-ctl.sh` | 对照组评判：按第 21 轮的偏好，不写记忆 |
| `harness/CHANGES.md` | 实验中途对评判脚本和记忆脚本的两处修改 |
| `harness/hard-gate-hits.jsonl` | 生成代理报告的硬门禁拦截 |
| `runs/i01`–`runs/i20` | 20 轮主循环 |
| `runs/cE01`–`runs/cE05` | 对照组：空记忆，任务 1–5 |
| `runs/cF01`–`runs/cF05` | 对照组：第 20 轮后的记忆，任务 1–5 |
| `snap/i01`–`snap/i20` | 每轮记录后的 `rubric.json`、`notes.md`、`log.jsonl` |

每个 run 目录：

| 文件 | 内容 |
| --- | --- |
| `prompt.txt` | 这一轮的任务说明 |
| `plan.draft.json` | 首稿，写完不许改 |
| `plan.json` | 过门禁后的交付计划 |
| `gate-log.jsonl` | 每次跑门禁拦下的条目；门禁一次通过且没有条目时也会有一行 |
| `draft-feedback.json` / `feedback.json` | 模拟团队对首稿 / 交付稿的意见 |
| `out/card.json`、`out/report.json` | 生成的卡片和生成摘要。只在本地生成，没有上传或发送 |

本机路径都已替换成 `<实验目录>`。卡片里没有真实素材键、消息 ID 或应用 ID。

## 重跑

需要 Node 18 以上，以及一个能开独立代理的环境（本次用 Claude Code 的子代理）。

1. 建实验目录：把 `templates/study-notes-card` 复制成 `<实验目录>/skill`，`memory/` 里只留空的 `rubric.json`（`{"items":[]}`）和 `notes.md`；把 `harness/` 里的 `judge.cjs`、`tasks.json` 放进 `<实验目录>/judge/`，脚本和模板放在 `<实验目录>/` 下。
2. 每轮按 `prompt.tpl` 生成 `runs/iNN/prompt.txt`（替换工作目录和请求文字），新开一个代理执行，然后运行 `EXP=<实验目录> harness/post.sh NN NN`。
3. 20 轮后复制一份空记忆的 Skill 做对照，按同样方式跑 `cE`、`cF` 两组，再用 `judge-ctl.sh` 评判。

模型的输出每次不同，重跑得到的数字不会完全一样。

## 第二版休眠规则（v2/）

| 位置 | 内容 |
| --- | --- |
| `v2/harness/replay2.py` | 按第二版规则重放 20 轮；必读和第一版不同的轮次停下等重跑 |
| `v2/harness/mk2.sh`、`post2.sh`、`prompt2.tpl` | 生成重跑任务说明、评判重跑结果 |
| `v2/runs/i08`、`i09`、`i15`、`i20` | 4 轮重跑 |
| `v2/snap/i01`–`i20` | 第二版每轮记录后的记忆 |

结果见[取证记录 §6](../../docs/evidence-runs/2026-12-16-memory.md#6-第二版休眠规则)。
