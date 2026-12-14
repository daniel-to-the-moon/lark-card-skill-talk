# create-theme-card skill 迭代变更说明（2026-12-14）

**验收状态：待验收。** v1 完成了一轮真实生成+发送（claude 无头路径，非 cc-feishu-bridge 本体），但按 [docs/iterations/README.md](README.md) 的标准严格说还缺 bridge 本体调用；morita 看了真实渲染后打分 1/10，不通过，所以**不计入"验收通过"**，只作为失败案例记录根因。已发 v2 候选 `create-theme-card-iterated-20261214-v2.zip` 修复，v2 同样待验收。

## v2（美观度修复，待验收）

v1 真实验收后，morita 本人看了飞书里的真实渲染，打分 **1/10**（执行侧自评 7.0/10，只按 JSON 结构判断——这次差距说明自评分不能单独采信，必须有人看真实渲染）。截图显示：没有用任何主题、四张指标卡完全等重的灰色方块、没有结论句，观感很"默认 AI 输出"。

根因：SKILL.md 的「飞书业务卡片基线」在没有指定主题、也没人明确要"数据洞察"时，只保证指标卡结构正确（三层、`grey-50` 底），没要求任何视觉重点或结论性文字。

v2 只改了 SKILL.md 这一节，新增两条规则（没有改视觉主题体系，没有放松"不编造数据"等硬性规则）：

1. **同组指标卡必须有一个视觉重点**：按业务重要性或用户点名顺序选一个主指标，用更大字号/强调色数值或一个短徽记区分，不破坏 `grey-50` 整体一致性，不是给每张卡换彩色底。
2. **周期性播报卡必须有一条由真实数字推出的结论句**：周报/日报/月报等场景，即使没人明确要洞察，也要有一条基于卡片内已展示数字的结论性判断，不能编造没有的数据。

| 包 | 用途 | 大小（字节） | SHA-256 |
| :--- | :--- | :--- | :--- |
| `create-theme-card-iterated-20261214-v2.zip` | v2 候选：在 v1 基础上新增视觉重点+结论句规则，路径 [`candidates/2026-12-14-create-theme-card/create-theme-card-iterated-20261214-v2.zip`](../../candidates/2026-12-14-create-theme-card/create-theme-card-iterated-20261214-v2.zip) | 1219258 | `12a7c65c1e50348ea815335d5432538e776bf399493560f13adbac7fd755a4c4` |

**v2 生成记录已完成，等 morita 打分**：同样是 claude 无头路径（非 cc-feishu-bridge 本体），同一个隔离工程方式，同一组 G1 数字。取包时核对过候选包 SHA-256 与上表一致。

- **校验**：`validate_card.ts` 校验中有一次失败——生成时先给"新增用户"用了 `heading-1`，被 `houseRule/metricValueHeading` 拦下（指标数值只能用 `heading` 字号），改用 `heading` 字号 + 顶部徽记后通过；修完后独立重跑也通过。
- **编译与发送**：`compile_card_for_lark_send.mjs` 编译成功（`section_muted` 仍编译为 `cus-0`）；真实发送给 morita 本人，API 返回成功（message_id、本机产物路径按仓库规则不贴在这里，见项目线程）。
- **卡片结构**：标题"周报数据" + 蓝色图标，副说明"本周数据概览"，随后一行普通小字结论句"新增与活跃用户环比均增长，本周用户增长稳健。"（只用了卡片上已展示的两个正向环比，没有引入新数据）。四张指标卡仍是两行两列、`grey-50` 底，没有任何一张换彩色底，没有使用任何内置主题。"新增用户"卡顶部多了一行绿色加粗"本周焦点"徽记，数值本身用绿色加粗 `heading`；其余三张数值是默认色 `heading`。
- **执行者的客观观察（不是打分）**：
  - "视觉重点"规则被 schema 的 `houseRule/metricValueHeading` 卡住了字号这条路——指标数值只能用 `heading`，不能比别的卡更大，所以重点卡和其它卡实际字号相同，区分只剩数值变色和多一行徽记，效果比预期弱；因为多了一行徽记，这张卡会比同排右边那张高一行。
  - 结论句确实加上了，但渲染上只是一行普通小字，没有加粗或独立强调样式，容易被扫过去。
  - 工单处理、平均响应两张卡本来就没有环比数据，生成时补了"本周累计""本周平均"这类口径说明文字，不是编造的数据，但整体视觉还是偏朴素。
- **仍未覆盖**：官方预览这次仍然装不上（`@lark/card-preview` 本机安装失败），没有本地预览图；双语摘要规则这次任务还是纯中文，没触发。

