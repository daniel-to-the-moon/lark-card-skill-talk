# T10 Grok · cobalt-syllabus 行动轨迹

轨迹为事后整理。本会话不能导出原始模型内部日志，下表按实际发生顺序回填时间、命令和文件。失败和返工都保留。

## 运行环境

| 项目 | 值 |
| :--- | :--- |
| 模型 | Grok 4.7 |
| 运行环境 | Linux 云端代理，Node v22.24.0，Python 3.12.3 |
| 仓库分支 | `cursor/t10-grok-cobalt-syllabus-5941`，基于当时 `origin/main`（`4d5e553`） |
| Skill 包 | `create-theme-card-templates-20261221` |
| Skill 包 SHA-256 前 12 位 | `a0f2f594da18` |
| Skill 包完整 SHA-256 | `a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608` |
| 模板来源提交 | `f4109e584906e4a91e3cc37c87ba1f741e486462` |
| 未使用的旧固定提交 | `6555602` |
| 工作目录 | 会话目录中放入包内 `templates/` 与 `docs/`，使提示词相对路径 `templates/board-themes-30/cobalt-syllabus.json` 可直接读取 |
| Skill 安装 | 将包内 `create-theme-card/` 安装到本会话 Skill 目录，并保留同内容副本 |

模板口径：issue 正文仍把 `templates/board-themes-30` 固定在 `6555602`。维护者随后要求提交当前 main 的最新模板包，并在包公布后要求继续。本轮使用包内版本，来源提交 `f4109e584906e4a91e3cc37c87ba1f741e486462`，即 PR #47 之后、By subject 已改成分栏拼表的模板。没有改用 `6555602`。包内 `cobalt-syllabus.json` 与 `f4109e5` 的同名文件 SHA-256 一致，与 `6555602` 不一致。

授权依据是本轮任务：使用候选包 `create-theme-card-templates-20261221` 和包内 `f4109e5` 模板。本记录不能代表基线提交 `6555602`。下面的校验通过、失败计数和卡片结论都只适用于该候选包，不计入基线验证或基线计分。

中途没有追加提示词。生成阶段只使用下面这份原文，仅把主题换成 `cobalt-syllabus`。

## 实际提示词全文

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

实际执行时，`<主题 id>` 已替换为 `cobalt-syllabus`，对应读取：

- `templates/board-themes-30/cobalt-syllabus.json`
- `templates/board-themes-30/themes.json` 中 `cobalt-syllabus` 的颜色和圆角：大模块 24、条目和封面 16、小按钮和图标位 12、24px 小图 8

## 校验与人工介入

分开计数，避免把预览失败算进校验失败：

- 校验失败次数：0。
- 校验通过次数分开计：原模板预检通过 1 次（第 10 步），不计入交付卡片，当时没有写入 `validate.log`。生成后的交付卡片通过 2 次（第 12、14 步），原始输出在 `validate.log`。若把预检和交付合计，校验器一共通过 3 次。这只是候选包校验器结果。
- 预览失败次数：2。第 13 步官方 `@lark/card-preview@0.0.6` 404；第 15 步第一次离线预览把 Markdown 标签原样画出。第 16 步第二次离线预览成功，但仍不是飞书截图。
- 真机验证：未执行。飞书电脑端、手机端、暗色都没测。
- 人工介入次数：0。开跑指令已包含在本轮任务里，生成过程中没有再追加人工改卡。

返工 1 次，发生在第一次校验通过之后：第一次卡片把「下周要做」放在中栏，移动端按列堆叠时会先看到下周事项、再看到右栏数据。返工把中栏图标行改回本周峰值/空白数据，去掉重复的「周四至周日」，并把「下周计划」移到右栏末尾。`card.first.json` 保持第一次写出的内容，之后没有改。

## 行动表

