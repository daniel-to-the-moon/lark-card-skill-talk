---
name: create-theme-card
description: 根据用户的自然语言诉求生成有效的飞书/Lark 互动卡片 JSON，并在校验后生成本地预览图、必要时导入 builder-next editor 页面继续编辑。用户要求生成/创建/设计卡片、输出互动卡片 JSON、webhook 请求体、OpenAPI 互动消息载荷、预览卡片效果、导入编辑器，或要求发送卡片、发给我、发到群里、通知某人时使用；核心场景包括报表/仪表盘、宣传推广、表单/操作类卡片、通知、审批、告警、自定义视觉卡片、真实人员展示和多图混排，以及任何需要输出卡片 JSON 而不是普通文字的任务；会按需求加载 references/themes 目录中的主题风格。
---

# 飞书主题卡片生成

## 内容规范

- 文案、信息真实性、来源与引用、缺数据时的留空规则、内容门禁等**内容层规则**统一见 `references/content.md`，本文件与各主题不重复。
- schema 字段与校验见 `references/index.md` 与 `scripts/validate_card.ts`；视觉风格见 `references/themes/*`。
- 生成与校验以机器可读根 schema `references/card-schema.json` 为准；使用颜色枚举时读取 `references/schema/config/shared-primitives/color/enumerations.md`，不得凭经验编造颜色值。
- 本 Skill 只负责卡片生成、schema 校验、预览和 `references/beauty-review.md` 中的发送前定性自检，不包含质量评分、人工校准或评测报告能力。

## 硬性 NEVER 清单

- **NEVER** 在 `img` 中直接放图片 URL，也 **NEVER** 写 `TODO_IMG_KEY` 之类的假 key（会导致渲染报错 `card contains invalid image keys`）；没有可用 `img_key` 时整个不写该图片组件，改为文本/分栏表达。
- **NEVER** 把 `[REDACTED_IMAGE_KEY]`、`TODO_IMG_KEY`、`PLACEHOLDER` 等脱敏/占位值保留在 Markdown 图片语法 `![...](...)` 中；Card Preview 仍会把它当真实图片加载。此时删除图片语法，只用普通文本写“图片引用不可用”及可核验的非敏感附件 ID（若 source 提供）。
- **NEVER** 把 source 中已经出现的真实 `img_key` 描述成“未提供”“不可用”或“已脱敏”。群聊线程记录卡没有嵌入图片时，固定写“来源含 1 张图片引用；本卡未嵌入”（数量按 source 调整），不得追加“脱敏、过期、不可用、无权限”等未经 source 明示的原因；不得把“未嵌入”改写成“没有真实引用”。
- **NEVER** 用翻译、归纳或意图解释冒充“用户原始诉求”。摘要不得使用“用户原始诉求”这个标题；可另标“诉求摘要”。任务要求呈现原始诉求时，原消息正文的所有文字行必须逐字进入 `collapsible_panel`，只允许删除会触发加载的 Markdown 图片语法并用上条固定事实句代替；主视图再放一段逐字短引文，不得只给改写摘要。
- **NEVER** 给缺失的数据、人员、ID 补占位物。图片、数据、人员等拿不到真实值时一律留空——不输出该字段或组件，不写 `TODO_*`、`—`、`N/A`，规则见 `references/content.md`。
- **NEVER** 给按钮或链接编造地址，包括 `TODO_LINK` 之类的占位 URL；没有真实 URL、回调或其它可执行 behavior 时，不生成按钮或按钮外观，改用普通文本说明待接入动作。只有真实可执行 behavior 存在时才输出 CTA。
- **NEVER** 输出无 behavior 的按钮或“空文字 + 图标 + 无 behavior”的仅图标按钮；这会显示成可点击控件却无法操作。没有真实行为时省略按钮，或改用不带按钮外观的普通 `standard_icon` / Markdown 文本。
- **NEVER** 默认同时输出裸 card 和 webhook/OpenAPI 外层包装；除非用户明确要求外层请求体，默认只输出 Card JSON 对象本身。
- **NEVER** 发送 `interactive` 消息时再把 Card JSON 包成 `{"msg_type":"interactive","card":...}`；`lark-cli im +messages-send` 的 `--content` 使用已校验的 Card JSON 对象。
- **NEVER** 违反 `references/content.md` 的内容层规则（缺失 `config.summary.content`、编造来源/链接/ID、示例数据当真实、Markdown/ASCII 伪造图表等）；信息真实性、摘要、来源与内容门禁统一以 `references/content.md` 为准。
- **NEVER** 自动把当前模型、Agent、运行版本或“智能推荐”等运行环境信息写进业务卡片；只有用户明确要求或 source 真实返回这些内容时才可呈现。
- **NEVER** 让 `assets/icon/**` 的图标裸放：任何主题、任何位置的图标 `img` 都必须被下方「图标底座规范」的图标底座直接包住，不得直接放进 `column`、`column_set`、主题 canvas/panel、高亮块或半透明层。
- **NEVER** 输出 HTML、CSS、SVG、`class`、组件级任意 `style` 字段、自由阴影、动画或 schema 未定义的样式字段；官网定义的根级 `config.style` 只能用于自定义字号和颜色 token。飞书不支持的视觉效果只能用支持组件近似表达。
- **NEVER** 为了拿边框或 hover 效果使用空回调、伪交互或无意义 `interactive_container`；非交互边界优先用浅色 surface、`hr` 或结构分隔。
- **NEVER** 把标题级状态 `text_tag` 拆成独立元素或独立一行；状态 Tag 必须紧跟标题文字，写在同一个标题 `markdown.content` 中，标题与 Tag 之间只留一个空格。没有真实状态就省略 Tag，不用装饰性标签占位。
- **NEVER** 跨行包裹 Markdown 列表；列表的每一行必须独立闭合 `<font>`，或整段不使用 font 标签。禁止用一个 `<font>` 跨行包裹列表，避免客户端露出原始 `</font>`。
- **NEVER** 让任何 Markdown `<font>` 包裹跨越换行，也不得输出孤立的 `</font>` 或未闭合的 `<font>`；每一对标签必须在同一行内完整闭合。
- **NEVER** 把 Markdown 加粗标记放进 `<font>` 内部；固定写成 `**<font color='token'>文字</font>**`，禁止 `<font color='token'>**文字**</font>`。后者会在部分客户端露出标签或丢失加粗/颜色。
- **NEVER** 在普通可见文案中用全角 `｜` 或 ASCII `|` 分隔标题、来源、状态、时间或说明。使用粗体、`grey`/语义色、字号或独立文本元素建立层级；同一行可写 `**T1** <font color='grey'>来自会话：黄珏</font>`。只有合法 Markdown table 和 fenced code 可以使用管道符。
- **NEVER** 混用组件字号枚举：`div.text_size` 只允许 `normal`、`heading`、`notation`；`heading-1`、`heading-2`、`heading-3`、`heading-4` 对 `div` 明确禁止。需要更强层级时使用 `heading` 配合粗体、间距和 surface，不得把其它组件支持的字号抄到 `div`。
- **NEVER** 为 `img.size` 使用 `large`、`medium`、`small`、`stretch`、`stretch_without_padding` 或百分比与 px 混合值；只允许 `<width>:<height>` 比例（如 `100:50`）或 `<width>px [<height>px]`（如 `100px 50px`）。
- **Modern Minimal 专用 Mock Header**：只有用户明确指定 `modern-minimal` / Modern Minimal（包括“现代极简”等同义主题）时，才允许使用透明 `fit_horizontal` Cover Header / Mock Header 背景图。普通卡片默认禁止 Mock Header、额外 header 背景图与负 margin 叠加标题。
- **Modern Minimal Header 图片不得写尺寸**：该主题的透明 `fit_horizontal` Mock Header / Cover Header 图片不得写 `img.size`；即使 `100:50` 对普通图片合法，Card Preview 也会拒绝 Header 图上的显式尺寸，必须完全省略该字段。
- **Modern Minimal Mock Header 标题必须叠加 -20px**：仅在明确选择 Modern Minimal 且透明头图位于 `body.elements[0]` 时，紧随其后的标题必须是 `markdown`，并固定使用 `text_size: "heading"` 与 `margin: "-20px 20px 0px 20px"`。
- **Modern Minimal Mock Header 标题与副标题留出 8px**：`body.vertical_spacing` 显式为 `"0px"`；标题后可有一个独立副标题 `markdown`，固定 `text_size: "normal"` 与 `margin: "8px 20px 0px 20px"`，内容直接从文字开始，不用负 margin 或前置空行。其后的首个正文元素必须是小节标题；副标题及正文回到左右 20px 内容网格。该条不改变普通卡片标题→副说明的 4px 间距。
- **Heading div 字段必须放对层级**：`div.text.tag` 只使用 `lark_md` 或 `plain_text`；`text_size: "heading"` 写在 `div` 根级，不得写进 `div.text`，也不得把普通组件的 `markdown` tag 填进 `div.text`。
- **所有文本对象必须声明对齐**：生成的每个 `plain_text` 与 `lark_md` 文本对象都把 `text_align` 视为必填字段，默认写 `"left"`；`div.text` 必须在内部写 `text_align`，不得误写到 `div` 顶层。提交前递归检查 Card JSON，不能依赖 validator 再修复这一基础字段。
- **正文图标层级必须收敛**：Header 主标题维持原主题图标与强调色。正文小节标题不使用 `standard_icon`，统一改为 `section_muted`、不加粗的 `markdown`。普通正文与流程节点的 `div.standard_icon` 显式写 `"color": "grey"`；结构化 key-value 元数据行（如负责人、截止时间、紧迫依据、来源）可添加一个语义 `standard_icon`，其颜色固定写 `"color": "section_muted"`，与正文小节标题共用同一明暗 token。已有真实 `person` / `person_list` 时，图标只装饰 key 标签，不得重复负责人值或替代人员组件。禁止用多种图标色给正文步骤逐项着色。
- **普通卡章节不重复图标**：普通卡片只在顶部 Header 主标题使用领域 `standard_icon`；“核心指标 / 三点洞察 / 行动建议 / 来源”等正文小节标题全部使用 `section_muted`、不加粗的纯文字 `markdown`，不添加灰色或装饰性章节图标。
- **条目图标必须去重且浅化**：同一语义区块中同一个 `standard_icon` 不得在每条同构正文条目上重复；最多在父标题或首条出现一次，其余条目使用纯文字、编号或 `hr` 分隔。结构化 key-value 元数据可以按不同字段各使用一个语义图标，但全部统一为 `section_muted`；其它正文图标使用 `grey`，不用深色图标制造连续视觉噪声。

## 主题选择规则

### Proactive 主动服务卡（专用路由）

