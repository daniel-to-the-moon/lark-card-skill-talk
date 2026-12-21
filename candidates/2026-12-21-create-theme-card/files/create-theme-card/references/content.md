# 卡片内容规范 (Content)

本文件是 create-theme-card 的共享**内容层** skill，与当前目录的 Schema 层和 `../references/themes/`（主题/视觉层）平级。所有主题（`modern-minimal` / `dashboard` / `custom-visual`）和 `../SKILL.md` 共用本文件，统一约束「写什么文字、用什么口径、信息是否真实、来源怎么给」。

职责边界：

- 本文件只管**内容与文案**，不管 schema 字段（见 `./index.md` 与 `../scripts/validate_card.ts`），也不管视觉风格（见 `../references/themes/*`）。
- 主题文件和 `../SKILL.md` 不再重复这里的内容规则，需要时按路径引用本文件。

## 信息真实性

- 禁止编造指标、数据、统计值。用户未提供且不可验证的数字，不写成真实值。
- **没有真实数据就空着，不做兜底。** 拿不到的指标、图片、人员、ID，一律不输出对应字段或组件，也**不写 `TODO_*` 占位符**（`TODO_METRIC` / `TODO_IMG_KEY` / `TODO_OWNER` / `TODO_ID` / `TODO_USER_ID` / `TODO_MEMBER_IDS` / `TODO_METRIC_SCOPE` 等），不用 `—`、`metric to confirm`、`N/A` 之类的替代文本占住版面。占位物会渲染成一个「看起来有、实际不可用」的元素，比不展示更糟。
- 分类处置：
    - **数据 / 指标**：某个数值拿不到，就不写这一项；整组指标都拿不到，就不生成这个指标区块。剩余能写实的内容照常写，不要为了版面对称补空位。
    - **图片**：没有可用 `img_key` 就整个不写 `img` / `img_combination` 组件，改用文字、分栏或纯色区块表达。禁止把图片 URL 塞进 `img_key`，也禁止写 `TODO_IMG_KEY` 这类假 key——假 key 会让卡片在预览和真实渲染时直接报错（`card contains invalid image keys`）。任务明确要求“呈现图片素材”时，若 source 返回可用 `img_key` 就必须实际嵌入；若只返回图片引用、file_key、消息附件标识或 URL，则必须原样显示可核验标识或真实链接并标注“来源中的图片引用”，不能只写“包含图片”。
    - **人员**：有有效用户 ID 时，单人用 `person`，多人用 `person_list`；没有有效 ID 就不输出人员组件，需要交代责任人时用纯文本写清姓名或角色，或向用户确认。不要编造 ID，也不要输出会渲染成「未知用户」的人员组件。
    - **链接**：规则一致，见下方「按钮与链接」。
- 示例 / 模拟数据：**仅当用户明确要求**示例、演示、模板类卡片时才生成模拟数据，且**第一屏必须**标注「示例数据」或「模拟数据」；禁止把示例 / 模拟数据写成真实线上状态，更不要拿它来填补用户没给的真实数据。
- 禁止编造真实来源链接、URL、`open_id` / `chat_id`、审批单号、负责人、真实日期或外部系统标识。
- **事实状态不得升级**：方案文档、Wiki 描述、会议邀请、日程标题、待评审材料分别只代表“材料观点 / 议题 / 待评审项”。除非 source 明确写出已确认、已决定、达成一致或会议纪要中的结论，否则不得改写为“共识”“决策”“已确认”“已通过”。
- **运行环境不是业务事实**：模型名称、Agent 名称、当前运行版本、智能推荐、系统能力说明等，仅当用户明确要求或 source 真实返回时才可进入卡片；不得自动生成模型页脚、推荐语或能力背书。
- **稀疏来源转成问题，不转成事实**：任务要求的模块缺少事实时，可以依据用户点名的模块生成具体、可执行的待确认问题，并明确标记为“待评审/待确认”；不得只放模块标题加“待汇总”，也不得把问题的潜在答案写成事实。

