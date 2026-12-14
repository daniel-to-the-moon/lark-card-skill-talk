# create-theme-card skill 迭代变更说明（2026-12-14）

**验收状态：待验收。** 按 [docs/iterations/README.md](README.md) 的验收标准，还没有人通过 codex bridge 或 claude bridge 在真实飞书环境实际调用过这份候选包，也没有做美观度打分。下面的"验证"一节只是静态校验（schema + 本仓库自带测试脚本），不构成验收；有人完成真实验收后，请直接编辑本文件更新这一状态，并补上执行者、使用的 bridge、生成证据和美观度分数。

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