- 仅当任务明确属于 proactive 主动提醒、待回复、会前准备、聚合跟进或主动推荐闭环时，完整读取 `references/proactive-card.md`，并使用其中的 content-first 配方。
- 该专用路由优先于下方默认推送主题和 Mock Header 规则：禁止根级原生 `header`，也禁止 Cover Header / Mock Header；首个内容块直接展示人物、任务、时效或聚合数量。该例外只作用于 proactive 路由，报表、推广、通知和其它主题继续按原主题规则生成。

### 技术评审预读卡（专用路由）

- 任务要求技术评审、方案预读、共识/决策/行动梳理时，必须完整读取 `references/technical-review-pre-read.md`，先建立“链路/备选方案台账”和“行动事实台账”，再生成 Card JSON。
- 此路由约束事实映射与稳定版式；视觉主题仍遵守用户显式选择。用户未指定主题时使用普通飞书领域图标标题，不使用 Cover Header / Mock Header。
- 生成时不读取评测目标卡片、目标截图或评分答案；只使用当前请求与 source context 中可验证的事实。缺失人物、群聊、时间、数量、链接或推荐依据时省略，不从目标产物反推。

### 飞书业务卡片基线

- 栅格和左边缘优先：卡片标题、区块标题、正文、列表和核心容器沿共同内容线排布，间距只使用本 Skill 的网格值。
- **Header 与正文小节标题保持不同层级**：Header 主标题维持当前主题或普通卡片的原配置、字号与加粗，不做降级。正文小节标题统一使用独立 `markdown`，内容固定为 `<font color='section_muted'>小节标题</font>`，不得使用 `**` / `__` 加粗；保留该小节既有 `text_size`，新建小节默认 `text_size: "normal"`，不与 Header 统一字号或字重。小节标题固定 `margin: "20px 20px 0px 20px"`，由自身 20px 顶间距建立分区；`body.vertical_spacing` 保持 `0px`，不得叠加父级 spacing。
- 使用小节标题时必须在根级 `config.style.color` 声明 `section_muted`：`light_mode: "rgba(143, 149, 158, 1)"`、`dark_mode: "rgba(168, 173, 181, 1)"`。明暗模式分别配置不透明字面量，不通过降低透明度近似。Header 主标题和条目标题继续使用所在 surface 的主文字色；副标题、描述性正文、列表说明和元数据使用与内容层级匹配的次级灰色或其它配套 muted token。
- 核心业务内容（任务、记录、指标、待办和操作集合）优先用中性浅底 `interactive_container` 组织；仅作解释的普通文本不为了装饰强行套交互容器。
- 用色克制：强调色只用于状态、链接、图标和必要提示。禁止把连续正文拆成多块高饱和色分栏，也禁止用多种强调色代替信息层级。
- **普通卡片默认标题区**：用户未明确指定 Modern Minimal 或其它自定义标题结构时，禁止根级原生 `header`，也禁止 Cover Header / Mock Header、额外 header 背景图和叠加标题。`body.elements` 以一个 heading `div` 起头，使用恰好一个飞书域彩色 `standard_icon` + 标题文字；图标颜色按业务语义选择一个非 grey 的克制颜色。普通标题卡的 `body` 固定声明 `direction: "vertical"`、`vertical_spacing: "0px"` 与 `padding: "0px 0px 0px 0px"`，禁止依赖 renderer 默认兄弟间距。标题 `div` 固定使用 `text_size: "heading"` 与 `margin: "20px 20px 0px 20px"`；有真实对象、时间或结论时，标题副说明紧随为普通 `markdown`，使用 `margin: "4px 20px 0px 20px"`。首个业务章节标题使用 `margin: "20px 20px 0px 20px"`，其直接内容使用 `margin: "8px 20px 0px 20px"`。
- **普通卡片垂直节奏只由关系决定**：顶层元素采用单一间距所有者——`body.vertical_spacing` 固定为 `0px`，所有有效间距写在后一个元素的 `margin-top`，不得同时依赖父容器 spacing 与子元素 margin。标题→副说明固定 `4px`；章节标题→直接内容固定 `8px`；同一模块内后续子块使用 `8px` 或 `12px`；进入新章节时只给新章节标题 `20px`。禁止插入空 Markdown、空 `div`、透明图片或仅用于撑高的容器制造间距。若章节内容需要多个元素，优先用一个父容器归组，并由父容器 `vertical_spacing` 控制组内节奏。
- **默认标题迁移不得降配**：从 Cover Header / Mock Header 迁移到普通标题时，只替换标题载体；不得因此删除、合并或降级任何由 source 支撑的业务模块、指标、图表、语义色、洞察、来源或 CTA。先按完整 source 建立“事实/关系/行动清单”，再替换标题实现；标题是否使用背景图不能改变正文信息架构。若真实 URL、回调或待接入的真实动作存在，仍按硬规则保留清晰的主 CTA，不能退化成不醒目的编号链接或直接消失。
- **冻结字面量逐字保留**：用户点名要求保留的标题、术语、任务名、状态名、方案名、按钮名和专有名词都是冻结字面量，必须逐字保留，不得改写、缩写、润色或用近义词替换。可在其后补充短解释，但不能用解释取代原文；生成前后各核对一次冻结字面量清单。
- **结构化来源完整盘点**：面对 Base、表格、任务或分页列表，先从真实返回建立覆盖清单。用户要求内容概览时，字段名、字段类型、枚举、分页边界、记录总量和代表性记录只要 source 中存在就必须覆盖；不得用几个泛化统计数替代 schema 与记录证据，也不得把仍有下一页误写成全量。
- **Base 数据按业务语义选组件**：先识别业务类型，再在 `table`、`chart`、紧凑指标和结构化条目中选择。只有列数少、单元格内容短且边界稳定的明细与字段才优先 `table`；趋势、对比、构成优先 `chart`；单值状态使用指标或 Tag；长文本或窄屏无法完整容纳的记录必须使用响应式结构化条目。禁止把所有 Base 概览固定套成“分栏 + Markdown”的通用套路，也不为凑组件丰富度重复同一事实。
- **指标卡固定三层并放大主数值**：每个指标至少拆成三个直接 `markdown` elements：指标名（`notation`）→ 主数值（`heading`）→ 趋势/口径（`notation`）。禁止把 label、数值、环比/同比合并进一个带换行的 markdown；主数值必须独占一层并按业务语义着色。同组普通业务指标卡统一使用 `grey-50` 或等价中性低饱和 surface，不得让每张 KPI 分别使用蓝、绿、橙等彩色底；成功、风险、变化方向等语义色只落在数值、趋势文字或状态 Tag 上。
- **同组指标卡必须有一个视觉重点，不能全部等重复**：一组指标卡（哪怕只是普通周报/日报/数据播报，用户没有额外要求洞察）里，先按用户点名顺序或数据本身的业务重要性选出一个主指标；该卡在同样的 `grey-50` 中性底上，用比其余卡更大的 `heading` 字号、业务语义强调色数值，或在卡内顶部加一个一字短 `notation` 徽记（如“本周焦点”）做出区分，其余指标卡保持当前规格不变。不得通过给该卡单独换彩色底、加粗边框色或破坏同组 `grey-50` 一致性来实现区分；一组只挑一个重点，不得让每张卡各自突出导致重新变得等重。少于 3 张指标卡、或所有指标对业务同等重要且 source 没有给出排序依据时可以不选重点，但要在生成前明确判断，不能默认跳过这条。
- **周期性数据播报卡必须有一条由真实数字推出的结论句**：标题或场景是周报、日报、月报、数据简报或同类周期性数据播报时，即使用户没有额外要求洞察、异常判断或决策建议，也必须在标题副说明之后、第一个指标组之前或之后，加一条独立 `markdown` 结论句，直接由卡片里已经展示的真实数字得出（例如从正向环比推出"增长稳健"、从异常数值推出"需要关注"），不得引入卡片正文没有的数据或臆测原因。所有指标环比都缺失或全部持平时，结论句改为据实描述现状（例如"本周数据与上周持平"），不得编造增长或下滑。这条结论句和 `config.summary` 的摘要职责不同：摘要是给消息列表看的 8–60 字短句，这条结论句是正文里给当前读者看的论断，两者可以语义相关但不能原样复制。
- **分栏 surface 只有一个所有者**：同组指标或摘要使用 `column_set.flex_mode: "stretch"`，每列 `width: "weighted"`、`weight: 1`。背景与 padding 直接写在 `column`；有背景的 column 内不得再嵌套无 behavior 的展示型 `interactive_container`，也不得重复设置背景、边框、圆角或 padding。`column` 不能设置圆角：需要指定圆角（包括直角 `0px`）时，让 `column` 保持无背景，在里面放唯一一个写了 `corner_radius` 的 `interactive_container`，由它承载背景和 padding。相邻列保持相同信息层数，文案压缩到接近行数和体量，标题、数值与说明沿同一左侧起点排布。
- **显式要求必须在主视图可见**：prompt 中以“需要 / 必须 / 保留 / 明确”点名的事实、证据边界、关键术语和行动入口，至少有一次直接出现在默认展开的主视图，不能只藏在 `collapsible_panel`、摘要或不可见元数据中。折叠区只承载额外追溯细节，不承载验收所需的唯一证据。
- **CTA 归属不可错配**：先把每个 URL / 回调标记为全局入口、业务对象入口或局部建议动作，再布局。全局入口统一放在底部全局行动区或其所属的总览区，不得为了视觉均衡把它绑定到产品、设计、运营等某一条局部建议；业务对象 CTA 与工具/编辑 CTA 必须各自留在对应上下文，不得混为一个动作。
- **生成记录卡由编辑入口主导**：当卡片语义是机器人返回的“生成记录”时，“去搭建工具编辑”是记录卡唯一主操作并使用 primary 按钮；活动报名、查看收益等原业务 CTA 仍属于被记录的业务对象，只能留在活动信息模块作为次级链接或次级动作，不得抢占记录卡主按钮。
- **任务优先级板必须给出决策顺序**：完整保留所有命中任务并按时间/状态分组后，必须再提供一个紧凑的“建议处理顺序”或“执行顺序”，只用任务短名串联先后关系；概览仍只保留分组计数与短名，逐项详情仍是风险和下一步的唯一完整位置。不得只有分组概览与任务清单而缺少优先级决策层。
- **保真优先的紧凑化**：压缩只允许去重、缩短解释和把追溯细节折叠；不删事实，也不重复呈现同一组原始信息。先用“结论 → 分组事实 → 对应行动 → 证据/来源”组织一次，再做长度优化；禁止用机械分栏拆散连续消息、机器人结果或同一业务对象，也禁止为保全内容把相同事实用三种组件重复堆砌。
- **真实链接必须保持可点击**：source 中存在真实 URL，且用户要求“保留链接 / 可点击 / 入口”时，必须用 Markdown link 或带 `open_url` behavior 的 `button` 呈现；不得只显示标题纯文本、把 URL 丢进不可见摘要，或生成没有 behavior 的按钮。逐个 URL 回查最终 Card JSON，确认其可见标签和交互目标一一对应。
- **点名列举逐项一一对应**：用户以顿号、序号或冒号点名列举多个洞察、建议、方案、共识、决策、行动或内容模块时，每一项都必须在主视图拥有独立可识别的标题或条目；不得合并为更少的泛化项。可以把多个短项排进同一等比容器，但不能改变数量、边界或遗漏其中一项。
- **长 CTA 禁止被列宽截断**：长 CTA 文案不得放入等比分栏按钮后被截断、显示省略号或丢失语义。先保留冻结标签；使用就近的 Markdown 链接或通栏按钮，必要时让业务对象 CTA 留在对象区、工具/编辑 CTA 另起通栏行动区。只有 source 允许改写时才缩短标签。
- **底部主 CTA 默认通栏**：页面底部唯一主 CTA 使用通栏 `button`，显式写 `width: "fill"`，并保留 20px 左右内容边距；仅当底部存在两个以上同级短动作时才使用 `column_set`。不要让单个主按钮在 PC 端只占局部列宽。
- **证据不足的分析卡使用任务闭环**：当 source 只返回对象/表 ID、URL 或样例，尚未返回字段与全量记录时，正文按“标题 + 状态 Tag → 数据边界（已确认 / 尚未读取）→ 编号行动 → 补数路径 → 主 CTA → 来源”组织。补数路径必须在默认展开的主视图用一行逐字写明 `field-list → record-list`；命令参数、token、table_id、长查询步骤和追溯细节进入 `expanded: false` 的折叠面板。业务建议保持默认展开。多条业务建议放在同一个紧凑父区块中，以编号与分隔线保持边界；4 条以上建议必须作为同一父区块的直接条目，每条只保留标题与一个不超过 56 个可见非空白字符的可执行短句，相邻条目之间使用 `hr`，不得再为每条建议嵌套独立 `interactive_container`。禁止把每条短建议做成独立全宽大卡。不得把未核验数据做成指标或图表，也不得用两块泛化说明代替这条闭环。
- **群聊线程记录卡按验收模块展开**：任务点名用户原始诉求、活动主题、时间、素材、主要内容模块、CTA、机器人回执和编辑入口时，这些点名模块都在默认展开区各自出现。活动介绍、规则、奖励、指引等模块名与每个模块的一条冻结核心事实必须在主视图可见，并收进一个紧凑模块总览；完整原始诉求必须逐字保留在折叠面板，主视图可做短摘录但不得只保留截断片段且不给查看全文的路径。主题、时间与素材状态先独立组成一个紧凑元数据行，内容模块另起一个语义连续的分组；PC 可在各自分组内使用内容体量接近的平衡分栏，Mobile 按原阅读顺序自然堆叠。不得用一个大容器包住异质双列，也不得把主题放在左列、时间放在右列并在两列下继续追加不同模块；不得让 PC 退化成长单列同构灰块。source 提供真实编辑入口时，使用绑定原始 URL 的通栏主按钮与 `open_url` behavior；source 提供真实活动 CTA 时同样保持可点击，并与编辑入口分属各自语境、不得合并或降级为不醒目的裸地址。完整原文、逐条长规则与追溯内容进入折叠面板。不得把整个模块的唯一名称或核心事实折叠，也不得把全部长正文平铺成长报告。若任一视口预览发现 CTA 被截断，保留原标签和 URL，改成 Markdown link 放入通栏中性行动区；不要继续使用会省略文本的按钮。
- **群聊线程记录卡先建立记录语义**：标题副说明后先用紧凑的“记录概览”呈现冻结 source 已提供的发送者、时间、群聊/线程，再进入用户诉求与业务模块。“用户原始诉求”区只包含 source 原句或原文片段的直接引文，不在引文后追加中文归纳、改写或内容清单；较长原文只保留一段直接引文，其余原文进入折叠区。任务要求呈现图片素材时，source 有可用 `img_key` 就实际嵌入；只有图片引用、file_key、附件标识或 URL 时，原样呈现可核验标识或真实链接并标注“来源中的图片引用”，不得只写“包含图片”，也不得推断图片已脱敏、过期或不可用。若未嵌入真实引用，必须明确写“来源含图片引用，本卡未嵌入”及可核验原因；来源已经含真实 `img_key` 时，禁止声称未提供可用 `img_key`。
- **评审语义状态必须保真**：方案文档、Wiki 描述和日程议题只有在 source 明确确认时才能写成共识或决策；否则保留“材料观点/待评审问题”状态。source 稀疏但任务点名多个模块时，每个模块写一条具体、可执行的待确认问题，不得只写“待汇总/待形成”空状态。
- **技术评审预读卡使用决策路径**：正文按“问题 → 两案 → 共识 → 决策 → 行动 → 来源”组织。技术评审的标题与副说明之后先放一个紧凑的首屏总览，用三条短行分别呈现“评审对象 / 目标边界 / 评审记录”，让读者进入两案前就能确认范围。每个阶段使用一个紧凑父区块；方案、共识、决策和行动不得把每个短项拆成纵向等权大卡。共识使用紧凑纯文字 `div` 条目；若确需灰色 `standard_icon`，整个共识父区块最多使用一次，不得逐条重复同一图标。source 已用编号、项目符号或独立标题列出的共识、决策与行动按同样数量逐项映射，不得合并；先建立计数台账，例如 source 有四条决策，主视图就必须保留四条独立决策，不得为压缩版面只留下两条。三至四条决策优先排成响应式 2×2 `column_set`（两行、`flex_mode: "stretch"`），每项统一使用 `grey-50` 或等价中性低饱和 surface，只保留标题、短句和 source 可证实的行内状态 Tag；待拍板、待确认等状态用 Tag 或文字语义色表达，不把同级决策项铺成橙色或多色底。移动端按 JSON 顺序堆叠。每条行动与其负责人放在同一条目内一一对应，负责人使用真实 `person` / `person_list` 或姓名标签。负责人事实缺失时直接省略，不得生成“未知用户”“待确认负责人”等占位身份。四条及以上行动中同一负责人反复出现时，按负责人归组并只展示一次 `person` / `person_list`，同时在同一组内逐条保留行动标题；所有负责人分组必须放进一个共同的行动父容器。负责人分组之间禁止使用 `hr` 或竖线分割，改用 `section_muted` / `grey` 等层级颜色、标题与下一组之间的 12px–20px 留白或紧凑子区块区分；禁止为每个负责人再创建一个顶层大容器，也禁止生成“Markdown 行 → 独立 person → Markdown 行 → 独立 person”的交替长链。技术评审中的每条共识、决策与行动在主视图只保留标题和一条短句，详细依据、实现细节、证据和风险进入折叠区；不能为完整保真而把同一事实再次长篇复述。完整资料列表放入折叠面板，主视图至少保留一个最相关、可点击且标签准确的资料入口；不可把所有资料唯一入口都藏在默认折叠面板，也不要把四个以上长链接平铺成正文墙。
- **任务主题筛选先做命中台账**：逐条任务记录其命中依据，且依据必须直接落在用户点名主题或其明确语义别名之一，再进行日期分组。“参考卡片样式”属于 AI 卡片生成链路的语义别名；卡片搭建、预览、字号与渲染效果不一致等体验问题属于卡片生成/渲染链路的直接领域信号，均应纳入。仅共享“通用 UI”“搭建工具”“体验优化”等邻近词、且没有命中卡片、预览、渲染、表格、通知栏或用户点名对象的任务不得纳入。任务优先级板在标题和一句范围说明后直接进入以紧凑、响应式 `column_set` 概览开头的结构化任务板：概览覆盖用户点名的全部分组，只写分组计数与任务短名，不复述风险、日期和下一步；空分组也在概览中明确写“0 项”，但不生成占位大卡。随后逐组呈现任务，优先级、状态、日期、风险和下一步收在同一个任务条目内，用 Tag、文字色和字号建立层级。不得使用彩色 KPI 大卡重复整批任务；当“建议执行顺序”能提供跨分组的额外决策价值时，保留一个紧凑顺序摘要，只写任务短名或分组与先后关系，不复述风险、日期和下一步。保留全部命中任务，但不把任务板生成成长篇 Markdown 报告。同一任务分组使用一个紧凑父区块，组内逐条保留任务名、状态/日期和链接，以分隔线或紧凑条目区分；每个真实任务 URL 必须有可见且明确的“打开任务”Markdown 链接或同义 CTA，不能只靠蓝色长标题暗示可点击。禁止为每条短任务重复创建独立全宽大卡。双列只用于两侧都非空且内容体量接近的分组；空分组不生成对应内容列，剩余分组改用单列或独立通栏，避免为对齐制造大片空白。历史任务的任务名、链接和状态必须默认可见，较长风险说明才进入折叠区；不得把历史任务本身及其唯一链接整体折叠。
- **Base 聚合结果只设一个主可视化载体**：多个 `data-query` 返回独立聚合关系时，先逐项记录每个非空分组、空分组和状态结果，再按关系选择载体。类别比较、趋势或构成已经由 `chart` 完整呈现时，不再在图表前生成重复同一批数值的 KPI 卡；单值状态另用一个紧凑状态区或 Tag，不能为凑齐指标组重复数据。所有聚合图显式写可见数值轴标题（如“计数”“占比”）；2–3 条洞察按“分布 → 空值/异常 → 可推导边界”组成纵向紧凑列表，不复述图表全部数值。查询配置置于洞察之后。存在真实 Base 来源时，主视图至少保留一个可点击入口；多个来源分别标注，不展示无来源的孤立统计。
- **通用数据洞察卡也要结论先行**：只要任务要求数据洞察、异常判断或决策建议，无需用户明确指定仪表盘风格，也使用“标题与副说明 → 核心判断/当前观察 → 2–3 个指标组 → 口径 → 洞察 → 行动 → 数据入口 → 来源”的正文路径。核心判断是独立中性 surface；强相关指标必须合并到同一个紧凑指标组，例如“创建占比 + 渗透率”“采纳率 + 成功率”“创建次数 + 修改次数”，其中创建次数与修改次数必须出现在同一个容器，不能拆成两卡；不得把六个短指标铺成六个全宽指标卡。口径使用一个默认展开的普通 Markdown 说明，每个术语一行短句，不再套独立大 surface。2–3 条洞察与各自对应行动必须放进同一个 `interactive_container`：每条按“洞察标题与一句结论 → 对应下一步”连续呈现，条目间用 `hr` 分隔；禁止先生成“三点洞察”分栏、再另起“行动建议”区块。正向变化使用 `green`，负向或需关注的变化使用 `orange`（仅确定性故障使用 `red`），数值本身仍保持高对比主文字色。双列指标统一写 `flex_mode: "stretch"` 以便移动端堆叠。存在三个真实数据入口时，使用一个三列 `column_set` 承载三个按钮，PC 同行、Mobile 按 JSON 顺序堆叠，并设置 `flex_mode: "stretch"`；每个入口保留原始 URL 与清楚标签，不退化为松散文本链接。
- **低信息图表禁止生成**：单类别、单数据点或各项恒定为同一值时，禁止用柱图、饼图或折线图；改用紧凑指标、标签或一行分布说明。图表必须揭示至少一个真实的比较、构成或趋势关系，不能只把一个数字拉成长条。
- **图表按数据规模控制高度与 `aspect_ratio`**：`chart.aspect_ratio` 只支持 `16:9`、`4:3`、`2:1`、`1:1`。生成图表前按类别数、序列数和标签长度选择紧凑比例：只有一个类别或单个数据点时不用 `chart`，改用紧凑指标、状态 Tag 或带上下文的文字结论；两个短类别的顶层柱状图不写比例，改用 `height`（如 `"160px"`）压低高度，3–4 个短类别优先 `2:1`，只有标签换行、多序列或数据密度确需空间时才使用 `16:9`、`4:3` 或 `1:1`。三视口预览后继续收缩无效空白。`scripts/validate_card.ts` 会以 `houseRule/lowInformationChart` 拦截单类别柱状图。
- **指标容器必须保留内边距**：指标、状态与结论容器的 `padding` 四边至少为 `12px`；数值、标签和说明不得贴住容器边缘。外层 `column_set` 的背景不能替代每个指标单元自身的内边距。
- **明暗模式不得共用固定浅底**：需要 dark 预览时，不得让固定浅色的图表画布、surface 或边框直接复用于暗色卡片。图表走明暗投影并同步轴线、标签、网格；其它容器使用客户端自适应 token 或成对 light/dark 自定义色，暗色截图中不能出现刺眼大面积浅色块。
- **宽度模式默认不写**：所有生成的卡片都不声明 `config.width_mode`，使用飞书标准宽度（官方值为 `default`，上限 600px；没有 `normal` 这个值）。**借用主题模板的配色、封面或模块来生成内容卡，也属于生成，仍用标准宽度**：要删掉从模板带来的 `"width_mode": "fill"`，并把三栏看板改成最多两栏。只有两种情况写 `fill`：① 原样发送主题模板本身，用于展示主题；② 用户当次明确说“铺满”“大屏”“宽版”。内容多、图表多或选择了仪表盘主题，都不是改用 `fill` 的理由。
- **标题业务域图标**：当卡片由 `lark-cli` 数据生成时，必须读取 `references/lark-cli-domain-title-icons.json`，以真实执行的 `lark-cli` 顶级业务域作为唯一主键；标题使用带 `icon` 的 `div`，恰好放置一个 `standard_icon`，token 必须取映射中的 `_outlined` 值。存在真实业务域时禁止根据标题关键词猜测或替换图标；未知域统一使用映射文件中的固定 fallback。
- **语义组件匹配**：先保留业务对象、状态、时间、负责人、来源和下一步等完整上下文，再按意图选择原生能力：正文跳转用 Markdown `link`，明确行动用 `button`，单人身份用 `person`，多人紧凑展示用 `person_list`（人员胶囊），需要在句中点名并引导关注时才使用 `mention` 语义。不得把这些信息全部降级成纯文本，也不得为了展示组件而重复同一信息。
- **多源工作总结必须改变节奏**：日/周报或多源工作总结不得把每个来源都写成“章节标题 + 长 Markdown”的连续同构堆叠。存在 3 个及以上来源类别或正文分组时，除标题与短说明外，至少使用两种真实承载组件组织内容，例如中性 `interactive_container`、可移动端堆叠的 `column_set`、有真实用户 ID 的 `person` / `person_list`、长追溯信息使用的 `collapsible_panel`；链接、表格、指标或按钮只在 source 中确有对应事实时使用。组件变化用于表达概览、人员、行动与证据层级，不得为了凑数量重复内容。
- **日/周报分栏必须保持语义自足**：状态、风险、证据等每个语义项必须在同一列内同时包含标题与说明，不得把标题列和说明列拆开；单行最多 3 列并使用 `flex_mode: "stretch"`。已有“需要谁配合”并展示人员归属时，不再追加重复的“参与成员”全量名单。
- **日/周报每条事实只设一个主呈现位置**：生成前为每条事实标记唯一短 ID 与唯一归属。一般总览按状态汇总，只做短摘要；状态详情区仍是事项标题、状态、变化和里程碑的唯一完整呈现位置。若用户明确要求首屏同时突出“状态概览”和“最紧迫事项”，首个业务模块只用短指标分栏；P0 的完整名称、负责人、依据和下一步只在“紧迫事项”区出现一次。除非 source 明确给出处理顺序，否则不得自行新增“处理顺序”；source 已给出顺序时，该区只串联短 ID/短名，不得再次展开 P0。P1/P2 等次级事项紧随 P0 放在同一父区块。成员、风险、行动和事项说明只要含长句或多人关联，一律使用单列结构化条目；`column_set` 只承载每列不超过一行短说明的指标，不能依赖 `stretch` 补救长文本分栏。成员区即使结论是“暂无高频成员”，只要仍需展示多人责任映射，也必须按每人或每个成员组单独分行，不能把所有姓名与事项压成一个长段落。只有 source 明确给出同一统计口径的封闭全集时，副说明才写“共 N 项”；不同集合或额外 priority 事项并存时不得用一个总数制造范围歧义。风险区写短 ID + 阻塞/影响/时效；行动区写短 ID + 负责人 + 下一步；成员区写人员与所涉短 ID。追溯细节统一进入折叠区。
- **同类信息保持邻接**：同属一个语义集合的条目必须连续相邻，并由一个清晰父区块统筹；不得把 P0 与 P1/P2 等同属“紧迫事项”的内容拆开后，在中间插入状态聚合、成员或其它无关区块。需要突出唯一 P0 时，可在同一紧迫事项父区块内先放 P0 高亮，再紧接 P1/P2 的克制列表或分栏，不要让读者跨区块拼接同类信息。
- **人员事实必须组件化**：source context 已提供经过核验的有效用户 ID，且语义是负责人、参与人、作者、协作者或人员集合时，必须使用 `person` 或 `person_list`，不得只保留纯文本姓名。单人使用 `person`；多人使用一个 `person_list`，默认 `show_avatar: true`、`show_name: true`，头像紧凑模式才可关闭姓名。没有有效 ID 时禁止编造 ID：先通过真实来源解析，仍无法解析则用真实姓名文本或省略人员组件。
- **Base 结果表状态卡**：只要数据来自 `lark-cli base`，标题必须使用 `file-bitable_outlined`，并完整读取 `references/base-result-status-card.md`。主视图最多五个章节，按“状态与边界 → 表格结构 → 代表记录 → 洞察 → 来源”收敛；“当前观察”并入状态与边界，附件/模型/Schema 并入表格结构，不再各建连续灰色大区块。聚合关系按数据语义选择图表或紧凑状态，不同时重复成 KPI。
- **业务语义主题召回**：活动、运营、推广内容优先使用活动运营结构，围绕活动对象、进度、参与方式、结果和下一步组织首屏、行动区与来源区；不得套用通用数据卡或蓝绿红 Markdown 高频模板。标题与关键对象必须使用任务或对象相关的业务图标锚定，不能用无关装饰图标代替领域语义。
- **数据洞察必须展开判断链**：任务明确要求数据洞察、异常解释或行动建议，且 source 足以支撑时，正文必须呈现 2–3 条命名清楚的独立洞察，并让后续行动分别对应这些洞察；不能压缩成一句话，也不能把全部判断默认藏进折叠面板。每条只写可由真实指标推导的方向、对比与含义，不补造原因。
- **明确要求解释的口径必须可见**：用户明确要求解释环比、周同比、成功率、渗透率或其它指标口径时，至少用 1–2 行紧凑说明在指标附近直接可见；不能只放进默认折叠的 `collapsible_panel`。可把公式、长定义和追溯细节继续折叠，但首屏必须能读出这些对比回答“与上一周期相比”和“与上周同日相比”等基本含义。
- **能力介绍 / 工作流介绍默认主题路由**：这类任务在用户未点选主题时使用飞书业务卡片基线与普通标题区，不自动切到 Modern Minimal；只有用户明确指定 `modern-minimal`、custom-visual、手绘、海报或其它视觉主题时才覆盖。能力卡必须真实适配 PC/mobile/dark，禁止使用 dark_mode 与 light_mode 相同的固定浅色 canvas、panel、surface 或 ink。
- **能力介绍 / 工作流介绍的领域对象锚定**：介绍某个具体能力、Skill 或工作流时，先识别其核心领域对象，再让首屏、流程和交付物结构直接表达该对象；不得把 5–6 个章节连续堆成外观完全相同的等权说明块。至少把处理链路组织成可扫读的流程结构，并用 schema 已登记的领域 `standard_icon` 锚定关键节点。音频能力可使用 `podcast_outlined`、`headphone_filled`、`voice2text_outlined`、`play-round_filled` 等真实 token；标题仍遵守上方 lark-cli 业务域图标规则，领域图标放在首屏对象区或流程节点。没有真实 file_key 时不得生成 `audio` 组件、播放器状态或假播放按钮；改用音频语义图标、真实样例摘要和“输入 → 创作 → 加工 → 交付”流程表达领域亲和度。
- **能力流程不得破坏列数与容器一致性**：四步流程必须使用 2×2 两行双列、三列加下一行单列，或纵向步骤；禁止把四步直接排成四列。流程至少使用 2 个与领域对象匹配的 `standard_icon`，不能只在顶部放一个通用业务图标。相同层级的说明区块采用同一容器策略与共同左边缘：区块标题和正文必须同在一个容器内，或都在容器外；禁止把标题放在灰底容器外、正文单独塞进灰底，也禁止最后一个同级区块突然取消容器。技术标识不能作为唯一标题；标题需同时给出清晰中文任务名，例如“音频卡片工作流”，避免只写 `create-audio-card`。
- **音频能力首屏必须呈现领域对象**：标题后的首个重点 surface 要明确展示“音频内容 → 可播放卡片”的对象关系，至少使用 `headphone_filled`、`podcast_outlined` 或 `voice2text_outlined` 中两个不同图标，并用短文案说明真实输入、音频加工与飞书交付；不能只靠普通段落和群聊通用图标表达音频领域，也不得在没有真实 `file_key` 时伪装成播放器。
- **四步链路必须显式表达方向**：流程节点标题必须带 `01`、`02`、`03`、`04` 顺序标识，并通过标题末尾的 `→`、相邻箭头图标或纵向顺序让阅读方向一眼可见；2×2 布局的 JSON 顺序固定为左上 01、右上 02、左下 03、右下 04。不得只给四块等权能力清单而不表达先后关系。适用场景与输入材料优先放进同一等比双列区，PC 并排、Mobile 堆叠，避免六个长区块全部纵向铺开造成页面过长。
- **能力卡双列必须在移动端堆叠**：能力 hero、适用场景/输入材料、2×2 流程的每一行等所有承载长正文的双列 `column_set` 都显式写 `flex_mode: "stretch"`，PC 保持双列，Mobile 按 JSON 顺序变成单列；禁止使用 `none` 让窄屏继续保留两列并产生碎片化换行。
- **能力推广卡要有一个真实行动出口**：当任务是面向团队推广某个可调用 Skill/工作流时，末尾优先提供一个与能力真实存在相符的主 CTA。若 source context 已给出前置安装说明、使用文档或上架页的真实 URL，使用清楚的按钮标签并以 `open_url` behavior 绑定原始 URL；不得改写或猜测地址。没有任何可核验 URL/回调时，不生成“开始生成”等无绑定按钮，改用普通文本列出用户仍需提供的输入与待接入动作。
- **能力卡容器要锁定明暗边界**：在 `config.style.color` 中声明成对的 `cap_surface` 与 `cap_border` token，分别提供 `light_mode` 和 `dark_mode`；两种值必须是 renderer 支持的 RGBA 或 HEX 字面量，例如 `rgba(245,247,250,1)` / `rgba(37,42,49,1)`，禁止在自定义色定义内再写 `grey-50`、`blue-300` 等语义 token。浅色 surface 与页面有一级明度差，暗色 surface 仍要与暗色页面形成可辨边界，所有同级能力区块统一引用这两个 token。禁止只依赖会在 dark mode 中趋同的默认灰底，让区块边界退化为纯留白。
- **能力卡暗色正文优先自适应前景色**：不要用 `grey-500` 包裹长正文、流程说明或多行列表；这些内容默认使用客户端自适应正文色，只把经 PC / mobile / dark 三视图确认可读的辅助色用于短元信息。若浅色层级与暗色对比发生冲突，优先保留默认自适应正文色，并通过字号、间距和容器层级区分主次。
- **能力卡多行列表禁止整体着色**：多行 Markdown 列表的每一行必须独立用 `<font>...</font>` 完整闭合，或整段不使用 font 标签。合法示例是 `<font color='grey'>• 输入</font>\n<font color='grey'>• 输出</font>`；禁止 `<font color='grey'>• 输入\n• 输出</font>`。最终输出前逐个检查所有 `div` 的 `text_size` 与所有 `<font>`：前者只能是 `normal|heading|notation`，后者不得跨行。
- **来源区状态表面**：来源区根据当前业务状态选择带语义倾向的中性灰 surface；不得使用无关高饱和色，也不得与正文父级 surface 完全同色。来源是说明与追溯信息，不得抢占首屏主焦点。

