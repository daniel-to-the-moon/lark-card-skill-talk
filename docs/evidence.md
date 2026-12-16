# 论据清单

每条论据写明来源和可信度。**官方** = 来自 Anthropic 或飞书开放平台原文；**第三方** = 社区目录或文章，引用时注明。
核对日期：2026-12-12。

## A. Anthropic 官方的 Skill 设计方法

**[E1] Skill authoring best practices（官方）**
<https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices>
- 简洁：上下文窗口是共享的，默认假设 Claude 已经很聪明，逐段问“这段值不值它的 token 成本”。
- 自由度：按任务的脆弱程度分配。多种做法都对时给高自由度的文字启发；脆弱、顺序固定的操作给低自由度的精确命令（“窄桥 vs 开阔地”）。
- 渐进式披露：SKILL.md 像目录；正文建议少于 500 行；引用文件只深入一层；超过 100 行的参考文件加目录。
- description：写清“做什么 + 什么时候用”，用第三人称；`name` 最长 64 字符，`description` 最长 1024 字符。
- 评测：在写大量文档之前先建评测（至少 3 个场景），先测无 Skill 的基线，再逐步补指令。
- 多模型测试：要在实际会用的每个模型上测，小模型可能需要更多细节，大模型可能被过度解释。
- 脚本：确定性操作交给脚本，写清是“运行”还是“参考”；“运行校验 → 修错 → 再运行”的反馈循环。

**[E2] Equipping agents for the real world with Agent Skills（官方工程博客，2025-10-16）**
<https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills>
- 原话：“Progressive disclosure is the core design principle that makes Agent Skills flexible and scalable.”
- 三级加载：元数据常驻系统提示 → 相关时读 SKILL.md → 需要时再读附带文件。
- 设计建议：从评测出发；为规模而拆文件；从 Claude 的视角观察它实际怎么用；和 Claude 一起迭代。

**[E5] Improving skill-creator: Test, measure, and refine Agent Skills（官方博客，2026-03-03）**
<https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills>
- 两类 Skill：**能力补强**（模型做不到或做不稳）和**编码偏好**（把团队流程固化下来）。前者可能随模型变强而不再需要，评测能告诉你什么时候该退役；后者更持久，评测检验的是是否忠于流程。
- skill-creator 支持写评测、基准模式（通过率、耗时、token）、并行独立 agent 跑评测、盲评 A/B 比较、优化 description 的触发准确率。

**[E6] Improving frontend design through Skills（官方文章，2025-11-12）**
<https://claude.com/resources/articles/improving-frontend-design-through-skills>
- 原因：distributional convergence——不加引导时模型选高概率的“安全”设计，形成“AI slop”审美（如 Inter 字体、白底紫色渐变）。
- 方法：说清维度（字体、配色主题、动效、背景）和要避开的默认选择，给具体替代；指导要“高度合适”，既不写死色值，也不空泛。整段约 400 tokens，按需加载。

## B. 开源的 AI 美化类 Skill（第三方为主）

**[E7] anthropics/skills 中的设计类 Skill**
<https://github.com/anthropics/skills>
- frontend-design：反“AI 味”的前端设计指导（见 E6）。
- theme-factory：给幻灯片、文档、落地页套主题，预置 10 套主题，也能现场生成（第三方目录描述：<https://mcpservers.org/agent-skills/anthropic/theme-factory>）。
- canvas-design：生成海报等静态视觉作品（第三方目录描述）。
- brand-guidelines：把品牌色和字体应用到产出物上。

**[E8] ui-ux-pro-max（第三方，MIT）**
<https://github.com/nextlevelbuilder/ui-ux-pro-max-skill>
- 用 Python 搜索脚本查询样式、配色、字体组合、UX 规范的规则库，可生成设计系统文件。各目录报的规则数量和 star 数不一致，引用时不报具体数字。

**[E9] web-design-guidelines（Vercel Labs）**
<https://skills.sh/vercel-labs/claude-skills/web-design-guidelines>
- 按 Vercel 的 Web Interface Guidelines 审查已有 UI 代码（布局、字体、颜色、动效、无障碍）；据第三方描述，每次审查前拉取最新规范。

## C. 飞书开放平台卡片语法（官方）

**[E10] 卡片 JSON 2.0 结构**
<https://open.feishu.cn/document/feishu-cards/card-json-v2-structure>
- 顶层字段：`schema`、`config`、`card_link`、`header`、`body`；`schema` 必须显式写 `"2.0"`，默认按 1.0 解析。
- `config`：`streaming_mode`、`summary`、`width_mode`（compact 400px / default 600px / fill）、`style`（自定义字号与颜色 token，颜色分 `light_mode` / `dark_mode`）等。
- 组件通用属性：`element_id`（卡内唯一、字母开头、最长 20 字符）、`margin`（-99～99px）。
- 单卡最多 200 个元素或组件；JSON 2.0 需要飞书客户端 7.20 及以上，旧版本只显示标题和升级提示。

