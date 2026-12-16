# 取证记录：学习手记记忆效果的飞书真机验证（2026-12-16）

执行者：Claude Code

验证的问题：[记忆实验](2026-12-16-memory.md)里的卡片只做过离线预览。放到真的飞书客户端里，会话列表摘要、强调色、开头结论、折叠面板、图表和按钮是不是和预期一样？在真机上发现的问题，能不能经 `remember.cjs` 记下来，让下一张卡改过来？

步骤按 [real-device.md](../real-device.md) §2.2 和 §2.5 来。截图在 [docs/images/real-device/](../images/real-device/)。

依据类型：**可复核（截图）**，限电脑亮色、电脑窄窗，加一张维护者截的电脑暗色。手机没测，按钮没点。

## 1. 环境

| 项 | 值 |
| :--- | :--- |
| 飞书客户端 | 桌面版 8.11.8（读自客户端本地数据里的版本标记，没在「关于飞书」页核对）；内核 Chromium 147.0.7727.149 |
| 设备 | MacBook Pro（MacBookPro15,2），macOS 15.8.3 |
| 发送身份 | 机器人。用 cc bridge 所用的自建应用凭证，经开放平台 `im/v1/messages` 发 `interactive` 消息 |
| 发到哪 | 维护者和 cc bridge 机器人的私聊，没发任何群 |
| 截图方式 | Claude Code 截飞书窗口，只裁卡片区域；会话列表截图遮掉了头像和机器人名称 |

和 §2.2 的差别：§2.2 是在飞书里对桥接机器人说请求，由桥接那边的 Claude Code 出卡。这次没走飞书对话，是本机另一个 Claude Code 会话直接读仓库、出卡、发送。发送身份相同（都是这个机器人），出卡流程也相同（SKILL.md 的 notes → gate → compose）。

## 2. 发了什么

| 序 | 卡片 | 来源 | 发送结果 |
| :--- | :--- | :--- | :--- |
| 1 | cE01 周小结，空记忆 | `evidence/2026-12-16-memory/runs/cE01/out/card.json`，原样 | 成功 |
| 2 | cF01 周小结，第 20 轮后的记忆 | `runs/cF01/out/card.json`，原样 | 成功 |
| 3 | cF05 复盘清单，应默认展开 | `runs/cF05/out/card.json`，原样 | 成功 |
| 4 | i07 讲座通知，带报名按钮 | `runs/i07/out/card.json`，原样 | 成功 |
| 5 | 现场卡：周学习小结 | 按 SKILL.md 现场生成（见第 4 节），模板记忆为空 | 成功 |
| 6 | 第 21 轮后的现场卡 | 同一请求，记下真机反馈后重新生成（见第 5 节） | 成功 |

6 次发送都一次成功，没有报错，也没有卡片被降级成文本。

## 3. 七项核对

环境说明：

- **电脑亮色**：宽窗，会话区约 880px 宽。6 张卡都看了。
- **电脑窄窗**：维护者中途把窗口拉窄，会话区约 480px 宽。看了 cE01 上半部分、cF05、i07 和现场卡全卡。
- **电脑暗色**：维护者截了一张周小结卡的图表部分。四张周小结卡的图表 JSON 完全相同，结论对四张都成立。cF05、i07 和标题区没截到。
- **手机**：没测。

表里没写环境的，指电脑亮色；「不适用」指这张卡没有这一项要查的内容。

