# 卡片 Skill 使用宣讲手册：能做什么、能改到什么程度、怎么稳定输出

> 面向两类读者：**讲者**按第 9 节的顺序讲，**自学者**从第 0 节速览开始按需跳读。
> 依据：飞书开放平台 Card JSON 2.0 官方文档（2026-12-15 抓取，链接见附录 C）、`create-theme-card` Skill 的规则与校验器、本仓库的实测记录。
> 依据分三类，第 10 节逐项标注：
> - **可复核**：仓库里有文件，读者能自己核对或复跑，例如样例 JSON、校验命令、截图文件。
> - **维护者报告**：维护者在自己的环境里做过，例如机器人发送返回 code 0、客户端里看到的效果；仓库里没有发送记录，读者无法复核。
> - **按文档**：只读了官方文档，没有实际试过。
>
> 手机端和暗色模式目前都**未验证**。

## 0. 一页速览

1. **卡片 Skill 是“规则 + 校验器”，不是模板库。** 它把飞书卡片 JSON 2.0 的写法、版式规则和 79 条自动检查打包给 AI，让 AI 按你的内容生成卡片 JSON，并在发送前拦住常见错误。
2. **自定义程度很高，但有天花板。** 一张主题模板（本手册拆解的「学习手记」）用 16 个交互容器、24 个分栏、8 层嵌套、13 个自定义颜色和 3 个自定义字号，拼出了接近网页“便当盒（bento）”的仪表盘，并且通过了 Skill 校验器。做不到的是：图片要先上传拿 `img_key`，没有阴影和渐变（按钮与容器的 `laser` 镭射效果除外），不能绝对定位，不能换字体。
3. **组件全部来自官方 JSON 2.0**：5 种容器、10 种展示组件、12 种交互组件，共 27 种（按官方组件总表计数，2026-12-15 核对）。Skill 在官方范围内**收紧**了间距、列数、标题、折叠面板等写法，目的是让输出稳定。
4. **布局靠“容器嵌套 + 分栏”组合**，第 4 节列出 24 种可直接点名的布局。
5. **稳定输出靠四件事**：提示词写清内容、结构、主题、素材；点名主题；先校验再编译再发送；用真实客户端看 PC、手机和暗色三种效果。实测两轮自然语言修改，50 张参照 UI 的还原度从 2.7 升到 3.2（满分 5，两位模型评审结论一致）。

## 1. 先看一张卡：「学习手记」模板拆解

### 1.1 它长什么样

「学习手记」是一张宽版（`width_mode: fill`）三列仪表盘：左列是今日测验结果和最近练习，中列是笔记、日程和本周计划，右列是数字汇总、课程进度和随堂测验。

![「学习手记」在飞书桌面端的真实渲染（浅色，2026-12-15）](images/handbook/study-notes-pc-light.png)

*飞书桌面端真实渲染，浅色模式。图片、进度条、柱图、勾选器、折叠面板都按设计显示；三人头像用的是示例 ID，显示为灰色默认头像。*

```
外壳 interactive_container（暖灰底 cus-0，padding 12px）
├─ 标题 markdown「学习手记  Study notes」（自定义字号 cus-11）
├─ column_set（stretch，3 列，间距 12px）
│  ├─ 左列
│  │  ├─ today 卡：海报图 → 两行问句 → 统计块（共 21 题／答对 17 题 81%／复习 4 题 19%）
│  │  └─ recent 卡：标题行（左标题 + 右 56px 小字）→ 两科成绩 2 列（头像 + 分数 + 条形进度）
│  ├─ 中列
│  │  ├─ notes 卡：新增笔记（两张黄色便签）→ 待复习科目（图标 + 两行文字 × 2）
│  │  ├─ calendar 卡：日期块「5 月 16」│ 1px 竖线 │ 事件 + 「日程 ↗」标签
│  │  ├─ week 折叠面板（默认展开）：两条勾选器 + 右侧用时
│  │  └─ variants 折叠面板（默认收起）：说明文字
│  └─ 右列
│     ├─ summary 卡：测验 06／口试 01／已提交 04／待完成 12（一行四格）→ 复习日程折叠
│     ├─ progress 卡：图标 + 课程完成度 + 三人头像 → 68% 大字 + 每日时长柱图 → 较上周
│     └─ quiz 卡：题目卡（文字 + 插图）→ 核对答案折叠 → 黑底「开始测验」
└─ 脚注 markdown「模拟数据，仅作组件演示」
```

### 1.2 用了哪些能力（统计自模板 JSON）

