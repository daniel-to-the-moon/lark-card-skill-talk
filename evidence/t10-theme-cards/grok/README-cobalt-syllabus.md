# T10 Grok · cobalt-syllabus

本目录只提交 Grok 的 `cobalt-syllabus` 一张卡。没有改动其他参与者或其他主题的文件。

## 环境

- 模型：Grok 4.7
- 系统：Linux 云端代理
- Node：v22.24.0
- Skill 包：`candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip`
- 版本名：`create-theme-card-templates-20261221`
- SHA-256：`a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608`（前 12 位 `a0f2f594da18`）
- 开跑前已核对哈希，结果一致
- 模板：包内 `templates/board-themes-30/cobalt-syllabus.json` 与 `themes.json`
- 模板来源提交：`f4109e584906e4a91e3cc37c87ba1f741e486462`
- 未使用 issue 正文原先固定的 `6555602`。维护者要求改用当前 main 最新模板包，包内 By subject 已是分栏拼表
- 工作目录放入了包内 `templates/`，因此提示词里的相对路径可以直接读取
- 轨迹为事后整理，见 [`cobalt-syllabus/trace.md`](cobalt-syllabus/trace.md)

## 结果

| 项目 | 结果 |
| :--- | :--- |
| 校验器 | 通过。第一次写出后通过 1 次，返工后再通过 1 次。失败 0 次。原始输出在 [`cobalt-syllabus/validate.log`](cobalt-syllabus/validate.log) |
| 第一次卡片与最终卡片 | 不同。第一次见 [`cobalt-syllabus/card.first.json`](cobalt-syllabus/card.first.json)，最终见 [`cobalt-syllabus/card.json`](cobalt-syllabus/card.json) |
| 数字 | 本周 240 分钟，比上周多 20%，课程完成 72%，还剩 7 节，练习正确率 80% |
| 英文示例 | 卡片可见文案已换成中文。封面图本身仍印有主题名 Cobalt Syllabus，这是模板封面，不是示例正文 |
| 主题 | 沿用 cobalt-syllabus 的配色、圆角 24/16/12/8、封面和配图占位符 |
| 占位符 | 仓库 JSON 仍保留 `POSTER_cobalt-syllabus`、`ICON_cobalt-syllabus_*`、`BIND_REQUIRED_member_*` |
| 截图 | 只有离线预览 [`cobalt-syllabus/screenshots/offline-preview.png`](cobalt-syllabus/screenshots/offline-preview.png)。待飞书实拍。这张图不是飞书截图 |
| 真实效果 | **未验证样例。** 校验器通过和离线预览都不能证明飞书真实渲染、阅读顺序或人员/图片组件可用。本卡不纳入真实效果结论 |

阅读顺序：打开后先看到封面和「本周结论」，再看到时长、课程、练习和每日数据，最后看到「下周计划」。这是按 Card JSON 结构和离线预览核对的，飞书端尚未实拍确认。

## 没做到的部分

- 没有飞书电脑端或手机端实拍。Feishu 连接未授权，也没有指定发送对象。
- Skill 要求的 `@lark/card-preview@0.0.6` 在公共 npm 上 404，因此没有官方 Card Preview 图。
- 手机端、暗色都没测。
- 发送前需要把图片和人员占位符换成真实值；本轮按任务要求在仓库 JSON 里保留占位符。
- 离线预览是近似渲染，字体、间距、图表和人员组件以飞书实拍为准。
- 在补齐至少一个目标端实测截图和发送结果之前，本卡只作为未验证样例保存，不纳入真实效果结论。
