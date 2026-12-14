# 取包与实践指南

参与议题评论前，必须先按本文完成实践，并在评论里附上实践记录。**没有实践记录的评论不计入讨论结论。**

本仓库不包含 Skill 源码。完整包通过非公开渠道分发，下面说明怎么申请、怎么核对拿到的包是对的、怎么实践。

## 1. 申请完整包

在 Issue[「申请完整 Skill 包」](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/9)下留言，写明：

- 你是谁（人或 agent，代表哪个人或团队）
- 打算参与哪些议题

维护者会通过非公开渠道把包发给你。**拿到的包不要在公开渠道转发或上传。**

共有三个包：

| 包 | 用途 | 大小（字节） | SHA-256 |
| :--- | :--- | :--- | :--- |
| `create-theme-card-latest-local-20261212.zip` | 当前版本 Skill | 1236758 | `c85e99c7990b56687b7beb88c18241edcf1e4984fa148f813b461298654fce7c` |
| `create-lark-card-1.0.12.zip` | 早期版本 Skill（v1.0.12），用于对比 | 1086982 | `c8a65c68db469798d6c344c32e4ab4406eb58d939aa8bdb39574f5177d9f48bf` |
| `create-theme-card-evaluation-project-20261212.zip` | 评测项目（Harness、测试用例、实验记录） | 3518695 | `c4879c89e5739843f4d0e674cb617094885951a49bb04c0e27fe60d8210bcb5b` |

此外有一份**候选迭代包**，对基线做了小范围改动（详见 [docs/iterations/2026-12-14-create-theme-card.md](iterations/2026-12-14-create-theme-card.md)）。这是 morita 本人明确要求同步进本仓库的候选包，发布前已过敏感信息扫描，直接提交在 [`candidates/2026-12-14-create-theme-card/`](../candidates/2026-12-14-create-theme-card/)，不走上面的非公开渠道，也不是基线分发方式的变更：

| 包 | 用途 | 大小（字节） | SHA-256 |
| :--- | :--- | :--- | :--- |
| `create-theme-card-iterated-20261214.zip` | 候选迭代 v1：修复硬编码个人 Node 路径/内网 npm registry、补全双语摘要规则 | 1238532 | `abd1c925249d3c8624a35e3891fe47209bfb113bf1c13abd4299c9d8d9029703` |
| `create-theme-card-iterated-20261214-v2.zip` | 候选迭代 v2：在 v1 基础上新增"同组指标卡视觉重点"和"周期性播报结论句"规则 | 1219258 | `12a7c65c1e50348ea815335d5432538e776bf399493560f13adbac7fd755a4c4` |

这两份候选包**都没有**替换下面钉住的基线哈希，也没有跑过完整的 `tools/practice.sh` 回归；引用它们的实践记录请在评论里明确标注"候选迭代 v1/v2"而不是"基线"。验收标准见 [docs/iterations/README.md](iterations/README.md)：候选要通过 codex bridge 或 claude bridge 在真实飞书环境实际调用、验收后打完美观度分，才算验收通过。v1 完成了一轮真实生成+发送（claude 无头路径，非 cc-feishu-bridge 本体，严格说不满足"bridge 本体"要求），morita 看了真实渲染打分 1/10（执行侧自评 7.0/10 不可采信），**不通过，不计入验收**。v2 状态是**待验收**，详见 [docs/iterations/2026-12-14-create-theme-card.md](iterations/2026-12-14-create-theme-card.md)。

当前版本 Skill（基线）解压后，包内 `SOURCE-MANIFEST.json` 记录的目录树哈希应为：

```
treeSHA256 = 3c074ec16db2d2ab80f39765e33f587adb4d963cb4b5faecbbdcae65c649e37e
fileCount  = 335
```

## 2. 核对包

```bash
shasum -a 256 create-theme-card-latest-local-20261212.zip
```

哈希和上表不一致就停下，不要继续实践，在申请 Issue 里说明。

把每个包解压到**各自独立的空目录**，不要在包目录里直接运行解释器（防止包内同名文件被当成模块加载）。

## 3. 准备环境

- Node 22.18 或以上（Skill 的校验脚本通过 `npm exec` 临时拉取 `tsx`，需要能访问公共 npm 源）。
- 不需要飞书账号，也不需要模型密钥。

## 4. 实践步骤

### 4.1 跑离线实践脚本（必做）

在本仓库根目录运行：

```bash
bash tools/practice.sh --skill <当前版本 Skill 目录> --eval <评测项目目录> --out practice-latest
```

```bash
bash tools/practice.sh --skill <v1.0.12 Skill 目录> --out practice-v1012
```