| 项目 | 数量或写法 |
| :--- | :--- |
| 交互容器 `interactive_container` | 16 个，承担卡片块、便签、统计块、按钮外观 |
| 分栏 `column_set` / 列 `column` | 24 个 / 49 个 |
| 富文本 `markdown` | 73 个 |
| 最深容器嵌套 | 8 层 |
| 自定义颜色 | 13 个（`cus-0`～`cus-12`），每个都有浅色和暗色两套值 |
| 自定义字号 | 3 个（`cus-11`、`cus-12`、`cus-13`），按 default／pc／mobile 分别指定，例如 `cus-12` 在 PC 是 heading-2、手机是 heading-1 |
| 图表 `chart` | 3 个：2 个 `linearProgress`（高 7px，当进度条用），1 个堆叠柱图（高 75px，峰值单独上色） |
| 固定宽度列 | 10 种宽度：1、24、40、41、44、48、54、56、76、94px |
| 负 margin | 6 处（-1px～-6px），用来收紧行距 |
| 折叠面板 | 4 个，标题栏分别用不同底色 |
| 勾选器 `checker` | 2 个，勾选后加删除线、透明度 0.6 |
| 人员 `person` / `person_list` | 2 个 / 1 个，只显示头像 |
| 图片 `img` | 5 张，圆角 8～16px，`crop_top` 裁切，比例写法 `77:29`、`1:1` |
| 富文本内联标签 | `<text_tag>` 2 处，`text_lines: 1` 截断单行 |

**维护者报告**（2026-12-15）：模板原样通过 `validate_card.ts`，机器人发送返回 code 0，飞书桌面端浅色渲染与设计一致（见上图）。模板 JSON 含其他应用的图片 key，没有入库，读者无法复跑校验；发送也没有公开记录。手机端和暗色未验证。

### 1.3 模板里值得学的 10 个技巧

| 技巧 | 写法 | 用在哪里 |
| :--- | :--- | :--- |
| 1. 外壳换底色 | 最外层 `interactive_container` 设 `background_style`，`body.padding` 为 0 | 整卡暖灰底，内部白卡浮在上面 |
| 2. 卡中卡 | 外层白卡（cus-1，圆角 24px）里再放浅灰块（cus-2，圆角 16px） | 统计块、科目成绩 |
| 3. 一行四格 | 两列分栏，每列里再放一个两列分栏 | 测验／口试／已提交／待完成 |
| 4. 左右对齐的数值行 | 左列 `weighted`，右列固定 40px、右对齐 | 「答对 17 题 ··· 81%」 |
| 5. 竖分隔线 | 宽 1px、只有底色的空列 | 日历块的日期和事件之间 |
| 6. 进度条 | `chart` 用 `linearProgress`，高 7px，隐藏轴和图例 | 科目得分 |
| 7. 突出一根柱子 | 柱图按 `seriesField` 分「普通／峰值」两组，配两种颜色 | 每日时长里的周六 |
| 8. 收紧行距 | 小负 margin，如 `-2px 0px 0px 0px` | 两行小字之间 |
| 9. 手机字号单独设 | 自定义字号的 `mobile` 值比 `pc` 更大或更小 | 主问句 |
| 10. 容器当按钮 | 黑底 `interactive_container` + 白字居中 | 「开始测验 1／3」 |

### 1.4 模板暴露的两个风险

1. **图表画布颜色写死**。两个进度条和柱图的 `background` 写的是浅色值（如 `#FFFEFD`），而卡片在暗色模式下会变成深色（cus-1 暗色值 `#2B292C`）。暗色下可能出现浅色色块。Skill 规则要求图表画布随明暗切换，但这张模板的写法没有被校验器拦下，**需要暗色截图确认**。
2. **图片和人员依赖真实 ID**。`img_key` 只能在上传它的应用发出的消息里显示（本次由同一个机器人发送，5 张图都正常显示）；人员组件的 ID 是示例值，客户端没有报错，但只显示灰色默认头像。把模板交给别的机器人发送时，图片要重新上传换 key，人员要换成真实 ID。

### 1.5 自定义程度分 5 级

| 级别 | 长什么样 | 怎么得到 | 稳定性 |
| :--- | :--- | :--- | :--- |
| L0 纯文本 | 一段 markdown | 直接写 | 最高 |
| L1 业务基线 | 彩色图标标题 + 灰色小节标题 + 中性浅底分区 | 不点名主题，Skill 默认 | 高 |
| L2 主题卡 | 仪表盘、现代极简的固定结构 | 点名 `dashboard` 或 `modern-minimal` | 高 |
| L3 自由视觉 | 整卡背景、配色主题、图标底座 | 点名 `custom-visual` 或 11 套配色之一 | 中 |
| L4 模板级 | 像「学习手记」一样逐像素调过的多列卡片 | 人工设计一次，之后让 AI 只换内容（见 6.4） | 首次低，复用后高 |

## 2. Skill 能生成什么样的卡片

