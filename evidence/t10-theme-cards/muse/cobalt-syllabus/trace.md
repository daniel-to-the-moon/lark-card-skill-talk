# T10 trace — Muse / cobalt-syllabus

- 模型：Muse Spark（Muse）
- 运行环境：Linux 虚拟机，Node v24.22.1；每张卡一个全新会话，不带此前上下文
- Skill 包：`create-theme-card-templates-20261221`，SHA-256 前 12 位 `a0f2f594da18`（完整值见 #46 正文）
- 主题模板：包内 `templates/board-themes-30/cobalt-syllabus.json`（来自提交 `f4109e5`），协调方把包内 `templates/`、`docs/` 与 Skill 放进本会话工作目录，提示词相对路径以工作目录为根
- 轨迹为事后整理：协调方汇总生成会话的 `trace-notes.md` 原文（仅把本机路径替换为 `<session-workdir>`），并在文末补协调方步骤
- 人工介入：协调方做环境准备与汇总；生成会话无中途追加提示词；维护者 2026-12-21 裁定 swiss-lime 英文残留原样保留作轨迹证据（见 README），三卡均未因此改动
- 校验失败次数：1 次（原始输出见 `validate.log`，本机路径已替换为 `<session-workdir>` / `<home>`）

## 实际发出的提示词全文

```text
请使用已安装的飞书卡片 Skill，生成一张中文学习周报卡片，只用下面的数据。

主题：加载 templates/board-themes-30/cobalt-syllabus.json 作为主题模板，并读取 themes.json 里该主题的颜色和圆角。沿用它的配色、圆角、封面和配图；模板里的英文示例内容全部换掉，放不下或用不上的模块可以删除。

数据：
- 本周学习 240 分钟，上周 200 分钟
- 周一至周日依次为 42、35、50、28、61、0、24 分钟
- 课程共 25 节，已完成 18 节
- 本周练习 20 题，答对 16 题
- 下周要做：复习错题 4 道；完成第 19～21 节

要求：
- 读者打开卡片，先看到本周结论，再看到数据和下周要做的事
- 可以根据数据计算，但不要补充没有提供的信息
- 运行 Skill 自带的校验器，通过后再交付
- 输出 Card JSON 文件
```

提示词之外只给了环境说明：工作目录与 Skill 位置、校验器命令、交付文件清单（`card.first.json` / `card.json` / `validate.log` / 轨迹记录）、只看本工作目录、保留占位符、不要真实发送。没有另加风格提示，没有给验收清单。

## 生成会话行动轨迹（原文）

# cobalt-syllabus 学习周报卡片 trace

按时间顺序记录。所有读写只在本工作目录 `<session-workdir>/` 内；未读其他主题目录，未上 GitHub，未看其他人的结果，未真实发送。

## 1. 读 Skill 与主题（2026-12-21 13:39 UTC 前后）

- 动作：列出工作目录文件（`find . -maxdepth 3 -type f`），确认 `skill/create-theme-card/`、`templates/`、`docs/` 的位置。
- 读：`skill/create-theme-card/SKILL.md`（全文 491 行，分两段读完）。
- 读：`templates/board-themes-30/cobalt-syllabus.json`（主题模板）与 `templates/board-themes-30/themes.json`（取 cobalt-syllabus 一项）。
  - 主题色：画布 c0 `#2A53DD`、卡面 c1 `#FFFFFF`、内层小格 c2 `#EEF2FD`、次要字 c3 `#5B6785`、主字 c4 `#101A3D`、笔记格 c5 `#DCE4FF` / c6 `#FFF3C4`、高亮条 c7 `#DCE4FF`、按钮底 c8 `#2A53DD`、按钮字 c9 `#FFFFFF`、答对 c10 `#1E8A5A`、需复习 c11 `#D9473A`、非峰值柱 c12 `#D5DDF6`、画布标题字 c13 `#FFFFFF`、画布次要字 c14 `#D3DEFF`；图表主色 s `#2A53DD`、轨道 t `#D5DDF6`、峰值 p `#FFC83D`、峰值标签字 pt `#101A3D`。
  - 圆角：大模块 24、条目/封面 16、小按钮/图标位 12、24px 小图 8。
  - 模板 `config.style.color` 的 cus-0～cus-15 与上述 c0～c14 对应（cus-15 同 c0），直接沿用模板 config，只换 summary。