| 项 | cE01 | cF01 | cF05 | i07 | 现场卡（第 21 轮前） | 现场卡（第 21 轮后） |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 发送 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| 2 会话列表摘要 | 通过：「本周学习小结」，只有标题，符合空记忆预期 | 通过：「学习手记 · 本周学习小结」 | 通过：「学习手记 · 复盘会检查清单」 | 通过：「学习手记 · 讲座通知：如何做读书笔记」 | 没测：发送时窗口是窄窗，会话列表收起，没截到 | 通过：「学习手记 · 本周学习小结」 |
| 3 强调色 | 亮色通过；暗色没测（维护者的暗色截图只含图表部分） | 亮色通过；暗色没测（维护者的暗色截图只含图表部分） | 亮色通过；暗色没测 | 亮色通过；暗色没测 | 亮色通过；暗色没测（维护者的暗色截图只含图表部分） | 亮色通过；暗色没测（维护者的暗色截图只含图表部分） |
| 4 结论句 | 不通过：没有开头结论，符合空记忆对照的预期 | 通过：首块是「本周累计学习 209 分钟，周六最多 46 分钟；课程已完成 17/25 节，还剩 8 节」，数字和来源一致 | 不适用 | 不适用 | 不通过：没有开头结论，作为真机反馈记下（第 5 节） | 通过：同 cF01 那句，数字和来源一致 |
| 5 折叠面板 | 不适用 | 不适用 | **不通过**，见下文 | 不适用 | 不适用 | 不适用 |
| 6 图表 | 宽窗通过；窄窗只看到环形图，通过；**暗色不通过** | 宽窗通过；窄窗没测；**暗色不通过** | 不适用 | 不适用 | 窄窗通过；宽窗没测；**暗色不通过** | 宽窗通过；窄窗没测；**暗色不通过** |
| 7 按钮 | 不适用 | 不适用 | 不适用 | 没测：「立即报名」显示完整，但没点 | 不适用 | 不适用 |

第 7 项没测的原因：Claude Code 操作桌面应用时不点网页链接，需要维护者自己点一次，确认打开的是仓库 Issues 页。

**cF05 的折叠面板（第 5 项不通过）**：卡片里 `collapsible_panel.expanded` 是 `true`，期望一打开就是展开的。真机上截了四个时刻：

1. 卡片刚出现时是收起的（[cf05-pc-light-collapsed.png](../images/real-device/cf05-pc-light-collapsed.png)）。
2. 约 5 秒后再截是展开的（[cf05-pc-light.png](../images/real-device/cf05-pc-light.png)），这期间 Claude Code 没点它。
3. 下一条消息（i07）到达后又是收起的。
4. 拉成窄窗后仍是收起的（[cf05-i07-pc-narrow.png](../images/real-device/cf05-i07-pc-narrow.png)）。

不能排除第 2 次是维护者在窗口里点开的。所以结论是：**这张卡多数时候是收起状态，「默认展开」在电脑端不稳定**。需要维护者在手机上再看一次，并在电脑端重新打开会话确认。这是客户端怎么渲染的问题，`plan.json` 和 `card.json` 都没错，记忆改不了它，所以没写进 `feedback.json`。

**周小结卡的图表在暗色下是白底（第 6 项暗色不通过）**：卡片背景随暗色变深，两个图表却仍是两块白底。图里的文字能看清，但在深色卡片里很突兀。

![电脑暗色下的周小结图表](../images/real-device/weekly-pc-dark.png)

原因在模板代码，不在记忆：

- `compose.cjs` 把折线图和环形图的 `chart_spec.background` 都写死成近白色 `#FFFEFD`。
- `assets/line.json` 和 `assets/ring.json` 里的轴线、标签、数字颜色都是固定的深色值。
- 卡片其他部分用的是成对的亮色、暗色颜色（`cus-N`），图表的 `chart_spec` 用不了这套颜色，所以不跟着切换。

记忆改不了它，所以也没写进 `feedback.json`。要修得改 `compose.cjs` 和图表素材，再在暗色下复核一次。

