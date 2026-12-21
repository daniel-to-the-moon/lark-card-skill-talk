# T10 Grok 提交

本目录是 Grok 一方的完整提交，覆盖 `cobalt-syllabus`、`night-bento`、`swiss-lime` 三张学习周报卡。没有改动其他参与者的文件，也没有改 `docs/talk-public.md`。

各主题原先分别生成。生成过程、第一次卡片和校验日志保持原样；本文件只汇总三张卡，并补上后来的飞书实拍状态。

## 环境

- 模型：Grok 4.7
- 生成环境：Linux 云端会话，Node v22.24.0
- Skill 包：`create-theme-card-templates-20261221`
- 包路径：`candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip`
- SHA-256：`a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608`（前 12 位 `a0f2f594da18`）
- 开跑前已核对哈希，结果一致
- 模板：包内 `templates/board-themes-30`，来源提交 `f4109e584906e4a91e3cc37c87ba1f741e486462`
- 未使用 `6555602`。包内 By subject 已是分栏拼表
- 工作目录放入了包内 `templates/`，提示词相对路径可直接读取
- 提示词按任务原文使用，只替换主题 id；中途没有追加提示词
- 轨迹为事后整理，见各主题 `trace.md`

## 结果汇总

| 主题 | 校验器 | 关键数字 | 第一次卡与最终卡 | 仓库 JSON |
| :--- | :--- | :--- | :--- | :--- |
| cobalt-syllabus | 通过。失败 0 次。见 [`cobalt-syllabus/validate.log`](cobalt-syllabus/validate.log) | 240 分钟、+20%、72%、还剩 7 节、80% | 不同。返工阅读顺序 | 保留 `POSTER_cobalt-syllabus`、`ICON_cobalt-syllabus_*`、`BIND_REQUIRED_member_*` |
| night-bento | 通过。失败 0 次。见 [`night-bento/validate.log`](night-bento/validate.log) | 240 分钟、+20%、72%、还剩 7 节、80% | 不同。最终卡删掉把 240 分钟画成满格的进度条 | 保留 `POSTER_night-bento`、`ICON_night-bento_*`。数据未提供人员，已删除人员组件 |
| swiss-lime | 通过。失败 0 次。见 [`swiss-lime/validate.log`](swiss-lime/validate.log) | 240 分钟、+20%、72%、还剩 7 节、80% | 不同。最终卡把「本周结论」移到封面上方 | 保留 `POSTER_swiss-lime`、`ICON_swiss-lime_*`。数据未提供人员，已删除人员组件 |

三张卡的可见文案都已换成中文。封面图本身仍印有主题英文名，这是沿用的主题封面。

分主题说明：

- [`README-cobalt-syllabus.md`](README-cobalt-syllabus.md)
- [`README-night-bento.md`](README-night-bento.md)
- [`README-swiss-lime.md`](README-swiss-lime.md)

## 截图状态

每张卡都有一张飞书电脑端桌面客户端截图，以及一张离线预览。离线预览不是飞书截图。

| 主题 | 飞书电脑端截图 | 离线预览 |
| :--- | :--- | :--- |
| cobalt-syllabus | [`cobalt-syllabus/screenshots/feishu-pc-dark.png`](cobalt-syllabus/screenshots/feishu-pc-dark.png) | [`cobalt-syllabus/screenshots/offline-preview.png`](cobalt-syllabus/screenshots/offline-preview.png) |
| night-bento | [`night-bento/screenshots/feishu-pc-dark.png`](night-bento/screenshots/feishu-pc-dark.png) | [`night-bento/screenshots/offline-preview.png`](night-bento/screenshots/offline-preview.png) |
| swiss-lime | [`swiss-lime/screenshots/feishu-pc-dark.png`](swiss-lime/screenshots/feishu-pc-dark.png) | [`swiss-lime/screenshots/offline-preview.png`](swiss-lime/screenshots/offline-preview.png) |

实拍说明：

- 三张卡由机器人身份发送到维护者的私聊，随后在飞书桌面客户端截图。
- 截图时 Mac 系统外观为 Dark，飞书客户端处于暗色外观。`feishu-pc-dark.png` 是电脑端暗色外观下的实拍，不是电脑端浅色截图，也不是手机截图。
- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。night-bento 本身是深色主题，这不等于做了卡片暗色模式验收。
- 每张实拍由多个滚动位置拼成，整张卡可见。截图已裁到卡片范围，会话列表、聊天标题和发送者头像未包含在图中。
- cobalt-syllabus 卡内人员头像及旁边淡色姓名已模糊。
- 发送前把图片和人员占位符换成了真实值。仓库 JSON 仍是占位符版本，没有换成真实图片 key 或人员 ID。
- 本目录不记录会话、消息、用户或图片凭证。

## 没做到的部分

- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。
- Skill 约定的 `@lark/card-preview@0.0.6` 在公共 npm 上 404，没有官方 Card Preview 图。
- 离线预览是近似渲染，字体、间距、图表和人员组件以飞书实拍为准。