## 来源与引用

- 资讯、咨询、新闻、行业动态、每日摘要、推荐阅读类卡片**必须**给出来源链接；没有可验证来源时不编造，标注「来源待补充」或只输出可验证内容。
- 来源链接二选一排版，除非用户明确要求同时展示：
    - **正文内嵌**：在对应资讯标题或句尾直接放来源链接，如 `**Google I/O 明天开场**（[Google Developers](https://example.com)）`。
    - **末尾来源模块**：最后增加「来源」模块，用数字序号列表纵向排布，如 `1. [Google Developers：Get ready for Google I/O 2026](https://example.com)`；正文中可用 `[1]`、`[2]` 对应来源序号。
- 末尾来源模块不要把多个链接用 `｜`、逗号或空格挤在同一行；每条来源单独一行，标题可读、链接可点击。
- 资讯正文优先写「发生了什么 + 为什么重要 + 建议关注什么」，避免只堆标题或来源列表。

## 按钮与链接 (Actions)

### 上下文完整与语义组件选择

- 上下文完整优先于组件数量：卡片应保留理解和执行所需的业务对象、当前状态、时间/截止时间、负责人或参与人、来源以及下一步；源内容没有的信息继续按真实性规则省略，不为凑齐结构编造。
- 正文内联跳转使用 Markdown link，适合来源、相关文档、对象名称或句内引用；整卡只有一个一致目标时才考虑 `card_link`，不要让整卡跳转与内部按钮产生冲突。
- 存在明确行动时使用 `button`，例如查看、确认、提交、处理或打开详情；仅供阅读的来源链接不升格为主按钮，同一目标也不同时重复为正文链接和按钮。
- 人员信息必须按展示密度选择：单人负责人、作者或审批人用 `person`；多人协作、参与人或负责人集合用 `person_list`，作为紧凑人员胶囊展示。两者都只使用真实有效用户 ID。
- `mention` 用于句中点名、责任提醒或明确需要某人关注的语义，不是独立装饰组件；只有来源已提供可验证 mention 表达并具有真实有效用户 ID 时才保留，不能用纯文本 `@姓名` 冒充可点击或可通知的 mention。

- **禁止占位 URL**。没有真实可跳转地址时，绝不写 `TODO_LINK`、`TODO_FORM_LINK`、`https://example.com` 或任何编造地址。占位 URL 会渲染成一个点下去必然失败的入口，比没有链接更糟。
- 没有真实 URL、回调或其它可执行 behavior 时，**不得渲染成按钮或其它可点击控件**。把真实但尚未接入的动作写成普通文本，例如“后续动作：补充入口后执行”，并清楚标注待接入；不要用无 `behaviors` 的 `button` 或空 `behaviors` 的按钮外观冒充可操作入口。
- 只有真实可执行 behavior 存在时才保留按钮；纯装饰或地址待补的动作一律不用按钮外观。
- 根级 `card_link` 同理：没有真实地址就整个不写，不要用占位值填满。

## 文案 (Copy)

- 按钮、链接文案使用具体动词，最多 3 个词，脱离上下文也能理解；避免 `OK`、`Submit`、`Click here`、`Continue` 这类无信息文案。
- 链接文字必须能独立理解，不依赖上下文猜测目标。
- 优先具体、声明式表达，避免营销空话。禁用文案：`Click here`、`Oops!`、`Something went wrong`、`Unleash`、`Supercharge`、`Transform`、`Elevate`、`Empower`、`Next-generation`、`Seamless integration`。
- 列表（bullet）只用于真实步骤、待办、来源、日志，或无法扫描成 surface 的密集事实；表达型内容优先视觉化区块（具体视觉手法见各主题 `../references/themes/*`）。

## 卡片摘要 (Summary)

