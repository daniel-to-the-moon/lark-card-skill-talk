# T10 Grok · swiss-lime

本文件记录 Grok 的 swiss-lime 这一张卡。三张卡的汇总见 [`README.md`](README.md)。没有改动其他参与者的文件。

## 环境

- 模型：Grok 4.7
- 系统：Linux 云端会话
- Node：v22.24.0
- Skill 包：`create-theme-card-templates-20261221`
- 包路径：`candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip`
- SHA-256：`a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608`（前 12 位 `a0f2f594da18`），开跑前核对一致
- 模板：包内 `templates/board-themes-30/swiss-lime.json` 与 `themes.json`，来源提交 `f4109e584906e4a91e3cc37c87ba1f741e486462`
- 口径说明：issue 正文曾把模板固定在 `6555602`。维护者随后要求提交当前 main 的最新模板包，并在包公布后说继续。本轮使用包内版本，也就是 PR #47 之后、By subject 已改成分栏拼表的模板，没有改用 `6555602`。
- 工作目录：包内 `templates/` 放到会话工作目录，按提示词相对路径加载
- 提示词：按任务原文使用，只替换主题 id；中途没有追加提示词
- 轨迹：事后整理，见 `swiss-lime/trace.md`

## 结果

| 项目 | 结果 |
| :--- | :--- |
| 哈希核对 | 一致 |
| 校验器 | 第一次卡片和最终卡片都通过 |
| 第一次卡片与最终卡片 | 不同。最终卡把「本周结论」移到封面上方，并改了两处短文案 |
| 240 分钟 | 有 |
| 比上周多 20% | 有 |
| 完成 72% | 有 |
| 还剩 7 节 | 有 |
| 正确率 80% | 有 |
| 模板英文示例残留 | 可见文案中没有。封面图本身仍印有主题名 Swiss Lime，这是模板封面 |
| 颜色和圆角 | 来自 swiss-lime：画布 `#F4F4F2`，强调 `#CBE417`，模块圆角 0。折叠面板按 Skill 保留 8px |
| 图片占位符 | 保留 `POSTER_swiss-lime` 和 4 个 `ICON_swiss-lime_*` |
| 人员占位符 | 数据未提供人员，已删除人员组件，没有编造 ID |
| 截图 | 飞书电脑端实拍见 `swiss-lime/screenshots/feishu-pc-dark.png`。客户端当时是暗色外观。`swiss-lime/screenshots/offline-preview.png` 是离线预览，不是飞书截图 |

计算：`(240-200)/200=20%`，`18/25=72%`，`25-18=7`，`16/20=80%`，七日分钟合计 240。

## 截图

- 飞书电脑端实拍：`swiss-lime/screenshots/feishu-pc-dark.png`。卡片由机器人身份发送到维护者的私聊后，在飞书桌面客户端截取。截图时 Mac 系统外观为 Dark，客户端处于暗色外观。这不是电脑端浅色截图，也不是手机截图。
- 截图已裁到卡片范围，会话列表和发送者头像未包含。
- 离线预览：`swiss-lime/screenshots/offline-preview.png`。这是离线预览，不是飞书截图。
- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。

## 没做到的部分

- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。
- Skill 约定的 `@lark/card-preview@0.0.6` 在公共 npm 返回 404，没有官方预览图。
- 每日 7 天完整序列放在柱状图里；左栏分栏拼表受模板行数限制，只摘录周五 61 分钟和周六 0 分钟。
- 仓库 JSON 仍保留图片占位符。发送时换成了真实图片，提交文件没有改回真实 key。
