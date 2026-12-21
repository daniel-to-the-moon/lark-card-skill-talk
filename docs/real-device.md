# 怎么用带记忆的模板，怎么在飞书真机上验证

执行者：Claude Code

前两份取证都是离线的：卡片在本地生成，评判靠脚本。这一页讲两件事：日常怎样用带记忆的「学习手记」模板，以及怎样把卡片发到飞书，在电脑、手机、暗色模式下逐项核对。

机制说明见 [Skill 怎样越用越好](skill-memory.md)。

## 1. 日常怎么用

### 1.1 装上模板

把 [templates/study-notes-card/](../templates/study-notes-card/) 整个目录放进 AI 助手的 Skill 目录（Claude Code 是 `~/.claude/skills/study-notes-card/`）。需要 Node 18 以上。

记忆放在哪，按使用方式选：

| 情况 | 记忆放哪 | 怎么做 |
| --- | --- | --- |
| 一个人或一个团队自己用 | 模板自带的 `memory/` | 什么都不用设 |
| 多个团队共用一份 Skill | 每个团队一个目录 | 运行脚本前设 `MEMORY_DIR=团队目录`，生成前把该目录的 `notes.md` 交给模型 |
| Skill 是官方只读的 | 平台给每个用户的可写目录 | 同上，由平台传 `MEMORY_DIR` |

### 1.2 出一张卡

直接对 AI 说要什么，比如「给学习小组做一张本周学习小结：已学 17 节……」。按 `SKILL.md`，AI 会做这几件事：

1. 读 `memory/notes.md`，照团队提过的要求写计划。
2. 跑门禁 `gate.cjs`，改到通过；自查条目逐条核对。
3. 用 `compose.cjs` 出卡，结果在 `out/card.json`。

你什么都不用做，只看最后的卡片。

### 1.3 卡片不满意：把意见记下来

这一步让模板越用越好。在工作目录里写一个 `feedback.json`，每条意见一个类别：

```json
{
  "iter": 21,
  "items": [
    { "key": "accent", "say": "我们团队统一用奶黄色（accent 用 butter）。" },
    { "key": "summary", "say": "会话摘要请统一写成「学习手记 · 标题」。" }
  ]
}
```

然后运行：

```bash
node templates/study-notes-card/scripts/remember.cjs 21 ./这次的工作目录
```

- `iter` 是第几次使用，按顺序递增就行。
- `key` 相同的意见会归进同一条，新的说法覆盖旧的。
- 意见写成「字段等于某值」这类能判断的说法，下次就由门禁脚本自动检查。目前能自动配检查的类别有：强调色、摘要前缀、标题长度、日程放第一、按钮放最后。其他类别进自查清单。

也可以直接让 AI 帮你写 `feedback.json`。目前归类规则写在 `remember.cjs` 的 `CHECKS` 里，新类别要在那里补上，才会有脚本检查。

### 1.4 看记忆现在是什么样