- **每张卡片都必须写 `config.summary.content`**。它是消息列表、通知横幅和会话摘要里唯一可见的文本；不写就只能回落到平台默认文案，用户在列表里看不出这张卡片讲了什么。
- 摘要写「主对象 + 关键结论」，8–60 字。少于 8 字信息量不足，多于 60 字在消息列表里会被截断。
- 摘要必须是本卡的真实内容，不能是占位符或兜底文案：禁止 `TODO_*`，以及「你有一条新通知」「新消息」「卡片」这类平台默认文本。
- 摘要由卡片自身内容归纳而来，属于已知信息，永远写得出来；它不得引入卡片正文里没有的数据，也不因为正文缺数据而省略。
- 摘要语言跟随卡片主语言。当卡片是中英双语，或 `config.locales` 同时包含 `zh_cn` 与 `en_us` 时，除 `config.summary.content` 外还必须补 `config.summary.i18n_content.zh_cn` 与 `config.summary.i18n_content.en_us`，两者都要满足上面的真实性与字数要求，不能只写其中一种语言后让另一语言回落到默认文案。

## 数据可视化诚实性

- 趋势、对比、占比、排行等用户明确要求的图表，优先用 `chart` 或 `table` 表达；**禁止**用 Markdown / ASCII 字符伪造图表替代。
- 组件由数据关系决定：明细、字段结构和代表记录优先 `table`；趋势、对比、构成优先 `chart`；单值状态优先紧凑指标或 Tag。Base 数据不得固定套用“分栏 + Markdown”，也不得把 `null`、`undefined`、`NaN`、`N/A` 等缺失值当成正常图表类别或数值。

## 内容门禁 (preflight)

输出前自检（schema 合法性由 `../scripts/validate_card.ts` 保证，视觉门禁见各主题 `../references/themes/*`，本节只管内容）：

- `summary_present`（error）：`config.summary.content` 存在、8–60 字，且不是 `TODO_*` 或平台默认文案。
- `no_placeholder_content`（error）：全卡不存在任何 `TODO_*` 占位符，也不存在 `—`、`N/A`、`metric to confirm` 这类替代文本。缺数据的字段或组件应整体省略，而不是填占位。
- `no_placeholder_url`（error）：全卡不存在占位或编造 URL（`TODO_LINK`、`TODO_FORM_LINK`、`example.com` 等）；没有真实 URL、回调或其它 behavior 时，不生成按钮或按钮外观，改用普通文本说明待接入动作。
- `no_unbound_action_control`（error）：每个按钮及具有按钮视觉的交互容器都绑定真实可执行 behavior；空 behavior 的普通内容容器不得使用 CTA 文案或按钮样式。
- `epistemic_status_preserved`（error）：方案材料、日程和待评审议题没有被升级成共识、决策或已确认结论；运行环境和模型信息没有被当成业务内容自动注入。
- `no_invented_metrics`（error）：用户未提供的数字不出现在卡片里——既不写成真实值，也不用占位顶替。仅当用户明确要求示例数据时可生成。
- `no_placeholder_image`（error）：每个 `img` / `img_combination` 的 `img_key` 都是真实可用的 key；没有可用 key 时该组件整体不出现，且 `img_key` 内不得是 URL。
- `sources_for_news`（error）：新闻和推荐类卡片必须包含可验证来源；没有可验证来源时只输出可验证内容，不编造来源。
- `sample_data_labeled`（error）：示例 / 模拟数据已在第一屏标注。
- `no_ascii_chart`（error）：用户要求的图表未用 Markdown / ASCII 伪造。
- `real_member_components`（error）：涉及真实成员时优先使用 `person` / `person_list`；人员组件必须使用真实有效 ID，没有有效 ID 就不输出人员组件，不得使用空值、`TODO_*` 或编造 ID。
- `semantic_component_match`（warning）：上下文完整；正文跳转、明确行动、单人、多人和句中点名分别匹配 Markdown link、`button`、`person`、`person_list` 和可验证 mention 语义，且没有重复表达。
- `meaningful_copy`（warning）：按钮 / 链接文案具体可理解，未命中禁用文案。
