# T10 Grok · swiss-lime 行动轨迹

轨迹为事后整理。本会话不能导出原始模型内部日志，下面按实际工具调用和文件落盘时间重排。失败和返工保留。

## 环境

| 项目 | 值 |
| :--- | :--- |
| 模型 | Grok 4.7 |
| 运行环境 | Linux 云端会话；Node v22.24.0；Python 3.12.3 |
| 仓库起点 | 本地快照在 `f4109e5`；取包前 fetch 到 `origin/main` = `4d5e553`（含 PR #48 的共用包） |
| Skill 包 | `candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip` |
| 版本名 | `create-theme-card-templates-20261221` |
| SHA-256 前 12 位 | `a0f2f594da18` |
| SHA-256 全文核对 | `a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608`，与公布值一致 |
| 模板口径 | 使用包内 `templates/board-themes-30`，来源提交 `f4109e584906e4a91e3cc37c87ba1f741e486462`。这是 PR #47 之后、By subject 已改成分栏拼表的模板。issue 正文曾固定 `6555602`，本轮按维护者后续要求改用当前 main 最新模板包，没有改用 `6555602`。 |
| 工作目录 | 解压包后，把包内 `templates/` 和 `docs/` 放到会话工作目录，使提示词中的相对路径 `templates/board-themes-30/swiss-lime.json` 可直接读取。Skill 安装到会话 Skill 目录，目录名 `create-theme-card`。 |
| 飞书 | Feishu MCP 未授权；本机无 `lark-cli`。未发送卡片，无飞书实拍。 |

## 实际提示词全文

中途没有追加提示词。生成时使用的提示词如下，只把主题换成 `swiss-lime`：