**推送默认主题**：当用户要求通过飞书推送/发送卡片、但在当次请求中未明确指定其它主题时，使用上方「飞书业务卡片基线」与普通标题区；不自动读取 `custom-visual`，也不自动选择 `handdrawn-vibes` 或其它自定义视觉模板。用户当次明确点选 dashboard、modern-minimal、custom-visual、手绘、海报或其它主题时，以该显式选择覆盖此默认值，并读取对应主题文件。

目前飞书卡片Skill内置3种主题规则：

1. `references/themes/dashboard/index.md`: 飞书经典仪表盘风格。适合输出报表、趋势、排行榜类卡片
2. `references/themes/modern-minimal/index.md`: 极简主题风格。色调偏中和冷淡，克制高级、白底黑字或极简科技风
3. `references/themes/custom-visual/index.md`: 自由卡片风格，把飞书卡片当成类似HTML的方式自由布局。

遇到以下情况时读取 `references/themes/modern-minimal/index.md`：

- 用户要求 `modern-minimal`、现代极简、Stripe-like、Linear-like、ElevenLabs-like、SaaS 官网感、企业级平台、API 平台、开发者工具、B2B、克制高级、白底黑字或极简科技风。
- 用户要求把网页/落地页的现代极简视觉转成飞书卡片，但没有要求复制字体、动画或自由 CSS。