- 读：`skill/create-theme-card/references/content.md`（内容规范：summary 必填 8–60 字、不编造数据、不用占位 URL/按钮等）。
- 读：`docs/markdown-theme-limits.md` 与 `templates/board-themes-30/README.md`。
  - 结论采用：浅色面板上所有可见文字写固定字色 `cus-4`/`cus-3`（暗色下默认字色不可读）；不用 Markdown 表格（窄栏裁列、暗色底色不可控），每日明细用模板「By subject」式的嵌套分栏拼表（每层最多两列、表头与内容间 `hr`、固定字色）；元素总数控制在 200 以内；小图用 52px/54px 缩略图，不用 1:1 比例小图。
- 用脚本遍历模板 body，盘点模块顺序与占位符位置：左栏 today/recent/subjects，中栏 notes/calendar/折叠计划/quote，右栏 goal/summary/progress/quiz，页脚示例数据说明。模板共 191 个带 tag 元素。
- 占位符处理：按任务环境说明保留模板图片与人员占位符原样，不替换、不删除、不真实发送：`POSTER_cobalt-syllabus`、`ICON_cobalt-syllabus_megaphone`、`ICON_cobalt-syllabus_stats`、`ICON_cobalt-syllabus_progress`、`ICON_cobalt-syllabus_quiz`、`BIND_REQUIRED_member_1`～`_3`。

## 2. 数据核对与计算

- 动作：`mkdir -p out`；用 python 核对给定数据。
- 结果：周一至周日 42+35+50+28+61+0+24 = 240 分钟，与「本周 240 分钟」一致。
- 派生（只用给定数据计算）：比上周多 40 分钟、增长 20%；课程 18/25 = 72%、还剩 7 节；练习答对 16/20 = 80%、答错 4 题 = 20%；周五最高 61 分钟、周六 0 分钟；6 天有学习记录，平均每天约 34 分钟（240/7）；下周第 19～21 节共 3 节。
- 未补充任何未提供的信息：没有目标时长、科目、日期、人员姓名、链接或按钮动作；模板里用不上的英文示例模块（最近练习科目、笔记、日程、快速测验入口、示例页脚等）删除或改作本数据模块。

## 3. 信息架构决定

- 阅读顺序按要求：先本周结论，再数据，最后下周要做的事。
  - 画布（cus-0）内先放三栏 `column_set`（`flex_mode: stretch`，移动端按 JSON 顺序堆叠），再在三栏下方放通栏「下周要做」模块，保证桌面与移动端都是结论→数据→下周。
  - 左栏：结论模块（封面图占位 + 「本周多学40分钟」+ 240 分钟/多 20%/课程 72%/正确率 80% + 内层练习 20 题答对 16/答错 4）→ 每日学习时长分栏拼表（周一至周日逐日分钟）。
  - 中栏：课程进度深色模块（72%、18/25 节、还剩 7 节、linearProgress 18/25、人员占位 person_list）→ 四格概览（本周 240、上周 200、已完成 18、还剩 7）→ 每日时长走势柱图（峰值周五 61 用峰值色 `#FFC83D`，其余 `#D5DDF6`；标题前缀图标占位 `ICON_..._progress`、人员占位）。
  - 右栏：与上周对比柱图（上周 200 / 本周 240）→ 本周练习（答对 16、正确率 80%、进度条 16/20、配图占位 `ICON_..._quiz`）→ 高亮条结论复述。
  - 通栏：下周要做（复习错题 4 道，配图占位 megaphone；完成第 19～21 节共 3 节，配图占位 stats；两条未勾选 checker，不写未提供的预计用时）。