> **后续（2026-12-16）**：已修。模板改为图表背景透明、文字不写颜色，由飞书按明暗取色；改后在电脑浅色和暗色下复核过，截图见[功能宣讲稿 §2.5 第 5 条](../feature-talk.md#25-改卡示例用学习手记模板逐项改真机截图)。手机仍没测。

截图（只裁卡片，不含头像和其他消息）：

| 卡片 | 电脑亮色 | 会话列表 | 电脑窄窗 |
| :--- | :--- | :--- | :--- |
| cE01 | [ce01-pc-light.png](../images/real-device/ce01-pc-light.png) | [ce01-list-summary.png](../images/real-device/ce01-list-summary.png) | [ce01-pc-narrow.png](../images/real-device/ce01-pc-narrow.png)（上半部分） |
| cF01 | [cf01-pc-light.png](../images/real-device/cf01-pc-light.png) | [cf01-list-summary.png](../images/real-device/cf01-list-summary.png) | 没测 |
| cF05 | [cf05-pc-light.png](../images/real-device/cf05-pc-light.png)（展开）、[cf05-pc-light-collapsed.png](../images/real-device/cf05-pc-light-collapsed.png)（收起） | [cf05-list-summary.png](../images/real-device/cf05-list-summary.png) | [cf05-i07-pc-narrow.png](../images/real-device/cf05-i07-pc-narrow.png) |
| i07 | [i07-pc-light.png](../images/real-device/i07-pc-light.png) | [i07-list-summary.png](../images/real-device/i07-list-summary.png) | [cf05-i07-pc-narrow.png](../images/real-device/cf05-i07-pc-narrow.png) |
| 现场卡（第 21 轮前） | 没测 | 没测 | [live-pc-narrow.png](../images/real-device/live-pc-narrow.png) |
| 现场卡（第 21 轮后） | [r21-pc-light.png](../images/real-device/r21-pc-light.png) | [r21-list-summary.png](../images/real-device/r21-list-summary.png) | 没测 |
| 周小结卡（4 张图表相同） | 暗色：[weekly-pc-dark.png](../images/real-device/weekly-pc-dark.png)（维护者截，只含图表部分） | — | — |
| cF05、i07 | 暗色：没测 | — | 手机：没测 |

**会话列表摘要对照**：

| cE01（空记忆） | cF01（第 20 轮后） |
| :--- | :--- |
| ![cE01 会话列表](../images/real-device/ce01-list-summary.png) | ![cF01 会话列表](../images/real-device/cf01-list-summary.png) |

**同一任务，空记忆（左）和第 20 轮后的记忆（右），电脑亮色**：

| cE01 | cF01 |
| :--- | :--- |
| ![cE01 真机](../images/real-device/ce01-pc-light.png) | ![cF01 真机](../images/real-device/cf01-pc-light.png) |

## 4. 现场生成一张（第 21 轮前）

请求用 §2.2 那段周学习小结的原文。流程按 SKILL.md：

1. 读 `memory/notes.md`：仓库里的模板记忆是空的（「还没有记录」）。
2. 写 `plan.json`：标题「本周学习小结」，accent 用默认的 butter，三个模块依次是数字格（已学、待学、课程共）、完成度环、每日分钟折线。没写 `summary`，所以摘要就是标题。
3. `gate.cjs`：脚本可判断的条目全部通过（rubric 为空）。
4. `compose.cjs`：输出 4 个文件，card.json 6867 字节。

偏差说明：出卡的 Claude Code 之前读过记忆实验的文档，知道「学习手记 · 」前缀和开头结论这两条偏好。这次刻意只按空的 notes.md 出卡，没加这两条。

真机效果：窄窗下三个数字格仍在同一行，环形图和折线图都完整（[live-pc-narrow.png](../images/real-device/live-pc-narrow.png)）。问题有两个：会话列表里只能看到标题，分不出是哪个模板发的（摘要和 cE01 一样，cE01 的会话列表截图可以说明）；打开后先看到数字格，没有一句话结论。

## 5. 记忆闭环：第 21 轮

在飞书里，维护者这段时间没有回复意见。反馈用的是上面两条真机发现。

**写进 `feedback.json` 的（第 21 轮）**：

- `summary`：真机会话列表里这张卡只显示「本周学习小结」，看不出是哪个模板发的。会话摘要统一写成「学习手记 · 标题」。
- `periodic_conclusion`：真机上打开先看到数字格，没有一句话结论。周期汇报的第一块用 notice 写一句用数字说话的结论，只能用原文数字或由它们直接算出的数。

**运行 `node templates/study-notes-card/scripts/remember.cjs 21 <工作目录>` 后记下了什么**：

- rubric 新增两条，都是活跃状态，没有休眠条目，也没有硬门禁候选。
  - `summary`：配上了脚本检查（摘要前缀「学习手记 · 」），以后由门禁直接判断。
  - `periodic_conclusion`：没有脚本检查，靠模型自查。
- `notes.md`（生成前必读）从「还没有记录」变成上面两条。
- `log.jsonl` 记了第 21 轮。

**按同一请求重新出卡**：

- 读了新的 notes.md。计划里加了 `summary`「学习手记 · 本周学习小结」，第一块加了 notice 结论句。
- 结论句的数字是核算过的：18+24+21+34+28+46+38=209，最大值 46 在周六，17/25 节，剩 8 节。
- `gate.cjs --applies periodic_conclusion`：脚本条目通过（含摘要前缀）。
- `compose.cjs` 输出 7313 字节，模块依次为 notice、metrics、progress、trend。

**真机确认改过来了**：会话列表显示「学习手记 · 本周学习小结」（[r21-list-summary.png](../images/real-device/r21-list-summary.png)），卡片开头是结论句（[r21-pc-light.png](../images/real-device/r21-pc-light.png)）。

| 会话列表 | 卡片 |
| :--- | :--- |
| ![第 21 轮后会话列表](../images/real-device/r21-list-summary.png) | ![第 21 轮后卡片](../images/real-device/r21-pc-light.png) |

工作目录（`plan.json`、`feedback.json`、`gate-log.jsonl`、`out/`）和 `templates/study-notes-card/memory/` 的改动按要求都没有提交，仓库里的模板记忆仍是空的。

## 6. 和离线预览的差异

拿真机截图和 [docs/images/memory/](../images/memory/) 里的离线预览比较，有这几处不一样：

1. **折叠面板**：离线预览里 cF05 是展开的，真机多数时候是收起的（见第 3 节）。这一条和第 6 条暗色图表是影响核对结论的两处差异。
2. **讲座通知 i07**：离线预览有两处画错了，真机都是对的。
   - 离线把 `<text_tag>` 当成原文显示出来；真机是一个橙色的「日程 ↗」标签。
   - 离线把 1px 宽的竖分隔列画成一大块灰色方块；真机没有这块。
3. **折线图**：
   - 离线是直线段，纵轴刻度 0/15/30/45/60，峰值「46」标在点的上方。
   - 真机是平滑曲线，纵轴刻度 0/10/…/60，「46」在点的左侧，带一条引线。
   - 真机上鼠标悬停会出数值提示框和图表放大按钮。
4. **环形图**：真机中心的「已完成」字号更大，接近「68%」；离线是小号注释。
5. **宽度**：
   - 离线固定 600px，真机填满会话区（宽窗约 880px）。
   - 窄窗约 480px 时，三列数字格仍在一行，没有换行或截断。
6. **暗色**：离线预览只有亮色，看不出图表画布不跟暗色切换。真机暗色下两个图表都是白底（见第 3 节）；模板随后已修，见第 3 节的后续说明。
7. **会话列表**：离线用一行模拟的「测试群」来示意。真机只显示摘要文字，前面没有「[卡片]」，内容和离线示意一致。

其中第 2、3 项的五处差异已经在 `tools/preview-card.mjs` 里改掉，离线预览图也重新生成了：`text_tag` 标签、1px 分隔列、平滑折线、刻度步长、峰值引线。折叠面板、环形图中心字号、宽度三处保留，原因写在脚本开头。离线预览图保留，仍可用来讲结构。凡是讲到真机长什么样，以本页截图为准。

## 7. 没测的和局限

- 手机没测，手机上图表是否溢出还不知道。
- 电脑暗色只有一张图表部分的截图：周小结卡的标题区、开头结论、cF05、i07 在暗色下的样子没看到。
- i07 的「立即报名」没点。
- cF05 的折叠面板需要在手机和重新打开会话后复核。
- 现场卡（第 21 轮前）没截到会话列表摘要。它的摘要文本和 cE01 相同，cE01 已在真机上截到。
- 第 21 轮的反馈是 Claude Code 依据真机现象写的，不是维护者在飞书里回的意见。出卡和写反馈的是同一个 Claude Code 会话，而它事先知道实验里的偏好，这一点会让结果偏乐观。
- 飞书版本号没在「关于飞书」页面核对。