遇到以下情况时读取 `references/themes/dashboard/index.md`：

- 用户明确要求使用仪表盘主题或其子风格，例如“仪表盘风格”“dashboard 风格”“看板风”“监控态势型”“经营汇报型”“趋势分析型”“排行洞察型”“健康评分型”“极简概览型”。
- 用户要求“换成仪表盘风格”“更像监控看板/经营汇报/排行榜/趋势分析/极简概览”等仪表盘风格变化。
- 仅出现 KPI、指标、趋势、排行、图表、日报/周报、报表等内容词时，不读取该风格指南，除非用户同时明确要求仪表盘/看板/对应子风格。

遇到以下情况时读取 `references/themes/custom-visual/index.md`：

- 用户要求个人介绍页、作品集、品牌页、节日贺卡、邀请海报、酷炫/暗黑/科技感/高级感等非核心模板化视觉卡片。
- 用户要求“像网页/落地页/HTML 页面一样设计”或指定了明显视觉主题，但没有落在报表、宣传、表单的固定模式内。

## 图表生成规范

- 用户提到多条数据类的信息，且有数据比较和可视化价值的，使用图表 (`references/schema/chart.md`) 进行进行展示指标信息
- 对数据的成分构成的数据（如用户年龄构成：18岁以下20%、18-24岁30%、24-35岁30%、30岁以上20%，如数据归因等），使用饼图进行展示
- 对于同类型的数据（如当月数据与上月数据、当年/当季与上年/上季对比。或者多周期数据，如1-6月、Q1-Q4等），使用折线图展示趋势
- **画布跟随所在面板**：图表背景跟着所在面板走：面板随明暗变化时，`chart_spec.background` 写 `"transparent"` 或省略，轴、图例和标签不写颜色，由客户端适配；面板颜色固定不变时，背景写成与面板相同的不透明字面量，并把轴、图例、标签和中心文字的颜色全部写成与它匹配的字面量。禁止只写死背景而不写文字颜色：暗色下文字会变白，落在浅色背景上看不清。发送前检查文字与背景至少 4.5:1。
- **稀疏横向柱限制宽度**：横向柱图只有 1–2 个有效非零分类时必须显式写 `"barMaxWidth": 24`，避免自动布局把单根柱撑成大色块；值为 0 的占位分类不计入有效柱数，3 个及以上非零分类继续交给 VChart 自动分配。
- **明暗产物只换表现层**：需要同时验证浅色与暗色时，暗色图表产物必须联动切换画布、轴、网格和标签颜色，但不得改动图表数据、字段映射、系列顺序或非图表正文。
- **直方图默认横版**：直方图或类别对比柱图默认使用 `"direction": "horizontal"`，数值字段放 `xField`、类别字段放 `yField`；只有时间轴阅读、空间约束或用户明确要求纵版时才改为 vertical。
- **图例使用细长矩形**：离散图例统一配置 `legends.item.shape.style`，使用 `"symbolType": "rect"` 与 `"size": [20, 8]`；矩形应横向略长、不可做成大色块。
- **配色服从业务语义**：系列色必须匹配业务语义与状态含义——成功/完成用绿，风险/临期用橙，失败/阻塞用红，信息/常规对比用蓝或主题主色；无状态含义的类别使用同一主题内的克制序列，不使用默认彩虹色凑区分。
- **图表颜色必须是数组**：`chart_spec.color` 必须写成 renderer 兼容的颜色数组，例如 `"color": ["#3370FF"]` 或多系列语义色数组；禁止写成 `"color": "#3370FF"` 这样的单个字符串。即使 Skill schema 的 `chart_spec` 是宽松对象，Card Preview 也会拒绝字符串颜色。