### 2.1 按场景自动选结构

不点名主题时，Skill 用“飞书业务卡片基线”：彩色领域图标 + 标题，灰色小节标题，中性浅底分区，克制用色。以下场景有专门的结构要求：

| 场景 | 触发方式 | 结构要点 |
| :--- | :--- | :--- |
| 主动提醒（待回复、会前准备、跟进） | 任务属于 proactive 主动服务 | 不要标题栏，第一块直接是人、事、时效 |
| 技术评审预读 | 要求评审、方案预读、共识与决策梳理 | 问题 → 两个方案 → 共识 → 决策 → 行动 → 来源；决策 2×2 网格 |
| 多维表格（Base）结果 | 数据来自 `lark-cli base` | 最多五节：状态与边界 → 表结构 → 代表记录 → 洞察 → 来源 |
| 群聊线程记录 | 记录群里的原始诉求和机器人回执 | 记录概览 → 原文引用 → 模块总览 → 编辑入口 |
| 能力或工作流介绍 | 介绍一个 Skill 或流程 | 首屏表达核心对象；四步流程用 2×2 或纵向，带 01～04 序号 |
| 日报、周报、多源总结 | 多个来源汇总 | 每条事实只出现一次；至少两种承载组件，避免同构长文 |
| 任务优先级板 | 按主题筛任务 | 分组计数概览 → 建议处理顺序 → 逐组任务 |
| 数据洞察 | 要求洞察、异常判断、决策建议 | 核心判断 → 2～3 个指标组 → 口径 → 洞察与对应行动 → 数据入口 |

### 2.2 点名主题

| 主题 | 怎么说 | 能得到什么 |
| :--- | :--- | :--- |
| `dashboard` 仪表盘 | “仪表盘风格”“看板风”，或子风格名：监控态势型、经营汇报型、趋势分析型、排行洞察型、健康评分型、极简概览型 | 核心判断 → 指标组 → 口径 → 洞察／行动 → 来源；指标固定三层 |
| `modern-minimal` 现代极简 | “现代极简”“Stripe-like”“Linear-like”“SaaS 官网感”“白底黑字” | 13 个原子组件：封面头图、状态胶囊、分栏 Hero、要点列、通知条、Surface 卡、媒体列表、左文右图资讯、指标区、折叠摘要、评审表单、页脚批注、可点击 Surface |
| `custom-visual` 自由视觉 | “个人介绍页”“海报风”“作品集”“暗黑科技感”，或配色名 | 4 种结构原型（杂志展示、手绘状态、健康计划、产品展示）× 11 套配色：Lime Slab、Editorial Forest、Monochrome、Macchiato、Neo-Grid Bold、Court Press、Soft Editorial、Handdrawn Vibes、Handdrawn Dark、Wellness Planner、Claude Chrome |

**只写“周报”“KPI”“趋势”不会触发仪表盘主题**，必须点名。

### 2.3 产出物

- 卡片 JSON（`card.json`），默认只输出卡片对象本身，不带消息外层包装。
- 校验结果，以及（有内部预览工具时）PC、手机、暗色预览图。
- 发送时编译出 `card.send.json`：把 `section_muted` 等命名颜色 token 换成飞书接受的 `cus-N`。

## 3. 组件与可自定义属性

### 3.1 官方组件全表

| 类别 | 组件（tag） | 可自定义的关键属性 |
| :--- | :--- | :--- |
| 容器 | 分栏 `column_set` / 列 `column` | `flex_mode`（none／stretch／flow／bisect／trisect）、列宽（auto／weighted／16～600px）、权重 1～5、间距、背景色、对齐、padding、margin |
| 容器 | 交互容器 `interactive_container` | 宽（fill／auto／16～999px）、高（auto／10～999px）、背景色（含 `laser` 镭射）、边框和边框色、圆角、方向、对齐、间距、点击行为、悬停提示、禁用 |
| 容器 | 折叠面板 `collapsible_panel` | 默认展开或收起、标题栏（标题、底色、图标、图标位置和旋转角）、边框、圆角、padding |
| 容器 | 表单 `form` | 收集输入框、选择器，配提交和重置按钮 |
| 容器 | 循环容器 | 官方组件总表列出；本仓库模板和实验都未使用 |
| 展示 | 标题 `header` | 主副标题、颜色模板、后缀标签（最多 3 个）、前缀图标 |
| 展示 | 普通文本 `div` | 字号、颜色、对齐、行数、前置图标 |
| 展示 | 富文本 `markdown` | 字号、对齐、行数截断；内容支持颜色、标签、数字角标、@人、人员、本地时间、带图标链接、表情、列表、代码、引用、表格 |
| 展示 | 图片 `img` / 多图混排 `img_combination` | 比例或像素尺寸、裁切方式、圆角、是否可预览、透明底 |
| 展示 | 人员 `person` / 人员列表 `person_list` | 头像、姓名、尺寸、胶囊样式、行数 |
| 展示 | 图表 `chart` | VChart 定义（13 种图）、高度、宽高比、是否可全屏 |
| 展示 | 表格 `table` | 列类型（文本、数字、选项、人员、日期、markdown）、表头样式、行高、分页 |
| 展示 | 分割线 `hr` | margin |
| 交互 | 按钮 `button` | 10 种类型、4 种尺寸、宽度、图标、跳转或回调、二次确认 |
| 交互 | 输入框 `input`、下拉单选／多选、人员单选／多选、日期／时间／日期时间选择器、多图选择 `select_img`、勾选器 `checker`、折叠按钮组 `overflow` | 占位文字、默认值、宽度、选项；**选择类组件必须带 `behaviors`**（实测缺了校验不通过） |

