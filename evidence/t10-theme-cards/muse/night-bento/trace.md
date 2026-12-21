# T10 trace — Muse / night-bento

- 模型：Muse Spark（Muse）
- 运行环境：Linux 虚拟机，Node v24.22.1；每张卡一个全新会话，不带此前上下文
- Skill 包：`create-theme-card-templates-20261221`，SHA-256 前 12 位 `a0f2f594da18`（完整值见 #46 正文）
- 主题模板：包内 `templates/board-themes-30/night-bento.json`（来自提交 `f4109e5`），协调方把包内 `templates/`、`docs/` 与 Skill 放进本会话工作目录，提示词相对路径以工作目录为根
- 轨迹为事后整理：协调方汇总生成会话的 `trace-notes.md` 原文（仅把本机路径替换为 `<session-workdir>`），并在文末补协调方步骤
- 人工介入：协调方做环境准备与汇总；生成会话无中途追加提示词；维护者 2026-12-21 裁定 swiss-lime 英文残留原样保留作轨迹证据（见 README），三卡均未因此改动
- 校验失败次数：1 次（原始输出见 `validate.log`，本机路径已替换为 `<session-workdir>` / `<home>`）

## 实际发出的提示词全文

```text
请使用已安装的飞书卡片 Skill，生成一张中文学习周报卡片，只用下面的数据。

主题：加载 templates/board-themes-30/night-bento.json 作为主题模板，并读取 themes.json 里该主题的颜色和圆角。沿用它的配色、圆角、封面和配图；模板里的英文示例内容全部换掉，放不下或用不上的模块可以删除。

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

# Trace notes — night-bento 学习周报卡

- 2026-12-21T13:40:17.358248+00:00 读取任务说明后，先读 `skill/create-theme-card/SKILL.md` 全文、`docs/markdown-theme-limits.md`、`templates/board-themes-30/README.md`、`templates/board-themes-30/night-bento.json`、`templates/board-themes-30/themes.json` 中 night-bento 条目，以及 Skill 的 `references/content.md`、`references/schema/chart.md`、`references/beauty-review.md`。未读其他主题目录，未上 GitHub，未发送。
- 2026-12-21T13:40:17.358248+00:00 主题核对：night-bento 圆角 module/item/small/tiny = {'module': 20, 'item': 14, 'small': 10, 'tiny': 6}；颜色 token 与模板 config.style.color 对应（cus-0 画布 #0C0C0F、cus-1 卡面 #17171C、cus-2 内层 #212128、cus-3 次要字 #A3A4AE、cus-4 主字 #F4F4F6、cus-8 高亮黄 #F6EB94、cus-10 答对绿 #9BE3B4、cus-11 需复习橙 #FF8A65、图表主色 s #7CCDF5）。沿用模板 config 的颜色与字号 token，只换 summary。
- 2026-12-21T13:40:17.358248+00:00 数据计算：每日 42+35+50+28+61+0+24=240，与本周总时长一致；240-200=40，40/200=20%；课程 18/25=72%，还剩 7 节；练习 16/20=80%，错 4 题；下周第 19～21 节共 3 节。未补充给定数据之外的信息。
- 2026-12-21T13:40:17.358248+00:00 结构决定：结论先行（封面与结论同排，移动端结论在前），再给三项指标、每日时长图表与逐日数值，最后下周两项行动。删除模板中与数据无关的笔记/日程/引言/科目等英文示例模块；保留 POSTER、四个 ICON 与 person_list 的 BIND_REQUIRED 占位符原样，不替换、不真实发送。所有可见文字写固定主题字色，避免暗色下默认字色落在固定底色上不可读（docs/markdown-theme-limits.md 第 3/6/9 条）；不用 Markdown 表格（第 4/5 条）。
- 2026-12-21T13:40:17.360254+00:00 写出首版 `out/card.first.json`（36356 字节），此后不再修改该文件。接下来在 Skill 目录运行校验器校验首版。
- 2026-12-21T13:40:20+00:00 运行校验器校验 `out/card.first.json`，命令、原始输出与退出码已追加到 `out/validate.log`。
- 2026-12-21T13:40:27.769316+00:00 首版校验失败（第 1 次失败，退出码 1）：5 处 `houseRule/columnSurfaceOwnership`，位于三项指标列与下周两行列。原因是我把展示型 interactive_container 放在 column 内承载背景/padding。读 `references/schema/layout/containers/column-set/index.md` 确认 column 只有 background_style 与 padding、没有 corner_radius。
- 2026-12-21T13:40:27.769316+00:00 修复写入 `out/card.json`（不改首版）：把这 5 列的背景与 padding 移到 column 自身、内容提升为 column 直接 elements（metrics[0] metric_minutes bg=cus-8 padding=16px 16px 16px 16px; metrics[1] metric_course bg=cus-1 padding=16px 16px 16px 16px; metrics[2] metric_practice bg=cus-5 padding=16px 16px 16px 16px; next_steps[0] next_review_row bg=cus-2 padding=8px 12px 8px 12px; next_steps[1] next_lessons_row bg=cus-2 padding=8px 12px 8px 12px）。代价是这 5 个分栏面失去 20px/14px 圆角（column 无圆角字段），其余模块圆角保留。接下来校验 `out/card.json`。
- 2026-12-21T13:40:35.309475+00:00 `out/card.json` 校验通过（退出码 0，输出「通过：有效的 card 互动卡片 JSON」）。随后按 beauty-review 自检发现练习指标进度图画布底色 #17171C 与所在 cus-5 面板 #2B2A44 不一致，改 chart_spec.background 为 #2B2A44 后重新校验。未生成预览图、未上传图片、未发送：任务环境说明要求保留占位符且只交付 out/ 下文件，占位符未替换时预览/发送会因图片 key 无效失败。
- 2026-12-21T13:40:40.421590+00:00 自检：可见文案无英文示例残留（仅 alt 中主题名 Night Bento，已改为中文「主题封面配图/主题配图」后重新校验）；带 tag 元素 73 个（上限 200 内）；summary 39 字；占位符 POSTER_night-bento、ICON_night-bento_megaphone/stats/progress/quiz、BIND_REQUIRED_member_1~3 全部原样保留；每行 font 标签闭合。
- 2026-12-21T13:40:41+00:00 最终校验 `out/card.json` 通过（退出码 0）。校验共运行 4 次：首版 1 次失败（5 处 columnSurfaceOwnership），修复后 3 次均通过（含两次自检微调后的复验）。交付文件齐备，未真实发送。


## 协调方汇总步骤（2026-12-21）

| 序号 | 时间 (UTC) | 动作 | 工具或命令 | 读写的文件 | 结果 | 接下来为什么这样做 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 13:38 | 核对新包 SHA-256 并解压 | `shasum -a 256` / `unzip` | 候选包 zip | 与公布值一致 | 三方同包是固定条件 |
| 2 | 13:38 | 三套指定模板预检 | 包内 `validate_card.ts` | 包内三套模板 JSON | 3/3 通过 | 确认模板本身可用 |
| 3 | 13:39 | 建三个独立工作目录并放入 templates/docs/Skill，开三个全新会话发提示词 | 文件复制 / 新会话 | 各会话工作目录 | 三会话独立生成 | 每张卡一个全新会话 |
| 4 | 13:40 | 三卡返回，只读解析验收 | Python 解析 card.json 与 validate.log | 三卡 out/ 文件 | 数字、占位符、校验结果均核对 | 交 PR 前核硬条件 |
| 5 | 13:57 后 | 维护者裁定英文残留原样保留；生成离线近似预览并组装提交目录 | Python 生成 SVG | `screenshots/offline-preview.svg`、本目录文件 | 预览明确标注非飞书截图 | 没有飞书实拍时按规则标「待飞书实拍」 |