| 想知道 | 看哪里 |
| --- | --- |
| AI 生成前会读到哪些要求 | `memory/notes.md` |
| 每条要求提过几次、门禁拦过几次、在不在休眠 | `memory/rubric.json` |
| 有没有条目该升硬门禁 | `rubric.json` 里 `hard_candidate: true` 的条目，按 [迭代标准第 6 条](../templates/study-notes-card/memory/README.md#6-候选怎样进入硬门禁)走 PR |
| 历次使用记录 | `memory/log.jsonl` |

`memory/` 里的东西是团队的数据。不要提交到公开仓库，里面不能有消息 ID、素材键或个人路径。

## 2. 真机验证

真机之前，可以先看离线预览：`node tools/preview-card.mjs card.json > preview.html`，用浏览器打开。离线预览不能代替真机，见下表。

### 2.1 为什么要真机

离线能证明 JSON 合法、计划照做了，但下面这些只有发到飞书才看得到：

| 项 | 为什么离线看不到 |
| --- | --- |
| 会话列表里的摘要 | `summary` 只在飞书会话列表的消息预览里出现。这是记忆里「摘要格式」那条的真实效果 |
| 强调色在亮色、暗色下的样子 | 颜色由客户端主题渲染 |
| 折叠面板默认展开还是收起 | 7.20 以下的旧客户端不支持折叠面板。2026-12-16 在桌面版 8.11.8 上实测，`expanded: true` 的卡多数时候仍是收起的（[真机记录 §3](evidence-runs/2026-12-16-real-device.md#3-七项核对)），手机端待测 |
| 图表、环图 | 由客户端绘制，宽屏、窄窗、手机表现不同 |
| 按钮链接能不能打开 | 要真的点 |
| 平台是否接受这张卡 | 发送接口会再校验一次，有些错误只在这里报出来 |

### 2.2 最省事的做法：通过 cc bridge 在个人飞书里验证

如果你已经用 cc bridge 把 Claude Code 接进了自己的飞书（在飞书里和机器人对话，由本机的 Claude Code 干活），就不用另外装 lark-cli、建测试群。卡片由桥接机器人直接发进你和它的对话，用机器人身份发送，这正好也是生产环境的身份。

1. 在跑 cc bridge 的机器上更新仓库，让 Claude Code 能读到 `templates/study-notes-card/`，包括 `memory/`。
2. 在飞书里对桥接机器人说（一次一条）：

   > 用仓库里 templates/study-notes-card 的学习手记模板，按 SKILL.md 的流程（先读 memory/notes.md，再过门禁 gate.cjs），给学习小组做一张本周学习小结：已学 17 节，待学 8 节，课程共 25 节。每日学习分钟数从周一到周日：18、24、21、34、28、46、38。做好后把 out/card.json 作为交互卡片发到这个会话。

3. 收到卡片后，按 2.5 的清单在电脑、手机、暗色下核对，截图。
4. 想直接对比记忆效果，就让机器人把证据目录里现成的卡片原样发过来：

   > 把 evidence/2026-12-16-memory/runs/cE01/out/card.json 和 runs/cF01/out/card.json 依次作为交互卡片发到这个会话，不要改内容。

   在会话列表里看两张卡的摘要有什么不同。
5. 看完不满意，直接在飞书里回一句意见，比如「摘要前面加『学习手记 · 』」。让机器人把这句意见写进 `feedback.json`，并运行 `remember.cjs`。下一张卡就会照做，这就是真机上的记忆闭环。

cc bridge 的安装和机器人权限以它自己的文档为准。机器人需要发消息权限；如果它发卡片报错，先看 2.4 的发送命令能不能单独跑通。

### 2.3 不用 cc bridge：用 lark-cli

#### 准备（一次性）

1. **登录飞书 CLI**（[lark-cli](https://github.com/larksuite/cli)）。需要消息权限：

   ```bash
   lark-cli config init --new --brand feishu --lang zh_cn
   lark-cli auth login --domain im,contact
   ```

2. **建一个只有自己的测试群**，避免打扰别人：`lark-cli im +chat-create`，或者在飞书里手动建。记下群的 chat_id，只留在本机，不写进仓库。

3. **身份怎么选**：
   - 用户身份（`--as user`）：卡片以你本人名义发出，适合看渲染效果。
   - 机器人身份（`--as bot`）：需要一个已经拉进测试群的自建应用。卡片里有回调按钮，或要验证图片键归属，必须用机器人。图片键必须属于发送卡片的那个应用。
   
   本模板的卡片没有回调按钮，先用用户身份就够了。

### 2.4 发哪几张

选能覆盖记忆效果的几张，都在仓库里：

| 卡片 | 位置 | 要核对的 |
| --- | --- | --- |
| 周学习小结（最终记忆） | `evidence/2026-12-16-memory/runs/cF01/out/card.json` | 奶黄色、摘要「学习手记 · 本周学习小结」、开头的数字结论、折线图 |
| 同一任务（空记忆） | `evidence/2026-12-16-memory/runs/cE01/out/card.json` | 和上一张并排：摘要只有标题、没有结论句 |
| 复盘检查清单 | `evidence/2026-12-16-memory/runs/cF05/out/card.json` | 折叠面板默认展开 |
| 讲座通知 | `evidence/2026-12-16-memory/runs/i07/out/card.json` | 日程卡和报名按钮能打开 |

发送：

```bash
cd evidence/2026-12-16-memory/runs/cF01/out
lark-cli im +messages-send --as user --chat-id <测试群> --msg-type interactive --content @card.json --dry-run   # 先看请求
lark-cli im +messages-send --as user --chat-id <测试群> --msg-type interactive --content @card.json
```

`@` 后面只能写相对路径，所以要先进到卡片所在目录。

### 2.5 逐项核对

每张卡都在三个环境下看：

1. 电脑端宽窗口，亮色
2. 电脑端窄窗口，或者暗色
3. 手机

| # | 检查项 | 通过标准 |
| --- | --- | --- |
| 1 | 发送 | 接口返回成功，没有降级成纯文本 |
| 2 | 会话列表摘要 | 显示 `summary` 字段的文字，不是「[卡片]」或标题 |
| 3 | 强调色 | 标题区和图表是团队要求的颜色；暗色下文字可读 |
| 4 | 结论句 | 周期汇报卡第一块是数字结论，数字和原文对得上 |
| 5 | 折叠面板 | 请求里说要逐条核查的，打开卡片时就是展开的 |
| 6 | 图表 | 折线、环图显示完整，窄窗不溢出 |
| 7 | 按钮 | 点开是请求里给的链接 |
| 8 | Markdown / 主题色 | 对照 [markdown-theme-limits.md](markdown-theme-limits.md)。手机浅色已有验收卡截图；没拍到的项写未验证，不要写成已通过 |

### 2.6 怎么记录

- 截图放进 `docs/images/real-device/`。截图前把群名、头像、其他消息遮掉。
- 结果写成 `docs/evidence-runs/<日期>-real-device.md`，按上表逐项写「通过 / 不通过 / 没测」，注明客户端版本和设备。
- **不要贴消息 ID、chat_id、open_id 或应用 ID**（仓库规则第 5 条）。依据类型写「维护者报告」，附截图后可以写「可复核（截图）」。
- 真机上发现的问题，按 1.3 写进 `feedback.json` 并运行 `remember.cjs`。这样真机反馈也进了记忆，下次生成就会照做。

### 2.7 能不能让 AI 代发

能。登录完成后，AI 可以按 2.4 的命令逐张发到测试群，然后由你截图核对。发送是对外动作，每次发之前 AI 会先说明发到哪个群、发哪几张，确认后再发。