等 morita 看过飞书里的真实渲染并打分后，再更新这一节的验收状态。这次只试了"数值变色+徽记"一种在现有规则下合规的强调方式，没有对比过其它同样合规的做法（比如换一种徽记样式、加边框、调整间距），所以字号规则是不是真的限制住了视觉重点，目前证据只够说明"heading-1 被拦下"这一点，还不足以下结论。如果分数不够，下一轮应该先比较几种合规强调方式、拿到真实渲染评分后再判断要不要动字号规则；结论句的可读性（目前是一行普通小字）也需要同样先看真实渲染反馈再决定怎么改。

## v1（真实生成+发送已完成，美观度不通过，不计入验收）

## 生成记录（2026-12-14，G1 周报卡片，不是通过验收）

- **执行者与路径**：Claude Code 2.1.330 无头模式（`claude -p`），代表 morita 在他本人 Mac 上执行。这是 **claude bridge 的等价路径，不是 cc-feishu-bridge 本体**——那台机器 PATH 里没有 `cc-feishu-bridge` 和 `codex` 命令，所以这次既没有从飞书聊天发起，也没有经过 codex bridge；按 [docs/iterations/README.md](README.md) 的标准，这一条本身就不满足"通过 bridge 本体调用"，以后有人走 bridge 本体验收时请替换/补充这条记录，不要合并成一条。
- **隔离与哈希**：候选包装进一个空工程的 `.claude/skills/`，用 `--setting-sources project` 只加载项目级 skill，没有碰这台机器已装的基线 skill。候选包 SHA-256 核对为 `abd1c925249d3c8624a35e3891fe47209bfb113bf1c13abd4299c9d8d9029703`，和上面表格一致。
- **任务**：`docs/practice.md` 的 G1（周报数据卡片），用文档给定的原始数字，没有占位数据。
- **生成与校验**：子进程约 2 分 36 秒；`validate_card.ts` 一次通过，独立重跑一遍仍通过；`compile_card_for_lark_send.mjs` 编译成功（自定义色 `section_muted` 编译为 `cus-0`）；没有选用任何内置主题（dashboard/modern-minimal/custom-visual 均未使用）。
- **真实发送**：用 bridge 机器人凭证通过 OpenAPI 发给 morita 本人（白名单内），API 返回成功。发送证据（message_id、生成产物在 morita 本机的具体路径）按仓库规则不贴在公开文档里，只在项目线程里留存，需要时向 morita 本人核对。
- **执行侧自评（不计入验收美观度）：7.0/10**。这只是执行者当时只依据 JSON 结构、用自定口径给出的主观判断，没有看到真实渲染，也没有套用 `docs/restoration-report.md` 的统一评测口径，**不能代表验收结论**。
- **morita 人工评分（权威分数）：1/10**，看了飞书真实渲染截图后给出。截图显示：没有用任何主题，四张指标卡完全等重的灰色方块，没有结论句，观感很"默认 AI 输出"。这个分数和执行侧自评差 6 分，说明自评分不能单独采信，必须有人看真实渲染才算数。

**没覆盖到的，明确记录，不算已验收**：
- **官方预览**：`@lark/card-preview@0.0.6` 在公网 npm 上这次返回 404，没有生成本地预览图，也没有伪造替代图。
- **真实渲染截图**：飞书客户端里的实际渲染（手机端、电脑端、深色模式）还需要 morita 自己看一眼确认，执行者拿不到这个截图。
- **双语摘要规则**：这次任务本身是纯中文、没有 `config.locales` 双语，所以这次迭代新加的 `config.summary.i18n_content` 规则没有被触发，仍未覆盖。
- **Node 路径可移植性**：候选包改动确实在这台机器上没有因写死路径报错，但子进程是靠执行者在提示里给的 Node 22 路径跑起来的，所以这只说明"没有触发写死的旧路径"，不算是对新加的 `node -v` 检查提示的实测。

候选迭代包，由 morita 在另一个工作环境里对 `create-theme-card-latest-local-20261212.zip` 做的改动，这里同步记录并附上候选包供申请方比对。**和 [docs/practice.md](../practice.md) 里钉住的基线包不是同一份**，没有替换基线，也没有重新跑 `tools/practice.sh` 的完整回归（见下方“未做的事”）；在议题讨论里引用这份候选包的实践记录时请明确标注是针对候选迭代、不是基线。

按本仓库惯例，基线包不提交进源码树，只通过非公开渠道分发；但这次是 morita 本人明确要求把候选包同步进本仓库。原计划用 GitHub Release 附件分发（不进源码树，更接近现有惯例），但当前会话的 GitHub 权限不允许创建 Release（`Creating, editing, or deleting releases is not permitted for this session type`），所以改为直接提交进 [`candidates/2026-12-14-create-theme-card/`](../../candidates/2026-12-14-create-theme-card/)。发布前已过敏感信息扫描（未发现密钥、凭证、真实 app/table ID 或其他人员路径）：