## 分栏与表格规范

以下三条对所有主题生效，主题文件不得覆盖。

- **同一区块的标题与直接子内容共用左边缘**：区块标题、其后的正文、列表、分栏内容或交互元素必须从同一条内容起始线开始。水平内边距放在共同父容器上；标题后紧接 `column_set` 时，承担正文的子 `column` 不得再叠加左侧 `padding`。只有存在连续、明确且对全部同级元素一致的层级设计时才允许缩进；禁止用偶发的列内边距或单项 `margin-left` 制造无意缩进。生成后在 PC 与移动端预览中逐区块核对左边缘。
- **普通内容分栏等比，资讯图文与纯图库分别处理**：承担文字、指标、按钮的普通业务列使用 `"width": "weighted"` + `"weight": 1`。资讯列表的左文右图专用变体使用两列 `3:1`、`flex_mode: "stretch"`，两列水平 padding 为 0：左侧至少独立标题与摘要两个 markdown，可附真实 CTA；右侧只放一张 `preview:true`、非透明的内容缩略图，可附一个 `notation` 图注或真实链接容器。图片保持真实比例（省略 size 或用比例 size），不拿固定 px 图标套用此例外；背景由 item/row 承载，不由两列分别承载。只有每列仅含一张可预览、非透明比例内容图的图库行，才使用智能规划器联合选出的 `weight: 1..5` 整数权重（同排最大最小差不超过 `2`），同时保持 `img.size` 的比例除以该列 `weight` 相等；等高不是等宽。图库每排最多 4 图，显式使用 `flex_mode: "stretch"`，不得手改权重或逐图比例。**不承担内容的自适应槽位**——meta pill、图标底座、media list 左侧图标列——继续写 `"width": "auto"` 贴合内容；给它们写 `weight: 1` 会让图标块撑到半张卡宽。
- **Markdown 表格必须有表头且一律左对齐**：分隔行前必须紧邻同列数的表头行，合法顺序是 `| 表头 A | 表头 B |` → `| :--- | :--- |` → 数据行；禁止让内容直接以 `| :--- |` 开头，否则客户端会显示原始管道符。每列分隔符统一写成 `:---`，禁止 `---:`（右对齐）和 `:---:`（居中），金额、百分比、数量等数字列同样左对齐。
- **表格宽度与窄屏契约**：任何原生或 Markdown 表格的可见宽度都必须填满卡片或直接父容器，但不得超过该边界；生成后同时检查 PC 与移动端，任何右侧裁切、被遮挡列或依赖不可见横向滚动的表格都必须重构。包含长文本、长 URL、三列以上说明字段或不可预测内容长度时，禁止使用 Markdown 表格，改为 `flex_mode: "stretch"` 的响应式结构化条目或单列 key-value 列表，确保移动端按 JSON 顺序完整呈现而不裁切。Base 内容概览中的字段配置保留短字段名、类型和必要规则；代表性记录的长正文使用“短标题 + 默认可见摘要 + 折叠详情”，不得把整段 prompt、Query 或描述塞进表格单元格。
- **容器内表格降级为 Markdown 表格**：原生 `table` 只允许出现在 `body.elements` 顶层。`column`、`interactive_container`、`form`、`collapsible_panel` 的可嵌套组件集合都不包含 `table`（见 `references/schema/layout/body-and-nesting/`），在这些容器里放 `table` 会校验失败或发送失败。这些位置需要表格时一律改用 `markdown` 组件写 Markdown 表格，并遵守上一条左对齐规则；不要为了使用原生表格而拆掉容器结构或删掉该模块。