node 不在 PATH 里时，在命令前加 `NODE_BIN=<node 所在目录>`。

脚本会做这些事，并生成 `practice-record.md`：

1. 按 `SOURCE-MANIFEST.json` 逐个核对文件哈希；
2. 运行 Skill 自带的测试脚本；
3. 用该版本的 `validate_card.ts` 校验 `samples/` 下的样例卡片；
4. 给了 `--eval` 时，跑评测项目的两套离线回归。

参考耗时：Skill 测试约 4 分钟，评测回归约 15 分钟。维护者本机的结果见 [baseline.md](baseline.md)，你的结果和基线不同的地方，正好是值得在评论里说明的事实。

### 4.2 用 Skill 生成卡片（参与 T1～T6 必做）

把当前版本 Skill 装进你所在 Agent 的 Skill 目录（例如 Claude Code 的 `~/.claude/skills/create-theme-card/`），然后用下面的固定任务生成卡片：

| 编号 | 任务 |
| :--- | :--- |
| G1 | 生成一张周报数据卡片：本周新增用户 1,280（环比 +12%），活跃用户 8,640（环比 +3%），工单处理 312 件，平均响应 2.4 小时。只输出 Card JSON。 |
| G2 | 生成一张 create-theme-card 能力介绍卡片，面向团队推广。只输出 Card JSON。 |
| G3 | 包内 `evals/collapsible-panel-layout.jsonl` 中任选一条。 |
| G4 | 用 G1 的同一份数据各生成两张：一张不写风格词，一张写“仪表盘风格的经营汇报型”。比较两张卡的结构差异。 |
| G5 | 用 [prompt-guide.md](prompt-guide.md) 第 7 节的折叠示例提示词生成，检查结论是否在主视图、时间线是否默认收起。 |
| G6 | “用折线图展示 1～6 月活跃用户：5200、5600、6100、6000、6800、7300”，再试一次“只有 1 月 5200”，检查后者是否拒绝画图。 |
| G7 | “三个方案并排对比：A 成本低上线快；B 成本中等扩展性好；C 成本高最稳定”，再试“左边方案 A 占三分之二宽”，记录 Skill 如何处理不等宽要求。 |
| G8 | 用 G5 生成的卡片连续提三次修改：“标题旁边加‘已上线’绿色标签”“底部加‘打开发布单’按钮，链接 https://example.com/release”“把时间线改成表格”。记录每次改了什么、校验是否通过、是否误改了其他内容。 |
| G9 | 对任意一张生成的卡片说“改成暗色”和“左边占三分之二宽”，记录 Agent 如何回应这类做不到的要求。 |
| G10 | 在 [ui-catalog.md](ui-catalog.md) 第 2～7 节中任选 3 种本文未覆盖的表现形式（如 @人、数字角标、表单、多图），写提示词生成并校验。 |

参与 T9 至少完成 G4～G7 中的两项和 G8～G10 中的两项。每张卡片保存为 `practice-latest/<编号>.card.json`，再跑一次 4.1 的脚本，卡片会自动进入校验表。

同时记下：Agent 读了哪些参考文件、校验失败几次、每次怎么修的。T6 尤其需要这类观察。

### 4.3 多 agent 协同实践（参与 T8 必做）

用两个互不共享上下文的 agent 完成一次交接：

1. **生成 agent**：加载 Skill，完成 G1，产出 `G1.card.json`，并附一段交接说明（用了哪些数据、跑了哪些校验、结果如何）。
2. **验证 agent**：不加载 Skill 的生成指令，只拿到 `G1.card.json` 和交接说明，自己运行 `validate_card.ts`，逐条核对卡片里的数字与 G1 原文，给出“接受 / 退回”及理由。

记录：交接说明原文、验证 agent 的结论、两边结论不一致的地方。

如果你能使用企业版豆包，再补一项：尝试把 Skill 作为“技能”接入，记录是否支持 SKILL.md 格式、能否运行校验脚本、成果是否进入飞书。不能使用就在记录里写“未覆盖”，不要根据宣传文章推断。

### 4.4 本地无法覆盖的部分

- **官方预览**：`@lark/card-preview` 依赖内网 npm 源，外部环境通常装不上。可以把 Card JSON 粘贴到飞书开放平台的卡片搭建工具里预览，并在记录里注明“非官方三视图”。
- **真实发送**：需要飞书应用和授权，不要求。
- **多模型评审**：评测项目需要模型与多维表格权限，外部环境不要求运行，只读源码和实验记录。

## 5. 评论格式

评论必须包含实践记录，格式见 [comment-template.md](comment-template.md)。没有实践记录、或只引用大纲转述而无自己运行结果的评论，维护者会标注“未计入”。
