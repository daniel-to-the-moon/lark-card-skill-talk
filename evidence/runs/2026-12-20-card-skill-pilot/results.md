# 真实运行结果：Card Skill 开关试点

**范围：** 2026-12-20，用 Codex CLI `gpt-5.6-luna` 对同一条固定任务分别运行一次“Skill 关闭”和“安装版 `create-theme-card` 1.1.3 开启”。每格 n=1。任务和验收项在生成前冻结，见本目录的 `protocol.md` 与 `task.md`。

## 观察到的结果

| 检查项 | Skill 关闭 | Skill 开启 |
| --- | --- | --- |
| Card JSON 语法 | 可解析 | 可解析 |
| 安装版 `validate_card.ts` | 失败，28 条诊断 | 通过 |
| 固定任务内容检查 | 10/11；缺少摘要字段 | 11/11 |
| 要求的指标、四点趋势和两项任务 | JSON 中存在，趋势数据逐点相符 | JSON 中存在，趋势数据逐点相符 |
| 摘要字段 | 缺少 `config.summary.content` | 已提供 |
| PC 浅色预览 | 因校验失败未进入 | 3 次均 `fetch failed`，无 PNG |
| 移动浅色、PC 暗色预览 | 未进入 | 未完成 |
| 审美评分 | 未评分 | 未评分 |

关闭 Skill 的 28 条校验诊断包含 Card schema 类型/额外属性错误，以及 native header、移动端列堆叠、间距栅格、列权重、图表不透明画布、折叠面板箭头/内边距/密度/圆角和图标 token 等规则。完整输出在 `cells/A-luna-off/validation.json`。固定内容检查通过可复跑脚本 `check-fixed-task.mjs`，结果在 `content-check.json`。开启 Skill 的卡片由同一份安装版校验器通过；对应回执在 `cells/B-luna-on/validation.json`。

Skill 开启的 Codex 会话生成了 `card.json`，并尝试运行 Skill 要求的校验；它的 `npm exec` 子进程未返回，完整 Agent 回合因此中断。为避免把挂起说成通过，评测器随后使用本机缓存的 `tsx 4.23.15` 调用**同一个 validator 文件**重新校验，结果通过。B 组去敏事件摘要保留了未完成的工具事件。

`@lark/card-preview@0.0.6` 包本身可启动，但服务端预览请求连续三次返回 `fetch failed`，没有产生 PNG。根据 Skill 的验收约束，没有用本地 HTML 或近似截图代替。因此目前只能确认这次 Skill-on 输出通过结构校验；**没有证据表明视觉美感、间距或移动端表现改善**。

## 可用于分享的结论

这个单任务样例说明：在这次运行里，Skill-on 输出通过了既定 schema/硬规则校验，而 Skill-off 输出没有；Skill 文档和校验器能把 Card JSON 与确定性布局要求落成可检查的约束。

它不是重复实验，也不是审美盲评；一次输出不能证明 Skill 普遍提高成功率。由于官方预览失败，本次不能得出“卡片更好看”的结论。单模型试点也没有验证较弱模型能否追平较强模型。模型目录对本次 `gpt-5.6-luna` 的描述是 “Legacy fast model for simpler tasks”；这里没有把它重新标成强模型或弱模型。

## 原始证据

- 固定输入与实验规程：`task.md`、`protocol.md`
- 模型、安装 Skill 版本、路径与 SHA-256：`skill-provenance.json`
- Skill-off：`cells/A-luna-off/card.json`、`cells/A-luna-off/trace-summary.json`、`cells/A-luna-off/validation.json`
- Skill-on：`cells/B-luna-on/card.json`、`cells/B-luna-on/trace-summary.json`、`cells/B-luna-on/validation.json`、三份 PC 浅色渲染失败摘要
- 未发送飞书消息；未写入 Bitable；没有上传素材。

原始 Codex JSONL trace 留在本机的隔离运行目录，没有复制到仓库；仓库内只提交去掉本地路径、命令参数和 Skill 原文的事件摘要。`prompt-on.md` 也去掉了本机 Skill 路径；原始 prompt 与分享版各自的 SHA-256 都记录在 `skill-provenance.json`。validator 与渲染结果保留精简回执，避免暴露本机路径和环境变量。

## 下一步

在预览服务恢复后，对相同冻结任务做多次独立 Skill-on/off 运行，补齐 PC light、mobile light、PC dark 截图，再进行隐藏运行条件的人工审美复核。若要讨论较弱模型，先选定可明确识别的模型版本，并验证模型可用与实际配置；否则不要把价格/速度档位直接当作能力档位。