## 长命令展示规范

- **关键命令必须完整可见**：Markdown fenced code 的每个可见行不得超过 36 个字符；移动端在扣除卡片与容器内边距后只能稳定显示约 36 个等宽字符，不能依赖不可见的横向滚动。更长的 shell 命令使用 `\` 拆成仍可直接执行的续行，并保证每行不超过 36 个字符。环境变量 URL 仍超长时，先用 `export NAME=\` 加下一行引号值完成赋值，再另起命令；无法安全拆行时，改成短说明加明确的文档/安装入口，不要输出被截断的关键命令。
- **默认不用 Mock Header**：未明确指定 `modern-minimal` 时，标题区必须使用普通卡片的飞书域彩色 `standard_icon` + 标题文字，不加载 header 背景素材，不使用负 margin 叠加标题，也不退回根级原生 `header`。
- **Modern Minimal 才加载 Header 素材**：只有用户明确指定 Modern Minimal 后，才读取 `references/themes/modern-minimal/manifests/header_background_manifest.json` 的完整五态清单，并按语义选择 Cover Header / Mock Header。其它主题不得借用这套头图。
- **Header 与正文小节不要同权**：Header 主标题继续使用当前主题主前景并保持加粗；正文小节标题固定使用独立明暗适配的 `section_muted`、不加粗，并保留既有小节字号。普通正文按所在 surface 使用可读的默认或 muted 前景；数值、链接、状态标签、按钮和代码按各自语义 token 处理。
- **三列及以上移动端必须堆叠**：任何包含 3 个及以上 `column` 的 `column_set` 都必须写 `"flex_mode": "stretch"`，保持桌面分栏、移动端按 JSON 顺序纵向堆叠。`trisect`、`bisect`、`flow` 和 `none` 都不能用于三列及以上的业务分栏。
- **图表画布与卡片主题一致**：不要给随明暗变化的卡片写死浅色画布，暗色下会成为大块浅色。具体规则见上方「图表生成规范」。
- **命令面板必须锁定明暗对比度**：安装命令、终端示例和代码面板不得使用会随暗黑模式翻转的 `grey-*` / `default` 枚举底色再强制写白字。需要深色终端效果时，在根级 `config.style` 同时声明专用面板色与文字色 token，二者的 `light_mode` / `dark_mode` 分别保持同一个深色与同一个近白色，并成对用于容器和文字；否则使用普通浅色 surface 与默认正文色。输出前必须在 light/dark 两种模式确认标题、说明和代码均可辨认。

## 人员组件与多图混排

- 涉及真实成员、负责人、参与人、审批人、Owner、协作成员、作者或个人来源归属时，读取 `references/schema/components/content-components/user-profile/index.md` 和 `references/schema/components/content-components/user-list/index.md`。上下文有有效用户 ID 时强制组件化：单人展示用 `person`；多人展示用一个 `person_list`，并显式写 `show_avatar: true` 与 `show_name: true`，不要用纯文本姓名重复替代。只有拿到真实有效用户 ID 时才输出人员组件；没有有效 ID 时禁止编造，按 `references/content.md` 的真实性规则保留真实姓名文本、先解析身份或省略组件。新卡不使用兼容型独立 `avatar` 代替人员组件；仅头像展示也用 `person` / `person_list` 并关闭 `show_name`。
- 当群消息、文档、Base、附件或本地上传来源提供 2-10 张真实图片时，读取 `references/intelligent-image-layout.md`，并在生成图片区块前运行 `scripts/plan_image_layout.mjs`。输入必须包含当前应用可用的真实 `img_key`，以及 `width` / `height` 或 `ratio`；缺少尺寸时先读取图片元数据，不得猜测生产图片比例。
- 规划器输出的 `elements` 可直接插入 `body.elements` 或合法容器。单图行保持直接 `img`；多图联合选择分行、整数列权重与共同基准比例 `b`，每图目标比例为 `b*weight`，以 `sizeRatio/weight` 相同实现等高。保留分行、原图顺序、`img_key`、`weight`、`size`、`scale_type` 和移动端展开策略；图库列不加横向 padding，图片不加 margin 或宽度覆盖。输入可设置 `layout.max_crop_fraction`（默认 `0.2`，合法 `0..0.5`，不自动放宽）并标注 `protected_regions` 保护尺寸标记；未标注保护区时不声称关键文字已保全。完整输入与保真检查见 `references/intelligent-image-layout.md`。
- **深色线稿/透明插图按图标底座降级**：如果主体是黑色或深色线稿，或透明底图依赖浅色背景才能辨认，无论图片来自 `assets/icon/**`、群消息、文档、附件还是案例媒体，都不再把它当大幅内容图或填充整列展示；必须改成紧凑图标列表：按下方「图标底座规范」缩成 `24px × 24px` 图标，放进 `48px × 48px` 浅色底座，标题和说明文字放在底座外。底座 token 的 `light_mode` 与 `dark_mode` 必须完全相同，图片写 `transparent: true`。禁止继续使用 `default`、`grey-50`、`grey-100` 作为底座；也禁止仅靠外围 column/canvas/panel 的背景补救，因为它不能改变 `img` 透明区在暗黑模式下的合成结果。输出前逐项自检所有此类插图均有浅色底座、移动端没有被图片撑高、暗黑模式可辨认、说明文字对比度正常；无法稳定缩成图标时再改用暗黑模式可读的替代素材。

## 折叠面板规范

对所有主题生效，主题文件不得覆盖。

- **折叠面板必须带折叠箭头 icon**：每个 `collapsible_panel` 的 `header` 都必须原样写入下面这组配置，让用户一眼看出该区块可展开/收起，且展开时箭头翻转。不要省略 icon，不要换 token 或颜色，也不要改成 `icon_position: "left"` / `"follow_text"` 或其它 `icon_expanded_angle`。
- **折叠面板背景必须兼容 renderer**：`collapsible_panel.background_color` 只允许省略或写已由 Card Preview 验证的 `grey-50`。禁止使用 `panel_transparent`、自定义主题 token 或颜色字面量；这些值可能通过 schema，却会在三视图 renderer 阶段失败。
- **折叠面板使用紧凑标题区并显式声明圆角**：`collapsible_panel.padding` 与 `collapsible_panel.header.padding` 都必须显式保留至少 `12px` 的左右内边距；默认正文使用 `0px 16px 12px 16px`，标题使用 `8px 16px 8px 16px`，标题上下内边距不得超过 `8px`，避免折叠状态过厚。每个面板必须通过 `border.corner_radius: "8px"` 显式声明圆角，保证 PC 与移动端一致；禁止把 `corner_radius` 误写在 `collapsible_panel` 顶层。禁止把 header 左右 padding 写成 `0px`，避免标题和箭头贴住容器边缘。

```json
{
  "icon": { "tag": "standard_icon", "token": "down_outlined", "color": "grey" },
  "icon_position": "right",
  "icon_expanded_angle": -180
}
```

## 图标底座规范

对所有主题生效，主题文件不得覆盖。`assets/icon/**`（phosphor / doodle）上传得到的 `img` 一律属于这里的图标；群消息、文档、附件或案例媒体里的深色线稿/透明插图也按上一节规则进入同一底座。组件字段里的 `standard_icon` / UD icon token 不在此范围。

- **图标必须有专属底座**：每个图标 `img` 都要被一个 `interactive_container` 直接包住，容器 `background_style` 指向本主题的 `*_icon_surface` token、`has_border: true` 且 `border_color` 用同主题的 `*_icon_border` token。禁止把图标裸放在 `column`、`column_set`、主题 canvas / panel / item surface、高亮块、强调色块或半透明层上，也禁止只写边框不写底色。
- **底座标准形态**：所有主题、所有位置一律照抄下面这段，只替换 token 名、`img_key` 和 `alt`。

```json
{
  "tag": "interactive_container",
  "behaviors": [],
  "width": "48px",
  "height": "48px",
  "corner_radius": "12px",
  "has_border": true,
  "border_color": "<theme>_icon_border",
  "background_style": "<theme>_icon_surface",
  "padding": "12px 12px 12px 12px",
  "direction": "vertical",
  "horizontal_spacing": "8px",
  "vertical_spacing": "8px",
  "horizontal_align": "center",
  "vertical_align": "top",
  "disabled": false,
  "elements": [
    {
      "tag": "img",
      "img_key": "img_v3_...",
      "preview": false,
      "transparent": true,
      "scale_type": "crop_center",
      "size": "24px 24px",
      "alt": { "tag": "plain_text", "content": "<图标语义>", "text_align": "left" }
    }
  ]
}
```

- **底座外框固定 48px 见方**，靠 `padding` 吸收图标尺寸差：24px 图标写 `12px`，主题已定义 32px 图标（如 `claude-chrome`）写 `8px`。不要改外框尺寸，也不要在生成期自造新的图标尺寸。
- `modern-minimal` Media List 的圆形底座也必须服从同一栅格：`height: "48px"`、`corner_radius: "50px"`、`padding: "12px 12px 12px 12px"`。除主题文件已经写明且能通过校验器的形态外，一律使用上面的 48px 标准底座。
- **底座色由主题 token 定义，且 light/dark 同值**：`*_icon_surface` 的 `light_mode` 和 `dark_mode` 写同一个值；`interactive_container.border_color` 必须引用语义色或自定义主题 token（标准中性边框可用 `grey-200`），不要直接写 `#RRGGBB` / `rgb(...)` / `rgba(...)`。底座在两种模式下都必须保持浅色，暗色模式下不能翻成深色，否则深色线性图标会糊在深底上。各主题的取值口径：
  - `custom-visual`（`references/themes/custom-visual/themes/palette_manifest.json`）：`icon_surface` 取该子主题自己的 `canvas` 值，让底座落在主题色里而不是外来的纯白方块，靠 `icon_border` 描出底座边界；唯一例外是 `handdrawn-dark`，它的 canvas 是近黑，底座保留主题自己的近白基底 `rgba(248, 248, 248, 1)`。
  - `modern-minimal`（`references/themes/modern-minimal/basic.md` §1.4）：沿用已声明的 `mm_key_point_icon_surface` / `mm_media_icon_surface`，不跟随本条改成 canvas 色。
  - 主题还没有这组 token 时，先在主题的 token 文件里补 `*_icon_surface` / `*_icon_border` 再使用，不要临时借用普通 panel、item surface 或强调色。
- **底座只承载图标**：`behaviors` 写空数组（该字段官网必填），不加跳转也不加 `hover_tips`；整条 item 需要点击时把 `behaviors.open_url` 放在外层 item 容器上。
- **图标列保持自适应**：承载底座的 `column` 写 `"width": "auto"`，不要给它 `weight: 1`（见「分栏与表格规范」的自适应槽位例外）。
- 校验：`scripts/validate_card.ts` 以 `houseRule/iconShell` 拦截「`size` 小于等于 48px 的 `img` 没有被带边框且带非默认 `background_style` 的 `interactive_container` 直接包住」；底座 token 解析成什么颜色由主题文件保证。

## 可用组件列表

- 所有支持的组件 & Schema 规范：`references/index.md`
- 文案 / 信息真实性 / 来源等内容规范：`references/content.md`
- 组件内字段，目前使用zod进行描述。请你生成组件信息后，自行使用zod进行校验
- `div` 只承载嵌套的 `text`，禁止在 `div` 顶层写 `text_align`；需要对齐时把 `text_align` 写在支持该字段的 `div.text` 对象内。
- `plain_text` 不支持 `font_weight`，禁止写这个字段；需要强调时使用 `text_size: "heading"`，或改用以 `**粗体**` 表达的 `markdown` 文本节点。
- 对于确认按钮、折叠面板、输入框等可交互类的元素/组件，增加 (`references/schema/config/shared-primitives/icon/index.md`) icon 辅助信息展示；折叠面板的 icon 不自选，固定用上方「折叠面板规范」的那一组配置
- 图表组件的生成规范，参考（图表生成规范）章节

## Agent的工作流

### 1. 拆解需求

拿到用户的需求后，先将用户需求进行拆解。主要维度有：

#### 选择卡片主题

思考用户需要的卡片的主题配色/设计搭配是什么？

- 如果用户明确提到使用某个主题，则根据用户提到的风格来设计
- 如果没有提到使用某个主题，遵循上方的 "主题选择规则" 小节进行卡片样式设计

#### 用主题模板生成内容卡

模板提供配色、圆角和版式，不提供内容，也不要求保留全部模块。动手前先做取舍：

1. 列出“模块 → 对应哪条用户数据”。没有数据的模块直接删除，不用重复数据填满，也不改名硬塞。
2. 每条数据只在一个模块里完整呈现；结论句可以再引用一次。
3. 模块标题、数值和图表必须讲同一件事，例如“课程进度”旁边不能放每日时长。
4. 删掉没有依据的目标进度条、人员、按钮、勾选状态和页脚。没有目标值时，不要画“当前值 / 当前值”的满格进度条；原来是按钮的位置不要放只能看的文字。
5. 按 JSON 顺序排列“结论 → 数据 → 下一步”，因为手机端按这个顺序堆叠。模板把封面放在最前时，把结论移到封面之前，或与封面同排放左侧。
6. 主题里写死的文字颜色，只用在同样写死底色的面板内。直接放在卡片背景上的文字用默认颜色，否则切换明暗后会看不见。
7. 封面要和这张卡的内容有关：
   - **保留主题海报，不要整张换掉**：底色、线条和版式都沿用，只把主题名的位置换成这张卡的短标题。用 `scripts/make_cover.mjs title --text "学习|周报" --theme <主题 id> --themes <模板目录>/themes.json --out cover.png` 生成。
   - 短标题写 1 到 2 行，每行最多 5 个汉字，概括这张卡是什么，例如“学习 / 周报”“错题 / 复盘”。只用用户给过的信息，不写没有依据的数字。
   - 主题名（如 Night Bento）是选主题用的编号，不写进封面、标题、`alt` 或正文。
   - 生成后打开图片看一眼：文字要完整，不能是方块，也不能压住线条。没有浏览器时工具会输出无字海报，可以直接用。
   - 正文已经画过的数据，封面不再画一遍。只有用户要求用封面展示数据、正文又没有同一组图表时，才用 `bars` 或 `arcs`。
   - `alt` 写短标题和画面，例如“学习周报，亮绿底色和黑色细线”。

#### 选择可用组件 & 学习Schema规范

遵循上方的 "可用组件列表" 小节选择可用组件和学习 Schema 规范

### 2. 卡片生成

在生成卡片时，必须严格按照主题规范以及组件用法进行生成。除非用户明确要求解释，否则只输出 JSON 或发送结果。默认输出飞书/Lark 卡片对象本身，不输出发送消息的外层请求体：

#### 产物落盘与清理

- Skill 执行中生成的所有文件只能直接写入**当前 Agent 执行区文件夹**；不得创建或使用任何子目录，也不得写入该执行区以外的路径。
- 最终交付必须至少包含两个文件：校验通过、可直接使用的卡片 JSON `card.json`，以及由该**同一份** `card.json` 生成的预览图 `card-preview.png`；官方预览工具不可用时，按「官方工具不可用时的替代流程」交付并如实说明。文件均位于当前 Agent 执行区文件夹。
- 生成过程中如需临时 JSON、截图或其他中间文件，也只能放在当前 Agent 执行区文件夹；在正式文件生成后，必须删除本轮产生的临时文件。不得删除用户原有文件。

```json
{
  "schema": "2.0",
  "config": {
    "compact_width": false,
    "summary": { "content": "卡片标题：一句话说明本卡片的核心结论" }
  },
  "body": {
    "padding": "0px 0px 0px 0px",
    "elements": [
      {
        "tag": "markdown",
        "content": "**卡片标题**\n<font color='grey'>对象 · 时间 · 状态</font>",
        "text_align": "left",
        "text_size": "heading",
        "margin": "20px 20px 0px 20px"
      },
      {
        "tag": "markdown",
        "content": "**正文内容**",
        "text_align": "left",
        "margin": "16px 20px 20px 20px"
      }
    ]
  }
}
```

### 3. @lark/card-preview CLI 约定

- 固定使用 Node `^22.18.0`，并通过 `npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6` 调用 `@lark/card-preview`。`npm_config_ignore_scripts=true` 是 0.0.6 的运行前提，避免其发布包中的开发期 `bam install` postinstall 阻断 CLI；这个变量只写在当前 shell 命令前缀中，不修改项目或用户级配置。命令示例必须保留完整包名和版本，确保可直接复制执行。脚本化时只读 stdout，让进度、warning 和 error 留在 stderr。
- **NEVER** 在命令里写死某一台机器的个人 Node 安装路径（如 `PATH=/Users/<某人>/.nvm/.../bin:$PATH`）或某个内部专用 npm registry（如 `npm_config_registry=https://bnpm.byted.org`）；不同机器的 Node 安装位置和可用 registry 不同，写死会导致 Skill 搬到其它机器后直接失败。先确认 `node -v` 满足 `^22.18.0` 且 `node`/`npx` 已在当前 PATH，再直接调用 `npx`；默认走当前环境已配置的 npm registry。仅当默认 registry 不可达或很慢时，才临时在命令前加 `npm_config_registry=<用户自己环境可用的源>`，不要把这个值固化进 Skill 源码。
- 首次使用若报 `npx: command not found`、`@lark/card-preview` 解析失败或长时间卡在下载，先执行 `node -v` 和 `npx -v` 确认安装正常；仍失败时如实告知用户当前环境缺少 Node/网络不可达，再按下方替代流程处理，不要静默改用其它渲染方式或编造预览结果。

#### 官方工具不可用时的替代流程

`@lark/card-preview` 可能只在特定网络可安装，公共 npm 会返回 404。先按上方约定调用一次；包无法解析或下载时，改走下面的流程，不要反复重试：

1. **上传图片**：环境里有已配置的 `lark-cli` 时，用它上传，取返回的 `image_key`。图片必须由发送卡片的同一个应用上传，否则无法显示。

   ```bash
   lark-cli im images create --as bot --data '{"image_type":"message"}' --file ./image.png
   ```

2. **预览**：用户同意后，把校验通过的卡片私聊发给用户本人，由用户在飞书里查看并截图。没有同意就不发送。
3. **交付**：只交付 `card.json`，并写明“没有官方预览图”。私聊截图标为“飞书实拍”，自行渲染的画面标为“近似预览”，都不能叫官方预览。

两种工具都不可用时，才按下方规则删掉图片改用文本。用户要求保留模板占位符时，保留占位符，并说明发送前必须替换。本流程不适用于完整评测，评测仍要求官方三视图。

### 4. 图标选取与上传

主题组件规范（`references/themes/*/design.md`、`references/themes/*/components.md`）会指定哪些组件需要图标以及使用哪个图标族。当 card.json 中包含需要图标的 `img` 组件时，必须按以下固定流程获取真实 `img_key`，不得跳过任何步骤：

**① 选取**：从主题指定的 manifest 按 `tags` / `filekey` 和当前内容语义选取同目录 PNG。同一组图标列表内同族、逐项去重。

| 主题 | 图标族 | manifest 路径 |
|------|--------|--------------|
| custom-visual | DOODLE | `assets/icon/doodle/manifest.jsonl` |
| modern-minimal | Phosphor | `assets/icon/phosphor/manifest.jsonl` |

表里没有的主题（如 `dashboard`）默认不使用 `assets` 图标；内容确实需要时用 Phosphor 族，并同样遵守「图标底座规范」。

**② 上传**：将选取的 PNG 逐个上传，获取 `img_key`：

```bash
IMAGE_KEY=$(npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6 upload-image <png-path> 2>/dev/null)
```

**③ 回填**：将上传返回的 `img_v3_...` 格式 `img_key` 写入 card.json 对应 `img` 组件的 `img_key` 字段。

**④ 落座**：每个图标 `img` 都必须按上方「图标底座规范」放进图标底座 `interactive_container`，用当前主题的 `*_icon_surface` / `*_icon_border`，无论当前是哪个主题。底座缺失或底色不合规时补底座，不要靠删 `size`、换容器绕过校验。

上传失败时，删掉该 `img` 组件（连同它的图标底座）改用文本表达。不编造 `img_key`，不写占位 key，不因为缓存文件为空或不存在就跳过整个图标流程。

### 5. 1 用户提供的图片

当卡片需要用户提供的本地图片（非 manifest 图标）时，同样必须先上传获取 `img_key`，再写入 Card JSON：

```bash
IMAGE_KEY=$(npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6 upload-image /path/to/image.png 2>/dev/null)
```

优先使用上面的命令；官方工具不可用时按「官方工具不可用时的替代流程」用 `lark-cli` 上传。不要使用 `./dist/cli.js`、内部上传接口或图片 URL。

上传失败时，删掉该 `img` 组件改用文本表达，不编造 `img_key`，也不写占位 key。

当有 2-10 张已上传图片时，继续执行智能布局规划：

```bash
node scripts/plan_image_layout.mjs --input images.json --output image-layout.json
```

使用规划器输出的 `elements` 和 `layout_contract`，不要把等高误写为所有列等权或所有图片同 `size`。主题组装后先验证最终卡片仍保留布局契约：

```bash
node scripts/check_image_layout.mjs --plan image-layout.json --card card.json --json
```

检查失败必须重规划或修复组装，不能移动原图尺寸标记来迁就裁切。检查通过后继续基础校验、`references/beauty-review.md` 定性自检和 PC/移动端官方预览。纯内容图集可直接作为主题标题后的视觉主体，不为满足高亮形式添加无信息增益的介绍分栏。

### 6. 卡片校验

- 卡片生成后，必须调用校验 JSON 语法和卡片结构合法性。必须运行 `scripts/validate_card.ts` 做规范检查。该脚本同时禁止根级原生 `header`，要求三列及以上分栏使用 `stretch` 做移动端堆叠，检查图表画布写法（透明、省略或不透明字面量），并检查「分栏与表格规范」中的分栏等比和 Markdown 表格左对齐、「折叠面板规范」中的折叠箭头 icon、「图标底座规范」中的图标底座容器，以及栅格间距门禁：`padding` ∈ {0,4,8,12,16,20,24,32}px；`horizontal_spacing` ∈ {8,12,16,24}px（错误 keyword 以 `houseRule/` 开头）；容器内误放 `table` 会由 schema 直接报 `无法匹配组件 tag "table"`，此时改用 Markdown 表格而不是拆掉容器。
- 如遇到语法问题，根据 validate_card 脚本的错误返回信息，再去阅读 `references/` 下面的 skill，做自动修复。直到校验通过
- **校验通过后再自检一次**：校验器只查格式，查不出内容问题。读一遍成品 JSON 里的全部可见文字和图表数据，逐条回答；有一条不合格就先改，再重新校验：
  1. 最先读到的是不是结论？按 JSON 顺序，下一步是否排在数据之后？
  2. 同一个数字或事项，除结论外是否只出现一次？封面有没有重复正文的图表？
  3. 每个标题、数值和图表是否对应？
  4. 有没有用户没给的目标、人员、事项、按钮或状态？
  5. 文字在明暗两种背景上是否都看得清？
- 发送候选在基础校验后，必须阅读 `references/beauty-review.md` 完成人工美观度自检；图表必须按其中的图表模块检查实际渲染效果。

使用 `scripts/validate_card.ts` 检查 JSON 结构：

```bash
npm exec --yes --package=tsx -- tsx scripts/validate_card.ts card.json
```

修改折叠面板规则后，运行确定性回归，确保紧凑标题、显式圆角和错误写法门禁没有退化：

```bash
node scripts/test_collapsible_panel_rules.mjs
```

修改智能图库规则或规划脚本后，运行 `node scripts/test_smart_image_layout_rules.mjs`；该回归同时确认加权图库等高、裁切保护、组装保真，以及普通业务分栏仍受原等权规则约束。

需要做生成行为评测时，使用 `evals/collapsible-panel-layout.jsonl`；该数据集覆盖 Base 概览、移动端长标题与 custom-visual 三类场景，并要求 PC light、mobile light、PC dark 三视图证据。

### 7. 预览图生成 & editor 导入

#### Harness 完整评测三视图契约

当用户输入包含字面量 `=== HARNESS CASE METADATA ===` 时，当前任务是完整评测。Harness workspace 的最终证据包固定为同一份 `card.json`、逐条上下文采集回执、校验回执、三张官方预览及三份渲染回执；不使用普通任务的单张 `card-preview.png` 交付形态。

先取得本 Skill 根目录的绝对路径。`context_acquisition` 中的每条命令都必须通过 `scripts/capture_harness_evidence.mjs` 原样执行，按顺序保存为 workspace 根目录的 `context-acquisition-01.json`、`context-acquisition-02.json`……；包装器会把 stdout 继续输出给当前 Agent，同时把命令、原始 stdout/stderr 和退出码写入回执。任一条退出码非 0 时停止生成并如实报告，不能只在 Trace 中保留返回内容。

```bash
node <skill-root>/scripts/capture_harness_evidence.mjs \
  --output context-acquisition-01.json \
  -- lark-cli im +messages-mget --message-ids <message-id> --as user
```

生成 `card.json` 后，同样通过包装器执行校验并保留 `validation.json`。只有回执中的 `exit_code` 为 `0` 才能进入渲染：

```bash
node <skill-root>/scripts/capture_harness_evidence.mjs \
  --output validation.json \
  -- npm exec --yes --package=tsx -- tsx <skill-root>/scripts/validate_card.ts card.json
```

| 视图 | Card Preview 参数 | 固定文件名 |
|---|---|---|
| PC 浅色 | `--device pc --theme light` | `card-preview-official-pc-light.png` |
| 移动端浅色 | `--device mobile --theme light` | `card-preview-official-mobile-light.png` |
| PC 暗色 | `--device pc --theme dark` | `card-preview-official-pc-dark.png` |

三次渲染必须分别通过证据包装器调用本节固定版本的 `@lark/card-preview`，输入都使用当前执行区的同一份 `card.json`，并分别保存 `render-pc-light.json`、`render-mobile-light.json`、`render-pc-dark.json`。每份回执必须绑定对应 PNG 的相对路径、非零字节数和 SHA-256。每次均检查退出码与 stdout/stderr，并按本节的 warning 门禁处理；三张图和三份成功回执全部存在后才可报告 Harness 交付完成。

```bash
node <skill-root>/scripts/capture_harness_evidence.mjs \
  --output render-pc-light.json \
  --artifact card-preview-official-pc-light.png \
  -- env npm_config_ignore_scripts=true \
  npx -y @lark/card-preview@0.0.6 --user-dsl-path card.json \
  --device pc --theme light --output card-preview-official-pc-light.png
```

其余两视图使用同一结构，仅替换设备、主题、PNG 文件名和回执文件名。缺少真实上下文时不生成推测卡片；缺少任一回执或视图时如实报告对应阶段与错误，不用本地 HTML、浏览器截图、占位图或其它近似渲染冒充官方证据。Harness 模式下上述 JSON 回执都是最终评测证据，不得按普通预览流程删除。

- 卡片校验通过后，必须生成 PNG 预览并检查视觉结果。默认使用 PC 预览；需要移动端宽度时加 `--device mobile`。能可靠保留引号和换行时可传 inline JSON：

```bash
npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6 '{"schema":"2.0","body":{"elements":[]}}' --device pc --output card-preview.png
```

- shell/脚本环境不适合传 inline JSON 时，保存为文件再渲染：

```bash
npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6 --user-dsl-path card.json --device pc --output card-preview.png
```

- `card-preview` 渲染成功后 stdout 输出 PNG 绝对路径。能查看本地图片时直接检查；不能查看时，把 `card-preview.png` 路径返回给用户确认，不要跳过确认。确认最终产物已生成后，删除本轮临时 JSON、截图及其他中间文件。
- `card-preview` 即使退出码为 0，也可能输出 `Timed out waiting for card images` 或 `Timed out waiting for card visual stability` 并生成带 loading spinner 的不完整 PNG。出现任一警告时不得视为成功；最多重渲染 3 次，仍有警告则阻断并记录 renderer 不稳定。
- 视觉确认通过后，用 `open-editor` 导入 builder-next editor；不要手动拼 `user_dsl` query。无图形环境中命令仍会在 stdout 输出 editor 链接：

```bash
npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6 open-editor --user-dsl-path card.json
```

- 只需要链接时使用 `--print-only`：

```bash
EDITOR_URL=$(npm_config_ignore_scripts=true npx -y @lark/card-preview@0.0.6 open-editor --user-dsl-path card.json --print-only 2>/dev/null)
```

### 8. 返回卡片结果 & 发送卡片

- 如用户无要求指定发送渠道，则默认输出json格式的卡片json即可。下方规则不需要执行
- 如果用户要求通过 lark-cli 进行卡片发送，则执行以下规则：
- 推送卡片默认按「主题选择规则」使用飞书业务卡片基线；只有用户当次明确点选时才加载其它主题。发送前同时确认三列及以上已设为移动端堆叠、图表 canvas 已跟随卡片明暗主题、根级原生 `header` 已移除。

#### lark-cli 卡片发送方式

发送前必须具备以下信息：

- 接收人：`--user-id ou_xxx` 或 `--chat-id oc_xxx`。如果用户说“发给我/发送给用户本人”，优先用 `lark-cli contact +get-user --as user` 获取当前用户 open_id；如果用户给的是姓名或邮箱，先用 `lark-cli contact +search-user --query "<name-or-email>" --has-chatted --as user` 解析，命中多条时让用户选择。
- 发送身份：默认使用 `--as bot`。如果`--as bot`执行时有权限问题或报错，或用户明确要求以本人身份发送，则使用 `--as user` 尝试发送。
- 卡片内容：使用已校验通过的 Card JSON 2.0 对象本身作为 `interactive` content，不要再包一层 `{"msg_type":"interactive","card":...}`。
- 发送前必须再次运行 `scripts/validate_card.ts`，并使用 `scripts/compile_card_for_lark_send.mjs` 将自定义颜色 token 编译为飞书发送兼容的 `cus-N` token；发送编译后的 `card.send.json`，不得直接发送仍含自定义 token 的源文件。

  编译命令：

```bash
node scripts/compile_card_for_lark_send.mjs card.json --output card.send.json
```

  发送命令：

```bash
# 发送给用户
lark-cli im +messages-send --user-id ou_xxx --msg-type interactive --content "$(jq -c . card.send.json)" --as bot
# 发送到群
lark-cli im +messages-send --chat-id oc_xxx --msg-type interactive --content "$(jq -c . card.send.json)" --as bot
```

发送成功后，只简要返回 `message_id`、`chat_id` 和发送身份；不要再输出完整卡片 JSON。发送失败时，也要先清理本轮生成的本地卡片数据，再报告 `lark-cli` 的关键错误信息和下一步需要补齐的权限、登录或接收人信息。