Skill 另外收录音频 `audio`，以及兼容用的头像、视频、兜底文本。**搭建工具不支持**折叠面板、多图选择、勾选器，这三种只能写 JSON（按官方组件总表）。

### 3.2 全卡级别的自定义

| 能力 | 写法 | 说明 |
| :--- | :--- | :--- |
| 自定义颜色 | `config.style.color.<名字> = {light_mode, dark_mode}` | 值为 RGBA 或 HEX；在字体颜色、背景色、边框色里引用名字 |
| 自定义字号 | `config.style.text_size.<名字> = {default, pc, mobile}` | 值为官方字号枚举；PC 和手机可以不同 |
| 卡片宽度 | `config.width_mode` | default（上限 600px）、compact（400px）、fill（随屏宽） |
| 摘要 | `config.summary.content` | 会话列表里显示的一句话 |
| 整卡跳转 | `card_link` | 可分 PC、iOS、Android |

### 3.3 通用取值范围（官方）

- `margin`：-99～99px；`padding`：分栏、列、body 为 0～99px。
- 字号：heading-0～4、heading、normal（14px）、notation（12px），以及 xxxx-large～x-small 共 8 档。同一档在 PC 和手机上大小不同，例如 heading-0 在 PC 30px、手机 26px。
- 颜色：14 个色系（blue、carmine、green、indigo、lime、grey、orange、purple、red、sunflower、turquoise、violet、wathet、yellow），每个 -50～-900 色阶；或自定义 token。
- 文字标签 `text_tag` 颜色：neutral、blue、turquoise、lime、orange、violet、indigo、wathet、green、yellow、red、purple、carmine。
- `element_id`：字母开头，只含字母、数字、下划线，不超过 20 字符，整卡唯一。

### 3.4 Skill 比官方更严的地方

这些限制是 Skill 主动加的，目的是让 AI 每次输出的版式一致。需要突破时，要在提示词里明确要求，并预期校验器会拦截。

| 项目 | 官方允许 | Skill 规则（校验器规则名） |
| :--- | :--- | :--- |
| 卡片标题 | 可用根级 `header` | 禁止根级 `header`，用 `body` 第一个带图标的 `div` 做标题（`nativeHeaderForbidden`） |
| padding | 0～99px 任意 | 只能 0／4／8／12／16／20／24／32px（`spacingGrid`） |
| 分栏间距 | 0～99px 或枚举 | 只能 8／12／16／24px |
| 一行列数 | 无硬性上限 | 业务分栏最多 3 列（`maxBusinessColumns`）；3 列及以上必须 `stretch`（`mobileColumnStack`） |
| 列宽权重 | 1～5 | 普通内容列等权（`columnWeight`）；只有纯图库行可按图片比例加权 |
| `div` 字号 | 全部字号枚举 | 只能 normal／heading／notation |
| 折叠面板 | 底色任意 | 只能不写或 `grey-50`；必须带固定的箭头图标；圆角写在 `border` 里（`collapsiblePanel*`） |
| 图标图片 | 直接放 | 必须套 48px 浅色底座（`iconShell`） |
| 图表 | 画布可透明 | 必须写不透明画布（`chartOpaqueCanvas`）；单类别不出图（`lowInformationChart`） |
| 小节标题 | 自由 | 固定 `section_muted` 灰色、不加粗，色值固定（`sectionMutedToken`） |
| 自定义颜色 | 可引用语义色 | 必须写字面量 RGBA／HEX（`customColorLiteral`） |
| 文案分隔 | 任意 | 禁止用 `｜` 或 `|` 分隔标题、来源（`verticalBarContentSeparator`） |
| 表格 | 自由 | Markdown 表格必须有表头、一律左对齐（`tableHeader`、`tableAlign`） |
| 间距 | 自由 | 禁止用空元素撑间距（`emptySpacingElement`） |