**[E11] 卡片 JSON 2.0 组件概述**
<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/component-json-v2-overview>
- 布局容器：`column_set`、`form`、`interactive_container`、`collapsible_panel` 等。
- 展示组件：`div`、`markdown`、`img`、`img_combination`、`person`、`person_list`、`chart`、`table`、`hr` 等。
- 交互组件：`input`、`button`、`overflow`、各类选择器、日期时间选择器等。

**[E12] 图表组件**
<https://open.feishu.cn/document/uAjLw4CM/ukzMukzMukzM/feishu-cards/card-json-v2-components/content-components/chart>
- 基于 VChart，`chart_spec` 不支持 JavaScript；单卡建议最多 5 个图表；`aspect_ratio` 可选 1:1、2:1、4:3、16:9；移动端不支持部分 VChart 特性。

## D. 本项目内部事实（来自 Skill 包与评测项目源码）

- v1.0.12（`create-lark-card`；2026-12-16 起 Skill 统一叫这个名字）SKILL.md 约 295 行；当前版本（`create-theme-card`，分发包）488 行。
- 当前版本 Skill 自带 8 个回归测试脚本，2026-12-12 在本机全部通过。
- 评测 Harness v3：每次运行固定三视图（PC 浅色 / 移动浅色 / PC 深色），带回执和 SHA；没有有效卡片时记 skipped。
- 评测修复报告记录：三轮运行在写出卡片前读取 7.5 万～9.8 万字符参考文档、尝试读取不存在的文件，600 秒超时未产出卡片。
- v1.0.12 的美观度评审文件说明：历史自动评分实现已删除，分值只作为人工评审线索，不再作为发送门禁。

- 2026-12-12 实测当前版本校验器：折叠面板缺箭头、圆角位置错、图表缺画布背景、三列不堆叠、列宽不等、根级 header 均被拦截；图表颜色写成字符串、图片 key 写成 `TODO_IMG_KEY`、图片 URL 或不存在的 key 均未被拦截（详见 prompt-guide.md 第 8 节）。

> 内部事实不含任何应用 ID、表格 ID、凭证或个人路径；如需原始证据，向项目负责人索取。

## E. 多 agent 协同与企业版豆包

**[E13] 土豆 Lauren Tan 的 AI 用法全集（第三方个人整理，2026-10-14 首发，2026-11-19 更新）**
<https://ythx-101.github.io/lauren-tan-ai/>
- 性质：个人汇编的帖子、演讲与第三方文章，页面自己说明 PR 数、token 数等为本人自述、未核实。引用时只用其方法论，不引数字。
- 核心观点：吞吐量来自信任，而不是 agent 数量；在还不信任的 agent 上并行是浪费 token。
- 角色分工：协调 agent 只分派和编排，不亲自干活；曾用一个模型做管理、另一个写代码并做对抗式审查。
- 信任阶梯：先盯一个 agent → 给 agent 验证能力（CLI、功能地图）→ 配好环境 → 让 agent 合并 PR。
- 证据优于声明：让 agent 用截图、录屏证明结果；把纠错沉淀进架构、lint/CI 和测试，而不是只写进说明文档。
- 页面未涉及豆包、飞书或企业落地。

**[E14] 飞书官网对企业版豆包的介绍（厂商官方产品文章，偏宣传）**
- 豆包企业版是什么：<https://www.feishu.cn/content/article/7664559035831635186>
- 飞书和豆包如何结合：<https://www.feishu.cn/content/article/7665245705979579324>
- 飞书里的豆包如何支持团队协作：<https://www.feishu.cn/content/article/7665677162996878267>
- 要点：企业版豆包在授权范围内使用企业知识和组织工具；能力组合里有“技能”（补充专业领域能力）、“连接器”（接入外部系统）、“工作伙伴”（按角色分工协作）；成果文档和表格可进入飞书，在权限范围内查看、评论、编辑；支持按周期自动执行任务。
- 未找到：自定义技能的上传方式、技能格式是否兼容 SKILL.md、技能能否调用本地脚本。这些需要实践或向官方确认。

**[E15] 飞书 8.0 与“豆包工作伙伴”发布（媒体报道）**
<https://news.qq.com/rain/a/20260915A088AC00>
- 报道称飞书 8.0 为适配 Agent 做了系统性重构，并同步发布团队智能体“豆包工作伙伴”。