```text
请使用已安装的飞书卡片 Skill，生成一张中文学习周报卡片，只用下面的数据。

主题：加载 templates/board-themes-30/<主题 id>.json 作为主题模板，并读取 themes.json 里该主题的颜色和圆角。沿用它的配色、圆角、封面和配图；模板里的英文示例内容全部换掉，放不下或用不上的模块可以删除。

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

实际加载路径：`templates/board-themes-30/swiss-lime.json`。

## 校验与人工介入

- 校验失败次数：0。第一次写出的 `card.first.json` 通过；最终 `card.json` 通过。原始输出见 `validate.log`。
- 人工介入次数：0。维护者要求继续任务发生在本会话开始之前，生成过程中没有人工改卡。
- 第一次卡片和最终卡片不同。最终版把左栏「本周结论」移到封面上方，把「每日学习」改成「每日学习摘录」，并把青柠底收束句改成「下周：复习错题 4 道；完成第 19～21 节。」`card.first.json` 写出后未再改。

## 计算口径

- 240 − 200 = 40 分钟，40 / 200 = 20%
- 18 / 25 = 72%，25 − 18 = 7 节
- 16 / 20 = 80%，20 − 16 = 4 道
- 42+35+50+28+61+0+24 = 240
- 未写入未提供的科目、日期、人员、考试、每日目标分钟

图片占位符保留：`POSTER_swiss-lime`、`ICON_swiss-lime_megaphone`、`ICON_swiss-lime_stats`、`ICON_swiss-lime_progress`、`ICON_swiss-lime_quiz`。数据未提供人员，已去掉人员组件，没有编造用户 ID。

## 时间顺序

| 序号 | 时间 | 动作 | 工具或命令 | 读写的文件 | 结果 | 接下来为什么这样做 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 2026-12-21T13:19:41Z | 查看仓库状态和当前提交 | `git status` / `git log` / `git rev-parse` | 仓库工作树 | 本地在 `main`=`f4109e5`，工作树干净 | 开跑前要确认包和模板口径 |
| 2 | 2026-12-21T13:19:41Z | 读取 issue #46 正文 | GitHub issue 读取 | issue #46 | 正文已写可以开跑，模板改为包内 `f4109e5` | 核对任务固定条件 |
| 3 | 2026-12-21T13:19:41Z | 在本地找共用包 | `ls candidates/2026-12-21-create-theme-card` | 本地 `candidates/` | 本地快照没有该目录 | 快照落后，需要 fetch 最新 main |
| 4 | 2026-12-21T13:19:50Z | 拉取最新 main 并核对 zip | `git fetch origin main`；`sha256sum` | `candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip` | 大小 5149118 字节；SHA-256 为 `a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608`，一致 | 哈希通过，可以解压 |
| 5 | 2026-12-21T13:19:50Z | 阅读包说明和 issue 评论中的开跑口径 | 读 `candidates/.../README.md`、issue 评论 | 包 README、issue #46 评论 | 维护者确认用包内模板，来源 `f4109e5`，不再用 `6555602` | 按该口径取模板 |
| 6 | 2026-12-21T13:19:58Z | 解压共用包 | `unzip` | zip → 解压目录 | 得到 `create-theme-card/`、`templates/board-themes-30/`、`docs/` | 准备安装 Skill 并读 swiss-lime |
| 7 | 2026-12-21T13:19:58Z | 读取包内 Skill、PACKAGE 说明、swiss-lime 模板和 themes.json | 读文件 | `SKILL.md`、`PACKAGE.md`、`swiss-lime.json`、`themes.json`、`content.md`、看板 README | swiss-lime 圆角全 0；主色 `#CBE417`；画布 `#F4F4F2`；模板含封面和 4 个图标占位符 | 按 Skill 工作流改模板，不另起一套视觉 |
| 8 | 2026-12-21T13:20:12Z | 检查飞书发送条件 | 查 Feishu MCP、`lark-cli` | 无凭证文件写入仓库 | MCP 需授权；无 CLI | 本轮只能离线预览，JSON 继续保留占位符 |
| 9 | 2026-12-21T13:20:36Z | 布置会话工作目录并安装 Skill | 复制包内 `templates/`、`docs/`、`create-theme-card/` | 会话工作目录下的 `templates/board-themes-30/swiss-lime.json` | 相对路径可读 | 提示词要求按该相对路径加载模板 |
| 10 | 2026-12-21T13:20:36Z | 用包内校验器检查原模板 | `npm exec --yes --package=tsx -- tsx scripts/validate_card.ts templates/board-themes-30/swiss-lime.json` | 包内 `swiss-lime.json` | 「通过：有效的 card 互动卡片 JSON」 | 确认模板本身可过校验，再改内容 |
| 11 | 2026-12-21T13:21:10Z | 第一次按错误路径改 By subject 表 | Python 改 JSON | 尚未写出卡片 | 失败：`KeyError: 'columns'`，因为表头在嵌套分栏里 | 返工：改为按原文案替换，避免写错路径 |
| 12 | 2026-12-21T13:21:28Z | 第一次写出卡片 | Python 读取模板并替换英文示例、更新图表数据、去掉人员组件 | 写出 `card.first.json` | 185 个元素；摘要 43 字；无 Marketing / Statistics / Sample data | 按提示词先校验再交付 |
| 13 | 2026-12-21T13:21:34Z | 校验第一次卡片 | `validate_card.ts card.first.json` | `card.first.json` | 通过，exit 0 | 进入预览 |
| 14 | 2026-12-21T13:21:41Z | 调用 Skill 约定的官方预览 | `npx -y @lark/card-preview@0.0.6` | `card.first.json` | 失败：npm 404，公共仓库没有该包 | Skill 要求如实记录，不把其它渲染说成官方预览 |
| 15 | 2026-12-21T13:22:10Z | 第一次离线预览 | 自写 HTML + Chrome headless 截图 | `card.first.json` → 预览图 | 截图生成，但 `<font>` 被转义，画面露出标签原文 | 返工预览渲染，不改卡片 JSON |
| 16 | 2026-12-21T13:32:44Z | 修好离线预览后再截第一次卡片 | 修正 Markdown 渲染后再次 Chrome 截图 | 第一次卡片预览 | 中文和配色可读；左栏仍是封面在结论上面 | 按「先看到本周结论」调整最终卡 |
| 17 | 2026-12-21T13:33:24Z | 第一次改最终卡时路径写错 | Python | 未写出 `card.json` | 失败：收束模块实际在中栏第 4 块，不是第 3 块 | 返工：按实际结构改 |
| 18 | 2026-12-21T13:33:31Z | 写出最终卡并校验 | Python 调整阅读顺序和两处文案；`validate_card.ts card.json` | `card.json` | 通过，exit 0 | 再做离线预览 |
| 19 | 2026-12-21T13:33:55Z | 离线预览最终卡 | HTML 渲染 + Chrome 截图 | `card.json` → `screenshots/offline-preview.png` | 左栏先见「本周结论」；数字可见 240、20%、72%、7、80% | 标明这是离线预览，待飞书实拍 |
| 20 | 2026-12-21T13:34:08Z | 复核数字、占位符、英文残留和圆角 | Python 扫描 JSON | `card.first.json`、`card.json` | 关键数字齐全；图片占位符保留；可见文案无模板英文示例；模块圆角 0，仅折叠面板按 Skill 保留 8px | 写入交付目录 |
| 21 | 2026-12-21T13:34:20Z | 整理交付文件 | 复制 JSON、校验日志、截图，并写本轨迹和 README | `evidence/t10-theme-cards/grok/swiss-lime/`、`README-swiss-lime.md` | 交付文件就位 | 开分支提交，不推 main |
| 22 | 2026-12-21T14:15:02Z | 按审查意见补第一次离线预览 | 用未改动的 `card.first.json` 重跑同一套离线 HTML 渲染和 Chrome 截图 | `card.first.json` → `screenshots/offline-preview-first.png` | 左栏仍是封面在「本周结论」上面。这张图是事后重出，不是 13:32 那张原图入库 | 让阅读顺序改动能被对照核验；飞书实拍仍然没有 |

## 预览说明

`screenshots/offline-preview.png` 和 `screenshots/offline-preview-first.png` 都是离线近似预览，不是飞书客户端截图。图上已标明「离线预览（非飞书客户端）· 待飞书实拍」。官方 `@lark/card-preview@0.0.6` 在本环境 404，未能生成官方预览图。

离线渲染方法：读取 Card JSON，把 `POSTER_swiss-lime` 和 `ICON_swiss-lime_*` 映射到包内 `templates/board-themes-30/art/` 对应 PNG，按卡片里的自定义色和分栏结构写成 HTML，再用 Chrome headless 截图。这只能近似看阅读顺序和文案，不能证明飞书实拍、跨端布局或占位符在飞书中可用。

对照：第一次预览左栏顺序是封面 → 本周结论；最终预览左栏顺序是本周结论 → 封面。这两点只在离线预览里核对过。