Skill 内置 schema 与官方文档也有几处不一致（图表 `3:1` 比例、按钮 `link` 类型、`spacious` 宽度），见 [ui-catalog.md 第 9 节](ui-catalog.md#9-skill-与官方文档不一致的地方)。

## 4. 布局清单：24 种可以点名的布局

“移动端”一列说明手机上的表现：`stretch` 的分栏在窄屏会按 JSON 顺序竖排；`none` 保持横排。固定像素列宽只在 `flex_mode: none` 时生效。

| # | 布局 | 结构写法 | 适合 | 移动端 | 来源 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 单列流 | `body` 纵向排列，间距只写在后一个元素的上 margin：标题→副说明 4px，小节标题→内容 8px，新小节 20px | 通知、说明 | 不变 | Skill 基线 |
| 2 | 图标标题区 | 带 `standard_icon` 的 `div`（heading）+ 灰色副说明 | 所有业务卡 | 不变 | Skill 基线 |
| 3 | 封面头图 | 透明横幅图片 + 负 margin 叠标题 | 品牌感公告 | 不变 | 仅 `modern-minimal` |
| 4 | 双列等分 | `column_set` stretch，两列 `weighted` 1:1 | 对比、并列信息 | 竖排 | Skill 基线 |
| 5 | 三列等分 | 同上三列，必须 stretch | 三方案、三指标 | 竖排 | Skill 基线 |
| 6 | 2×2 宫格 | 两个双列分栏上下叠放 | 四步流程、四个决策 | 竖排 | Skill 规则 |
| 7 | 一行四格 | 双列分栏，每列再嵌一个双列分栏 | 四个小数字 | 内层 `none` 时保持一行 | 「学习手记」 |
| 8 | 便当盒多列 | 宽版卡片，顶层三列，每列纵向叠放多张卡 | 个人看板、学习手记 | 竖排 | 「学习手记」 |
| 9 | 整卡背景壳 | `body.padding` 0，最外层交互容器设底色 | 主题海报、品牌卡 | 不变 | `custom-visual` |
| 10 | 卡中卡 | 交互容器嵌交互容器，各用一个 surface 颜色 | 分层信息 | 不变 | 通用 |
| 11 | 指标三层 | 名称（notation）→ 数值（大字）→ 趋势（notation），中性底 | KPI | 随分栏 | `dashboard` |
| 12 | 标题 + 右侧小字 | 左列 `weighted`，右列固定宽、右对齐 | 区块标题配“查看全部” | 保持一行 | 「学习手记」 |
| 13 | 数值行 | 左文字右数值，右列固定 40px | 统计、清单 | 保持一行 | 「学习手记」 |
| 14 | 日历块 | 日期竖排列 │ 1px 色块列 │ 事件列 | 日程提醒 | 保持一行 | 「学习手记」 |
| 15 | 进度行 | 标签 + `linearProgress` 图表（高 6～12px） | 完成度、得分 | 不变 | 「学习手记」 |
| 16 | 环形进度 | `circularProgress` 图表 + 中心文字 | 完成率 | 不变 | 官方图表 |
| 17 | 媒体列表 | 48px 图标底座列（auto）+ 标题和说明列 | 功能列表、科目列表 | 保持一行 | Skill 图标规范 |
| 18 | 左文右图 | 两列 3:1，左标题摘要，右缩略图 | 资讯列表 | 竖排 | `modern-minimal` |
| 19 | 图库行 | 每列一张图，按图片比例算整数权重，等高 | 多图展示 | 每行最多 4 图 | Skill 图片规划脚本 |
| 20 | 折叠细节 | 结论在外，细节进 `collapsible_panel` | 长记录、答案、来源 | 不变 | 通用 |
| 21 | 清单 | 每行一个 `checker`，右侧固定宽用时 | 待办、自查 | 保持一行 | 「学习手记」 |
| 22 | 表格 | 顶层用 `table`；容器里只能用 markdown 表格 | 明细 | 按列宽 | 官方 + Skill |
| 23 | 通栏主按钮 | `button` `width: fill`，左右 20px | 主行动 | 不变 | Skill 规则 |
| 24 | 流式换行 | `flex_mode: flow`，列自动换行 | 标签云 | 换行 | 官方（Skill 少用） |

讲解时可以用一句话串起来：**分栏决定横向，容器决定分层，折叠决定默认可见，图表补足图形。**

## 5. 主题与配色

- **自定义颜色就是主题的全部**。「学习手记」用 13 个 token 定义了暖灰底、白卡、浅灰块、三种黄色便签、正文色、辅助色、成功绿、提醒红、分隔线色，每个都配了暗色值。换主题时只改这 13 个值，结构不动。
- **暗色要单独设计**。暗色值不是浅色取反：例如便签黄的暗色值是深橄榄色（`#5B5026`），而不是更亮的黄。
- **三套主题各有固定 token 命名**：现代极简用 `mm_*`，自由视觉用 `wb_<配色名>_*`，图标底座用 `*_icon_surface` 和 `*_icon_border`，并要求底座浅色在暗色模式下也不变。
- **镭射效果**：交互容器和按钮可用 `laser`，这是 JSON 2.0 里唯一接近渐变的内置效果。

## 6. 如何稳定输出主题卡片

### 6.1 稳定来自五道关

```
提示词（内容、结构、主题、素材）
  → Skill 路由（场景结构 + 主题文件）
    → validate_card.ts（79 条规则 + schema）
      → compile_card_for_lark_send.mjs（命名 token → cus-N）
        → 真实客户端看 PC、手机、暗色
```

前三关由 AI 和脚本完成，后两关必须做：**不编译直接发送，自定义颜色会失效；不看真实渲染，暗色和手机问题发现不了。**

### 6.2 提示词四要素

| 要素 | 写什么 | 例子 |
| :--- | :--- | :--- |
| 内容事实 | 全部真实数据、人、时间、结论 | “答对 17 题，复习 4 题，课程进度 17／25 节” |
| 结构意图 | 版式关系，最好直接用第 4 节的布局名 | “宽版，三列便当盒；左列今日结果，中列笔记和日程，右列汇总” |
| 风格点名 | 主题名、子风格或配色名 | “用 Soft Editorial 配色” |
| 素材 | 图片文件、链接、人员 ID | “海报图：poster.png；按钮链接：https://…” |

缺哪一项，Skill 就按默认处理：没点名主题就用业务基线；没给链接就不出按钮；没给图片就不出图。

### 6.3 修改时怎么说

本仓库的还原度实验（[restoration-report.md](restoration-report.md)）验证了以下说法最有效：

1. **直接给 token 和数值**：“价格用自定义字号 ct_big，标题用 ct_xl，说明文字用 notation 加 section_muted”。
2. **放大要给上限**：“数值用 ct_big，不超过 ct_big”。实测改坏的卡都是字号放得过大。
3. **颜色给浅色和暗色两个值**：“新增 card_dark，浅色和暗色都用 #171717”。
4. **结构用几行几列加每格内容**：“排成两行两列，每格是圆角 16px、padding 12px 的容器”。
5. **按钮外观用容器模拟时写明保留原链接**。
6. **先删后加**：原稿没有标题时，先说“删除开头的图标标题”。
7. **做不到的给替代**：“渐变做不到，改用主色纯色”。
8. **一轮 3～4 条**。

### 6.4 复用模板：L4 卡片的稳定做法

逐像素调好的模板，最稳的用法是**锁住结构和 token，只换内容**：

> 以 学习手记.json 为模板。保留 `config.style` 的全部颜色和字号、全部容器和分栏结构、所有 `element_id`。只替换文字和数字：……（新数据）。没有新图片的位置保留原结构但删除 `img`，不要编造 `img_key`。输出后列出与模板的差异，只允许出现文字和数字变化。

配合两条检查：

- **结构差异检查**：去掉文字后对比新旧 JSON 的树结构，应完全一致。
- **素材检查**：`img_key` 必须来自当前发送机器人上传的图片；人员 ID 必须真实。

### 6.5 发送前检查清单

1. `config.summary.content` 已写，8～60 字。
2. 所有数字都能在原材料里找到。
3. 按钮都有真实链接或回调；没有链接就不出按钮。
4. 图片 `img_key` 来自当前机器人；没有就不出图。
5. 三列及以上分栏是 `stretch`。
6. 自定义颜色都有浅色和暗色两个值；图表画布随明暗切换。
7. 所有 margin 在 -99～99px 之间（校验器不查，超出时服务端报 230099）。
8. 选择类组件带 `behaviors`。
9. 运行 `validate_card.ts` 通过。
10. 运行 `compile_card_for_lark_send.mjs`，发送编译后的文件。
11. 在 PC、手机、暗色三种情况下看过真实效果。
12. 交互有效期 14 天（JSON 2.0），过期后按钮和选择器不可用。

### 6.6 常见失败与处理

| 现象 | 原因 | 处理 |
| :--- | :--- | :--- |
| 服务端报 230099 margin invalid | margin 超过 ±99px | 改到 96px 以内 |
| 自定义颜色不生效 | 没编译就发送 | 先运行编译脚本，发送 `card.send.json` |
| 报 invalid image keys | `img_key` 来自别的应用，或是占位值 | 用当前机器人上传图片换 key，或删除图片 |
| 校验报缺少 `behaviors` | 下拉、日期选择器没写行为 | 加 `callback` 行为 |
| 校验报 `verticalBarContentSeparator` | 文案用了 `｜` 分隔 | 改用“·”或“：” |
| 校验报 `spacingGrid` | padding 用了 3px、6px 等 | 改成网格值 |
| 校验报 `mobileColumnStack` | 三列没写 stretch | 补 `flex_mode: stretch` |
| 小节标题颜色被改 | 修改时动了 `section_muted` | 提示词里写“不要改 section_muted” |
| 暗色下出现浅色块 | 图表画布或面板写死浅色 | 改用成对的自定义颜色 |
| 低版本客户端只显示标题 | JSON 2.0 需要飞书 7.20 及以上 | 提醒升级 |

### 6.7 实测结果

- **还原度**：50 张 Pinterest 卡片 UI，两轮自然语言修改，GPT 评分 2.68 → 3.16，Claude 独立复评 2.71 → 3.19。层级提升最大（+1.10）。
- **最适合**：招聘、任务看板、价格方案、数据看板、优惠积分（第二轮 3.2～3.6）。
- **最不适合**：以照片和头像为主的商品、个人资料、课程（2.6～2.75），主要因为实验没有上传图片。
- **校验器拦得住**版式和结构类错误，**拦不住**素材真假（假 `img_key`、图片 URL）和 margin 范围，见 [prompt-guide.md 第 8 节](prompt-guide.md#8-校验器能拦什么拦不住什么2026-12-12-实测)。

## 7. 局限与绕法

| 想要 | 飞书卡片的情况 | 绕法 |
| :--- | :--- | :--- |
| 图片 | 需要先上传拿 `img_key`，且只能在同一应用的消息里显示 | 用发送机器人上传；没有就用色块或文字 |
| 进度条、环形图 | 没有专门组件 | `linearProgress`、`circularProgress` 图表 |
| 竖分隔线 | 没有竖向 `hr` | 1px 宽的有底色空列 |
| 阴影、渐变 | 不支持（`laser` 除外） | 用底色差和边框分层 |
| 绝对定位、重叠 | 只有流式布局 | 负 margin 小幅收紧；不要叠图文 |
| 自定义字体 | 不支持 | 用字号、粗细、颜色建层级 |
| 一行超过 3 列 | 官方可以，Skill 限制 | 分栏嵌分栏（布局 7）或 `flow` |
| 很长的卡片 | 每张最多 200 个组件；建议最多 5 个图表 | 拆成多张卡或用折叠 |
| 卡片体积 | 流式更新文本有 30KB 上限（按官方错误码说明） | 精简重复结构 |
| 交互有效期 | 14 天 | 长期入口用链接 |

## 8. 演示素材：能力探针卡

[samples/capability-probe.card.json](../samples/capability-probe.card.json) 是一张专为本手册做的探针卡，覆盖模板没用到的能力：环形进度、条形进度、文字标签、数字角标、本地时间、带图标链接、飞书表情、三种按钮样式、原生表格、下拉选择、日期选择、勾选器、折叠面板。JSON 已入库，可以自己跑校验器复核。维护者报告它已发送成功（code 0，无公开记录），桌面端浅色渲染如下。**两处图表的画布写死了浅色 `#F5F6F7`，和第 1.4 节是同一个风险，暗色下的效果未验证。**讲到第 3、4 节时可以现场发送，逐块对照。

![能力探针卡在飞书桌面端的真实渲染](images/handbook/capability-probe-pc-light.png)

维护者在桌面端浅色下观察到（手机端和暗色未看）：

- 环形和条形进度都能用图表画出来，中心文字和圆角正常。
- 未编译的自定义字号名 `ct_xl` 也被服务端接受并按 xxx-large 显示（编译脚本目前只转换颜色 token）。
- `laser` 按钮显示为蓝紫到粉色的渐变。
- 表格的数字列默认右对齐，选项列显示为彩色标签。
- 下拉选择和日期选择不放表单也能显示，但必须带 `behaviors`。

## 9. 宣讲安排（40 分钟）

| 分钟 | 内容 | 用到的素材 |
| :--- | :--- | :--- |
| 0–5 | 先看「学习手记」：猜猜哪些是图片，哪些是组件拼出来的 | 第 1.1 节结构图、真实截图 |
| 5–12 | 拆解 10 个技巧和 5 级自定义 | 第 1.3、1.5 节 |
| 12–18 | Skill 能做什么：场景路由和三套主题 | 第 2 节 |
| 18–25 | 组件和布局：发探针卡，对照第 4 节布局清单 | 探针卡、第 3、4 节 |
| 25–35 | 稳定输出：五道关、提示词四要素、复用模板的说法，现场改一处 | 第 6 节、还原度实验数据 |
| 35–40 | 局限与绕法，答疑 | 第 7 节 |

更完整的实操课版本见 [outline.md](outline.md) 和 [rehearsal.md](rehearsal.md)。

## 10. 素材清单与验证状态

| 素材 | 用途 | 状态 |
| :--- | :--- | :--- |
| 「学习手记」模板 JSON | 第 1 节拆解 | 已统计；校验通过、发送 code 0 为**维护者报告**（2026-12-15，无公开记录）。模板含其他应用的图片 key 和示例人员 ID，**未放入仓库**，读者无法复跑 |
| 「学习手记」截图 | 第 1 节 | PC 浅色**已拍**（`docs/images/handbook/`）；**手机和暗色待补**，用于验证第 1.4 节的图表画布风险 |
| 能力探针卡 | 第 3、4、8 节 | 已入库，校验**可复核**；发送 code 0 为维护者报告；PC 浅色截图已拍；手机和暗色待补，图表画布写死浅色，暗色风险同第 1.4 节 |
| 官方文档事实 | 第 3 节取值范围、组件表 | 2026-12-15 抓取，链接见附录 C。卡片体积上限页未读到，采用 ui-catalog 已引用的 30KB 说明 |
| Skill 规则与校验器 | 第 2、3.4 节 | 读自当前安装副本；校验器含 79 条规则 |
| 还原度实验 | 第 6.3、6.7 节 | 见 [restoration-report.md](restoration-report.md) |

## 附录 A：速查枚举

| 项目 | 取值 |
| :--- | :--- |
| `flex_mode` | none、stretch、flow、bisect、trisect |
| 列宽 `width` | auto、weighted、16～600px |
| 交互容器宽 | fill、auto、16～999px |
| 字号 | heading-0～4、heading、normal、notation、xxxx-large、xxx-large、xx-large、x-large、large、medium、small、x-small |
| 按钮类型（Skill schema） | default、primary、danger、link、laser、primary_filled、danger_filled、primary_text、danger_text、text |
| 按钮尺寸 | tiny、small、medium、large |
| 图表类型 | line、area、bar（含横向）、pie（含环图）、common 组合、funnel、scatter、radar、linearProgress、circularProgress、wordCloud |
| 图表宽高比（官方） | 1:1、2:1、4:3、16:9；也可直接写高度 1～999px |
| 卡片宽度 | default、compact、fill |

## 附录 B：提示词模板

**业务通知（L1）**

> 用 create-theme-card 做一张通知卡，不点名主题。内容：……（全部事实）。第一眼要看到：……。细节折叠：……。按钮：「查看详情」链接 https://…。只输出 JSON 并校验，不发送。

**仪表盘（L2）**

> 用仪表盘风格的经营汇报型。核心判断：……。指标分两组：规模（新增 1,280，环比 +12%；活跃 8,640，环比 +3%），服务（工单 312 件，平均响应 2.4 小时）。口径：环比＝与上一周期相比。洞察和行动各两条：……。

**自由视觉（L3）**

> 用 custom-visual 的 Soft Editorial 配色，做个人介绍卡。首屏：姓名和一句定位。下面三块：能力标签、代表作品、联系偏好。不要列表，用分区和标签。图片：avatar.png。

**便当盒（L4 首次）**

> 宽版卡片，整卡暖灰底，三列便当盒。左列：今日结果卡（一句问句 + 统计块：答对、复习，右侧百分比）。中列：笔记便签两张、日历块（日期 │ 竖线 │ 事件）、本周计划勾选清单。右列：一行四格数字、课程进度（68% 大字 + 每日时长柱图，突出峰值）、随堂测验（折叠答案 + 黑底开始按钮）。每个颜色给浅色和暗色两个值。

**模板复用（L4 之后）**：见第 6.4 节。

## 附录 C：来源

- 卡片 JSON 2.0 结构：<https://open.feishu.cn/document/feishu-cards/card-json-v2-structure>
- 组件总览：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/component-json-v2-overview>
- 分栏：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/containers/column-set>
- 交互容器：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/containers/interactive-container>
- 折叠面板：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/containers/collapsible-panel>
- 富文本：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/rich-text>
- 图表：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/chart>
- 标题：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/title>
- 颜色枚举：<https://open.feishu.cn/document/uAjLw4CM/ukzMukzMukzM/feishu-cards/enumerations-for-fields-related-to-color>
- JSON 2.0 不兼容变更：<https://open.feishu.cn/document/feishu-cards/card-json-v2-breaking-changes-release-notes>
- 本仓库：[ui-catalog.md](ui-catalog.md)、[prompt-guide.md](prompt-guide.md)、[restoration-report.md](restoration-report.md)