| 序号 | 时间 | 动作 | 工具或命令 | 读写的文件 | 结果 | 接下来为什么这样做 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 2026-12-21T13:19:29Z | 查看仓库状态，确认本地还没有新包 | `git status`、`git log`、列出 `candidates/` | 仓库工作树 | 本地 `main` 停在 `f4109e5`，`candidates/` 只有 2026-12-14 旧包 | 任务引用的新包不在本地，需要先取远程最新 `main` |
| 2 | 2026-12-21T13:19:40Z | 读取 issue #46 正文和维护者评论 | GitHub issue / comments 读取 | issue #46 | 正文已改为可以开跑，并写明包哈希与 `f4109e5` 模板 | 先核对开跑条件，再下载包 |
| 3 | 2026-12-21T13:19:40Z | 拉取 `origin/main` 并取出共用包 | `git fetch origin main`，取出 `candidates/2026-12-21-create-theme-card/` | 远程 `main` 上的 zip 与 README | 包已到位 | 开跑前必须核对 SHA-256 |
| 4 | 2026-12-21T13:19:40Z | 核对包哈希 | `sha256sum candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip` | 共用 zip | 实测 `a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608`，与要求一致 | 哈希一致，可以解压使用 |
| 5 | 2026-12-21T13:19:44Z | 从 `origin/main` 建工作分支并解压包 | `git checkout -B cursor/t10-grok-cobalt-syllabus-5941 origin/main`，`unzip` | zip；解压目录 | 解压出 `create-theme-card/`、`templates/board-themes-30/`、`themes.json`、`cobalt-syllabus.json` | 后续只使用包内 Skill 和本主题模板 |
| 6 | 2026-12-21T13:19:48Z | 确认模板来源，不改用旧提交 | 比较包内模板与 `f4109e5`、`6555602` 的文件哈希 | 包内 `cobalt-syllabus.json`、`themes.json` | 包内模板与 `f4109e5` 一致，与 `6555602` 不同 | 按维护者本轮口径使用包内 `f4109e5` 模板 |
| 7 | 2026-12-21T13:19:48Z | 阅读包内 Skill 与内容规范 | 读取 `SKILL.md`、`references/content.md`、`references/beauty-review.md`、`PACKAGE.md` | 包内 Skill 文件 | 明确校验命令、占位符规则和预览命令 | 生成前先按 Skill 工作流准备 |
| 8 | 2026-12-21T13:20:00Z | 读取本主题模板和 `themes.json` | 解析 JSON 结构、颜色 token、圆角、图表和占位符 | `templates/board-themes-30/cobalt-syllabus.json`、`themes.json` | 主题为钴蓝配色，圆角 24/16/12/8，含封面和 4 个配图占位符 | 生成时沿用配色、圆角、封面和配图，并替换英文示例 |
| 9 | 2026-12-21T13:20:16Z | 准备工作目录并安装 Skill | 复制包内 `templates/`、`docs/` 到会话工作目录；安装 `create-theme-card` | 会话工作目录、Skill 目录 | 提示词相对路径可读取 | 满足「把包内 templates/ 放到会话工作目录下」 |
| 10 | 2026-12-21T13:20:39Z | 用包内校验器检查原模板 | `npm exec --yes --package=tsx -- tsx .skills/create-theme-card/scripts/validate_card.ts templates/board-themes-30/cobalt-syllabus.json` | 原模板 JSON | 通过：有效的 card 互动卡片 JSON | 确认模板本身可过校验，再改写成周报 |
| 11 | 2026-12-21T13:21:25Z | 按提示词写出第一张卡片并立刻冻结 | 读取模板后替换文案、图表数据和摘要，写出 JSON | 会话 `card.json`；`evidence/t10-theme-cards/grok/cobalt-syllabus/card.first.json` | 第一次卡片写出。数字含 240、+20%、72%、还剩 7 节、80%。图片和人员占位符保留 | 第一次写出后不再改 `card.first.json`，接着跑校验器 |
| 12 | 2026-12-21T13:21:29Z | 第一次校验 | `npm exec --yes --package=tsx -- tsx .skills/create-theme-card/scripts/validate_card.ts card.json` | 第一次 `card.json`；`validate.log` | 通过：有效的 card 互动卡片 JSON。退出码 0 | 校验已通过，但还要看阅读顺序和预览 |
| 13 | 2026-12-21T13:21:47Z | 尝试 Skill 指定的官方预览和图片上传 | `npx -y @lark/card-preview@0.0.6` | 无成功产物 | 失败：公共 npm 返回 404，找不到 `@lark/card-preview@0.0.6` | 官方预览不可用，改为离线预览，并标明待飞书实拍 |
| 14 | 2026-12-21T13:22:13Z | 返工最终卡片并第二次校验 | 调整阅读顺序后再次运行同一校验命令 | 会话 `card.json`；`evidence/.../card.json`；`validate.log` | 通过：有效的 card 互动卡片 JSON。退出码 0。`card.first.json` 未改 | 最终卡片已通过，开始做离线预览 |
| 15 | 2026-12-21T13:22:33Z | 第一次离线预览截图 | 自写 HTML 近似渲染后用 headless Chrome 截图 | `screenshots/offline-preview.png` | 失败：Markdown `<font>` 被原样画出，不能当验收图 | 修正渲染后再截 |
| 16 | 2026-12-21T13:24:36Z | 重做离线预览并截图 | 修正 HTML 渲染，Chrome 截取 PC 浅色近似图 | `screenshots/offline-preview.png` | 得到离线预览。图上标明「离线预览（非飞书客户端）· 待飞书实拍」 | 没有飞书实拍条件，按任务提交离线预览 |
| 17 | 2026-12-21T13:25:20Z | 核对数字、英文残留、占位符和第一次/最终差异 | 解析两份 JSON | `card.first.json`、`card.json` | 两份都含 240 / +20% / 72% / 还剩 7 / 80%；可见文案无英文示例残留；占位符仍在；第一次与最终不同 | 可以写轨迹和说明并提交 |
| 18 | 2026-12-21T14:12:57Z | 复查飞书实拍和官方预览是否已可用 | 检查 Feishu 连接、`lark-cli`、`npm view @lark/card-preview@0.0.6` | 无新截图 | Feishu 仍未授权，公共 npm 仍找不到官方预览包 | 无法补做目标端实测，改为把本卡明确标成未验证样例 |
| 19 | 2026-12-21T14:13:20Z | 按审查意见补强未验证标记 | 更新 README 和本轨迹 | `README-cobalt-syllabus.md`、`trace.md` | 写明校验通过和离线预览不能证明飞书真实渲染，本卡不纳入真实效果结论 | 卡片 JSON 和第一次卡片保持不变 |
| 20 | 2026-12-21T14:22:10Z | 直接解析两份完整卡片 JSON | 统计占位符、英文残留、数字和可见文本顺序 | `card.first.json`、`card.json` | 两份都保留图片和人员占位符；最终卡片「本周结论」在前、「下周计划」在后 | 审查页差异被截断，需要留下不依赖截断差异的核对记录 |
| 21 | 2026-12-21T14:22:10Z | 拆开失败计数并写明候选包适用范围 | 更新 README 和本轨迹 | `README-cobalt-syllabus.md`、`trace.md` | 校验失败 0、预览失败 2、真机未执行；写明本记录不能代表 `6555602` 基线 | 卡片 JSON 保持不变 |
| 22 | 2026-12-21T14:28:20Z | 把原模板预检和交付卡片校验分开计数 | 更新 README 和本轨迹 | `README-cobalt-syllabus.md`、`trace.md` | 写明预检通过 1 次、交付卡片通过 2 次、合计 3 次；`validate.log` 只收交付卡片的 2 次 | 卡片 JSON 保持不变 |

