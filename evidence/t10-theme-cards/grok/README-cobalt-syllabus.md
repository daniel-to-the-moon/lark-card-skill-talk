# T10 Grok · cobalt-syllabus

本文件记录 Grok 的 `cobalt-syllabus` 一张卡。三张卡的汇总见 [`README.md`](README.md)。没有改动其他参与者的文件。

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
| 截图 | 飞书电脑端实拍见 [`cobalt-syllabus/screenshots/feishu-pc-dark.png`](cobalt-syllabus/screenshots/feishu-pc-dark.png)。客户端当时是暗色外观。离线预览 [`cobalt-syllabus/screenshots/offline-preview.png`](cobalt-syllabus/screenshots/offline-preview.png) 不是飞书截图 |

阅读顺序：打开后先看到封面和「本周结论」，再看到时长、课程、练习和每日数据，最后看到「下周计划」。

## 截图

- 飞书电脑端实拍：[`cobalt-syllabus/screenshots/feishu-pc-dark.png`](cobalt-syllabus/screenshots/feishu-pc-dark.png)。卡片由机器人身份发送到维护者的私聊后，在飞书桌面客户端截取。截图时 Mac 系统外观为 Dark，客户端处于暗色外观。这不是电脑端浅色截图，也不是手机截图。
- 截图已裁到卡片范围，会话列表和发送者头像未包含。卡内人员头像及旁边淡色姓名已模糊。
- 离线预览：[`cobalt-syllabus/screenshots/offline-preview.png`](cobalt-syllabus/screenshots/offline-preview.png)。这是离线预览，不是飞书截图。
- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。

## 没做到的部分

- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。
- Skill 要求的 `@lark/card-preview@0.0.6` 在公共 npm 上 404，因此没有官方 Card Preview 图。
- 仓库 JSON 仍保留图片和人员占位符。发送时换成了真实值，提交文件没有改回真实 key。
- 离线预览是近似渲染，字体、间距、图表和人员组件以飞书实拍为准。
