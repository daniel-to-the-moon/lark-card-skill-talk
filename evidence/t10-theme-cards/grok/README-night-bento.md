# T10 Grok · night-bento

本文件记录 Grok 的 `night-bento` 一张卡。三张卡的汇总见 [`README.md`](README.md)。没有改动其他参与者的文件。

## 环境

| 项目 | 值 |
| :--- | :--- |
| 模型 | Grok 4.7 |
| 系统 | Linux 云端 Agent |
| Node | v22.24.0 |
| Skill 包 | `create-theme-card-templates-20261221` |
| 包路径 | `candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip` |
| SHA-256 | `a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608` |
| 哈希核对 | 开跑前核对，与公布值一致 |
| 模板来源 | 包内 `templates/board-themes-30`，提交 `f4109e584906e4a91e3cc37c87ba1f741e486462` |
| 未使用 | `6555602`。issue 正文曾钉该提交；维护者随后要求提交当前 main 最新模板包，并在包公布后要求继续 |
| 工作目录 | 解压后把包内 `templates/` 放到会话工作目录，按相对路径读取 `templates/board-themes-30/night-bento.json` 和 `themes.json` |
| 提示词 | 使用任务给定原文，只把主题换成 `night-bento`；中途没有追加提示词 |

## 结果

- 校验器：通过。`validate.log` 含两次原始输出，两次都是「通过：有效的 card 互动卡片 JSON」。失败 0 次。
- 第一次卡片和最终卡片：不相同。第一次校验通过后，最终卡删掉了把 240 分钟画成满格的进度条，避免补出未提供的周目标。`card.first.json` 保持第一次写出的内容。
- 关键数字：本周 240 分钟；比上周多 20%；课程完成 72%；还剩 7 节；正确率 80%。每日分钟为 42、35、50、28、61、0、24。
- 英文示例：卡片可见文案已换成中文。封面图本身印有主题名 “Night Bento”，这是沿用的主题封面，不是模板示例段落。
- 主题还原：颜色和圆角来自包内 night-bento / themes.json；保留封面和四张配图占位符。
- 人员：数据未提供人员，已删除模板中的人员组件。
- 截图：飞书电脑端实拍见 `night-bento/screenshots/feishu-pc-dark.png`。客户端当时是暗色外观。`night-bento/screenshots/offline-preview.png` 是离线预览，不是飞书截图。
- 轨迹：`night-bento/trace.md`，事后整理。

## 截图

- 飞书电脑端实拍：`night-bento/screenshots/feishu-pc-dark.png`。卡片由机器人身份发送到维护者的私聊后，在飞书桌面客户端截取。截图时 Mac 系统外观为 Dark，客户端处于暗色外观。这不是电脑端浅色截图，也不是手机截图。night-bento 本身是深色主题，这不等于做了卡片暗色模式验收。
- 截图已裁到卡片范围，会话列表和发送者头像未包含。
- 离线预览：`night-bento/screenshots/offline-preview.png`。这是离线预览，不是飞书截图。
- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。

## 没做到的部分

- 电脑端浅色：没测。
- 手机端：没测。
- 卡片暗色模式单独验收：没测。
- 官方 `@lark/card-preview@0.0.6` 在本环境公共 npm 上无法下载。
- 仓库 JSON 仍保留图片占位符。发送时换成了真实图片，提交文件没有改回真实 key。