## 计算口径

只使用提示词给出的数据：

- 240 − 200 = 40 分钟，40 / 200 = 20%
- 42 + 35 + 50 + 28 + 61 + 0 + 24 = 240
- 18 / 25 = 72%，25 − 18 = 7 节
- 16 / 20 = 80%，20 − 16 = 4 道错题
- 周一至周三 127 分钟，周四至周日 113 分钟
- 周五 61 分钟为本周最高，周六 0 分钟

没有补充科目分数、日期、地点、目标时长或人员姓名。

## 截图说明

`screenshots/offline-preview.png` 是离线预览，不是飞书截图。待飞书实拍。本环境没有可用的飞书发送与实拍条件：Feishu 连接未授权，官方 `@lark/card-preview@0.0.6` 也无法从公共 npm 安装。

本卡是未验证样例。校验器通过和离线预览都不能证明飞书真实渲染、阅读顺序或人员/图片组件可用，因此不纳入真实效果结论。飞书实拍仍待维护者安排。

## 独立核对记录

完整 JSON 以仓库中的 `card.first.json` 和 `card.json` 为准。2026-12-21T14:22:10Z 直接解析结果：

- 两份卡片都保留 `POSTER_cobalt-syllabus`、四个 `ICON_cobalt-syllabus_*`，以及 `BIND_REQUIRED_member_1` 到 `_3`。
- 两份可见文案都没有模板英文示例残留。
- 两份都含 240、+20%、72%、80%、还剩、7。
- 第一次卡片先出现「本周结论」，但中栏仍有「下周要做」。
- 最终卡片先出现「本周结论」，「下周计划」位于可见文本末段，不再出现「下周要做」。

这些核对只覆盖 JSON 内容和离线结构，不覆盖飞书真实渲染。