| 包 | 用途 | 大小（字节） | SHA-256 |
| :--- | :--- | :--- | :--- |
| `create-theme-card-iterated-20261214.zip` | 候选迭代（见下方改动），路径 [`candidates/2026-12-14-create-theme-card/create-theme-card-iterated-20261214.zip`](../../candidates/2026-12-14-create-theme-card/create-theme-card-iterated-20261214.zip) | 1238532 | `abd1c925249d3c8624a35e3891fe47209bfb113bf1c13abd4299c9d8d9029703` |

## 输入
- `create-theme-card-latest-local-20261212.zip`：本机当前安装的 create-theme-card skill。
- `create-theme-card-evaluation-project-20261212.zip`：一个更大型的评测/实验仓库（源自 ByteDance 内部"豆包 lark-im"优化项目演化而来），包含 CARD_RULES.md、CATALOG.md、12 套自定义视觉主题、7 维美观度评测口径（SCORING.md）、以及大量历史实验/修复记录。

## 结论：两者不是同一代码分支，未整体合并
对比后发现评测项目和本机 skill 目录结构、校验脚本（`validate_card.ts` 行数相差近一倍）、资产组织方式（`style/default` vs `references/themes`）均不同源，属于两条独立演化的代码线。评测项目里记录的大量历史坑（如引用了不存在的 `components/column.md`、字段名枚举与用户诉求冲突、暗色 `grey` token 覆盖不全等）都是**另一条分支的具体实现细节**，在本机 skill 里要么不存在对应代码路径，要么已经用不同方式规避，照搬会引入不存在的风险，因此没有照抄这些修复。

实际比对后，本机 skill 的硬性规则列表、主题路由（modern-minimal / dashboard / custom-visual 含 12 个子风格）、图标底座规范、Base 数据组件选型规则等已经相当完整，部分比评测项目的 SKILL.md（v1.1.3 分支）更细致。

## 本次实际改动（均已用本仓库自带校验/测试脚本验证）

1. **修复可移植性 bug（上一版 DELIVERY.md 已记录但未处理）**
   - `SKILL.md` 和 `scripts/test_collapsible_panel_rules.mjs` 里写死了某台机器的个人 Node 安装路径 `/Users/bytedance/.nvm/versions/node/v22.22.3/bin` 和内网专用 npm registry `https://bnpm.byted.org`，一共出现 8 处。
   - 这类硬编码会导致 skill 搬到其它机器（比如这次 morita 的环境）后，调用 `@lark/card-preview` 全部失败。
   - 已改为：依赖当前环境已安装的 `node`/`npx`（Node `^22.18.0`），默认走当前环境配置的 npm registry；新增一条 NEVER 规则明确禁止以后再写死类似路径/内网源；新增首次使用失败时的排查提示（检查 `node -v`/`npx -v`，如实告知环境问题，不臆造结果）。

2. **补全双语摘要规则**
   - `references/content.md` 新增：卡片中英双语，或 `config.locales` 同时含 `zh_cn`/`en_us` 时，除 `config.summary.content` 外必须补 `config.summary.i18n_content.zh_cn` 与 `config.summary.i18n_content.en_us`，避免单语言用户在消息列表看到平台默认文案（该字段 schema 本身已支持，此前只是没写进规则）。

3. **更新清单**
   - `SOURCE-MANIFEST.json` 中三个改动文件的 `bytes`/`sha256` 已重新计算；聚合 `treeSHA256` 是改动前旧值，未重算，已加 `note` 字段说明，避免造成"全量已校验"的假象。

## 验证
- `npx tsx scripts/validate_card.ts evals/collapsible-panel-valid.card.json` → 通过。
- `scripts/test_*.mjs` 全部测试套件（含修复后的 `test_collapsible_panel_rules.mjs`，共 8 个脚本 / 超过 60 个子用例）全部 PASS，无新增失败。

## 未做的事
- 没有把评测项目里 12 套主题模板、CARD_RULES.md、CATALOG.md 等整体移植进来——本机 skill 已经有自己的 custom-visual 12 子风格体系（`references/themes/custom-visual/`），两套主题命名虽然重叠但实现细节不同源，盲目合并风险大于收益。
- 没有运行评测项目里的 7 维美观度评测（AB50、GPT/Gemini 双裁判）——该评测依赖内部 Trae CLI、内网模型账号和真实飞书 Base/发送权限，本环境无法接入，也不在这次"优化 skill"的授权范围内。
- 没有改动主题视觉规则本身（间距、字号、图标底座等）——现有规则已经很细，没发现需要改的具体 bug，继续改容易引入新的不一致。