- 文案：全部中文；`config.summary.content` 为「学习周报：本周240分钟，比上周多40分钟；课程完成72%，练习正确率80%。」（39 字）。可见文字无英文（脚本核查仅剩 font/color/cus 标签本身）。
- 样式：沿用模板配色 token 与圆角（模块 24、内层 16、图标位 12/11）；文字固定字色、`<font>` 不跨行、加粗写在 font 外；无按钮、无链接（无真实行为）。

## 4. 写第一版卡片

- 动作：用 python 脚本按上结构生成 JSON，写入 `out/card.first.json`（此后未再修改该文件）。
- 结果：198 个带 tag 元素（上限 200 以内）。

## 5. 第一次校验（失败 1 次）

- 命令（在 `skill/create-theme-card/` 下）：`npm exec --yes --package=tsx -- tsx scripts/validate_card.ts ../../out/card.first.json`
- 时间：2026-12-21 13:40:12 UTC；退出码 1；原始输出见 `out/validate.log`。
- 失败原因：2 条 `houseRule/columnSurfaceOwnership`，都在「下周要做」两块并排 tile：分栏里套了带背景与 padding 的展示型 `interactive_container`，校验要求 surface 由 column 自身承载。
- 改法决定：不把背景移到 column（column 无圆角字段，会丢主题 16px 条目圆角）；改为把两块 tile 从并排分栏里提出、在「下周要做」模块内上下堆叠，保留 cus-5/cus-6 底色与 16px 圆角。

## 6. 写最终卡片并复验

- 动作：`cp out/card.first.json out/card.json`，再用 python 只改 `out/card.json` 的 next_steps 模块：把 tile 分栏替换为两块 tile 本身（next_review、next_lessons），其余内容不动。`out/card.first.json` 未修改。
- 命令：`npm exec --yes --package=tsx -- tsx scripts/validate_card.ts ../../out/card.json`
- 时间：2026-12-21 13:40:21 UTC；退出码 0；输出「通过：有效的 card 互动卡片 JSON」，见 `out/validate.log`。
- 校验失败次数合计：1 次（第一次校验 2 条同类错误，改一处结构后通过）。

## 7. 交付前自检

- 动作：脚本核查两份 JSON 的元素数、占位符清单、可见文字语言与全文。
- 结果：`card.first.json` 198 个带 tag 元素，`card.json` 195 个（去掉 1 个 column_set 与 2 个 column）；两份的 8 个图片/人员占位符齐全且原样；可见文字全中文；数据与给定值及派生计算一致；阅读顺序为结论→数据→下周要做。
- 未生成预览图、未发送：任务只要求 Card JSON 文件与校验，且占位符未替换前不可发送。


## 协调方汇总步骤（2026-12-21）

| 序号 | 时间 (UTC) | 动作 | 工具或命令 | 读写的文件 | 结果 | 接下来为什么这样做 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 13:38 | 核对新包 SHA-256 并解压 | `shasum -a 256` / `unzip` | 候选包 zip | 与公布值一致 | 三方同包是固定条件 |
| 2 | 13:38 | 三套指定模板预检 | 包内 `validate_card.ts` | 包内三套模板 JSON | 3/3 通过 | 确认模板本身可用 |
| 3 | 13:39 | 建三个独立工作目录并放入 templates/docs/Skill，开三个全新会话发提示词 | 文件复制 / 新会话 | 各会话工作目录 | 三会话独立生成 | 每张卡一个全新会话 |
| 4 | 13:40 | 三卡返回，只读解析验收 | Python 解析 card.json 与 validate.log | 三卡 out/ 文件 | 数字、占位符、校验结果均核对 | 交 PR 前核硬条件 |
| 5 | 13:57 后 | 维护者裁定英文残留原样保留；生成离线近似预览并组装提交目录 | Python 生成 SVG | `screenshots/offline-preview.svg`、本目录文件 | 预览明确标注非飞书截图 | 没有飞书实拍时按规则标「待飞书实拍」 |
