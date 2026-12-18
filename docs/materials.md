# 素材清单

按[大纲](outline.md)逐页列出要用的素材、文件位置、现在的状态和依据类型。依据类型的含义见[宣讲手册开头](handbook.md)：**可复核**（仓库里有文件，能自己跑）、**维护者报告**（做过但没有公开记录）、**按文档**（只读了官方文档）。

状态：✅ 已有　🟡 有替代，正式素材待做　⏭ 本次跳过（2026-12-16 维护者决定：真机验收和录屏本次跳过）　❌ 缺

## 逐页素材

| 页 | 素材 | 位置 | 状态 | 依据 |
| --- | --- | --- | --- | --- |
| 1 | 「学习手记」桌面端浅色截图 | [images/handbook/study-notes-pc-light.png](images/handbook/study-notes-pc-light.png) | ✅ | 维护者报告 |
| 1 | 模板结构统计（16 个交互容器、24 个分栏、8 层嵌套） | [手册 §1.2](handbook.md#12-用了哪些能力统计自模板-json) | ✅ | 维护者报告（模板 JSON 未入库） |
| 2 | 官方文档核对表（27 种组件、200 上限、2.0 声明、搭建工具缺 3 种） | [取证 §1](evidence-runs/2026-12-15.md#1-官方文档核对) | ✅ | 按文档，2026-12-15 核对 |
| 3 | 不用 Skill 与用 Skill 对照结果 | [取证 §2](evidence-runs/2026-12-15.md#2-不用-skill-与用-skill-对照)；卡片在 [evidence/2026-12-15/](../evidence/2026-12-15/) | ✅ | 可复核 |
| 3 | 两组卡片的飞书截图并排（N1/T1 与 S1/T1） | [取证 §5](evidence-runs/2026-12-15.md#5-补测t1-在飞书里的样子2026-12-16)；图在 [images/evidence-2026-12-15/](images/evidence-2026-12-15/) | ✅ 电脑浅色截图；手机暗色只有实拍照片，未入库 | 可复核（截图） |
| 4 | 录屏 01：发布消息 → 折叠复盘 | 分镜见 [recording.md](recording.md#01把发布消息做成折叠复盘卡) | ⏭ 录屏本次跳过，用替代：[release-review-fold.card.json](../samples/release-review-fold.card.json) 加[离线演示](components-demo.md) | — |
| 4 | CLI、Skill、人的分工 | [大纲「哪一步交给谁」](outline.md#哪一步交给谁) | ✅ | 按文档 |
| 5 | 周报四次校验 | `node tools/demo.mjs --step`，说明见 [demo.md](demo.md) | ✅ 需本机装有基线 Skill | 可复核 |
| 6 | 场景骨架表、三套主题表 | [手册 §2](handbook.md#2-skill-能生成什么样的卡片) | ✅ | 按文档 |
| 6 | 三套主题的灵感图（公开链接加分析，不含原图） | [inspiration.md](inspiration.md) | 🟡 12 条已打开核对，6 条 Dribbble 未看图；提示词还没真机出卡 | 公开网页，版权归原作者 |
| 7 | 能力探针卡截图 | [images/handbook/capability-probe-pc-light.png](images/handbook/capability-probe-pc-light.png) | ✅ | 维护者报告 |
| 7 | 能力探针卡 JSON | [samples/capability-probe.card.json](../samples/capability-probe.card.json) | ✅ 2026-12-15 复跑校验通过 | 可复核 |
| 7 | 24 种布局清单（讲 8 种） | [手册 §4](handbook.md#4-布局清单24-种可以点名的布局) | ✅ | 按文档 |
| 8 | 对话改稿三档表 | [功能宣讲稿 §2.4](feature-talk.md#24-哪些能在对话里改) | ✅ | 按文档加维护者报告 |
| 8 | 8 种改法实测 | [ui-catalog §8.2](ui-catalog.md#82-实测8-种常见修改说法2026-12-12) | ✅ | 维护者报告 |
| 8 | 「只改默认展开」四次运行都只改一个字段 | [取证 §2](evidence-runs/2026-12-15.md#2-不用-skill-与用-skill-对照) | ✅ | 可复核 |
| 9 | 录屏 03：图库只换第一栏 | 分镜见 [recording.md](recording.md#03整理图片库让-ai-选图再换图) | ⏭ 录屏本次跳过，用替代：[离线演示](components-demo.md)的两版图片对照 | — |
| 10 | 局限表 | [手册 §7](handbook.md#7-局限与绕法) | ✅ | 按文档 |
| 10 | 还原度实验（2.68 → 3.16） | [restoration-report.md](restoration-report.md) | ✅ 分差可用 `node tools/check-restoration.mjs` 复核 | 维护者报告 |
| 11 | 两种做法对比表 | [功能宣讲稿 §3.1](feature-talk.md#31-核心思路模型管内容模板管样子) | ✅ | 按文档 |
| 12 | 锁模板 3 次 vs 脚本 5 次 | [取证 §3](evidence-runs/2026-12-15.md#3-模板一致性锁模板让模型改-vs-脚本生成) | ✅ | 可复核 |
| 13 | 模板现场练习两组命令 | [templates/study-notes-card/references/practice.md](../templates/study-notes-card/references/practice.md) | ✅ 只需 Node 18 以上 | 可复核 |
| 14 | 维护清单、能保证 / 不能保证 | [功能宣讲稿 §3.3–3.4](feature-talk.md#33-维护模板的日常) | ✅ | 按文档 |
| 14 | 30 套主题总览图（第 4 轮）：一套结构、30 套配色、抽象封面、各自圆角 | [images/board-themes/overview-30-v4.jpg](images/board-themes/overview-30-v4.jpg)；讲法见[功能宣讲稿 §3.7](feature-talk.md#37-主题模板怎么迭代怎么调用) | ✅ 离线预览 | 可复核 |
| 14 | 飞书电脑端浅色截图：6 套主题合成一张，按圆角从小到大 | [feishu-pc-6-themes.jpg](images/board-themes/feishu-pc-6-themes.jpg)；讲法见[功能宣讲稿 §3.7](feature-talk.md#37-主题模板怎么迭代怎么调用) | ✅ 人员已遮；其余 24 套只看了离线预览；手机修正后没测，暗色模式没测 | 维护者报告（真机截图） |
| 14 | 组件优化案例：参考图拆成元素 → 对应飞书组件 → 截图找问题 → 修正前后对照（6 处组件 + 整卡对齐） | [case-components-before-after.png](images/board-themes/case-components-before-after.png)、[case-layout-before-after.jpg](images/board-themes/case-layout-before-after.jpg)；讲法见[功能宣讲稿 §3.8](feature-talk.md#38-案例积累素材优化组件) | ✅ 电脑端截图，人员已遮；参考图和用户手机照片不进仓库 | 维护者报告（真机截图） |
| 14 | 截图里的新发现：深色主题的人员姓名看不清 | [功能宣讲稿 §3.8](feature-talk.md#38-案例积累素材优化组件) | ⚠️ Velvet Night 截图确认，另 3 套按颜色算；模板没改 | 维护者报告 |
| 14 | 圆角语言对比：Swiss Lime 全直角 vs Butter Mission 大圆角 | [images/board-themes/detail-swiss-butter.png](images/board-themes/detail-swiss-butter.png) | ✅ 离线预览 | 可复核 |
| 14 | 30 套封面和图标位配图一览 | [images/board-themes/covers-30.jpg](images/board-themes/covers-30.jpg) | ✅ 原图在模板目录 `art/` 里 | 可复核 |
| 14 | 第 3 轮的总览图和放大图（手绘图标版换成自绘图标，中文内容） | [overview-30.jpg](images/board-themes/overview-30.jpg)、[detail-cobalt-night.png](images/board-themes/detail-cobalt-night.png) | ✅ 离线预览，留作对比 | 维护者报告 |
| 14 | 30 套模板 JSON、配图、颜色 token 和圆角表 | [templates/board-themes-30](../templates/board-themes-30/README.md) | ✅ 图片和人员是占位符；生成脚本未进仓库 | 可复核 |
| 14 | 四轮迭代取舍、迭代流程、调用步骤 | [功能宣讲稿 §3.7](feature-talk.md#37-主题模板怎么迭代怎么调用) | ✅ | 维护者报告 |
| 14 | 飞书真机才暴露的限制表（11310、200450、表头、窄栏表格、环形图） | [功能宣讲稿 §3.7](feature-talk.md#37-主题模板怎么迭代怎么调用) | ✅ 都是实发结果；窄栏表格第 3 列要横向滑动，用户选择保留 | 维护者报告 |
| 15 | 越用越好 | 见下方[第 15 页](#第-15-页skill-越用越好) | ✅ | 可复核（模拟团队）加真机截图 |
| 16 | 会后资料 | [提示词手册](prompt-guide.md)、[组件手册](ui-catalog.md)、[宣讲手册](handbook.md) | ✅ | — |

## 第 15 页：Skill 越用越好

2026-12-16 从备用页提为正式页，2 分钟。讲法见 [Skill 怎样越用越好 §8](skill-memory.md#8-讲的时候怎么用)。

| 素材 | 位置 | 状态 | 依据 |
| --- | --- | --- | --- |
| 20 轮结果表：交付稿只在第 1、13 轮要改 | [取证 §2.1](evidence-runs/2026-12-16-memory.md#21-交付稿20-轮里只有-2-轮要用户改) | ✅ `python3 tools/check-memory-run.py` 复跑 | 可复核（模拟团队） |
| 对照表：空记忆 8 处 → 最终记忆 1 处 | [取证 §2.3](evidence-runs/2026-12-16-memory.md#23-对照同样-5-个任务空记忆-vs-第-20-轮的记忆) | ✅ | 可复核（模拟团队） |
| 休眠后 7 次适用任务犯 5 次、全被门禁兜住 | [取证 §2.2](evidence-runs/2026-12-16-memory.md#22-休眠规则一离开必读清单下一次就会犯) | ✅ | 可复核（模拟团队） |
| 第二版休眠规则：首稿 9 处 → 5 处 | [取证 §6](evidence-runs/2026-12-16-memory.md#6-第二版休眠规则) | ✅ | 可复核（模拟团队，重跑 4 轮） |
| 卡片截图：空记忆 vs 最终记忆、改偏好前后 | [取证 §2.4](evidence-runs/2026-12-16-memory.md#24-卡片截图离线预览)；图在 [images/memory/](images/memory/) | ✅ 离线预览，非飞书客户端 | 可复核（`tools/preview-card.mjs`） |
| 同组卡片的飞书真机截图 | [真机记录](evidence-runs/2026-12-16-real-device.md)；图在 [images/real-device/](images/real-device/) | ✅ 电脑亮色、窄窗，暗色一张；手机没测；cF05 折叠面板、暗色下图表不通过 | 可复核（截图） |
| 怎么用、怎么真机验证 | [real-device.md](real-device.md)；结果见[真机记录](evidence-runs/2026-12-16-real-device.md) | ⏭ 电脑端已测，暗色只测了图表；手机端本次跳过 | — |
| 三层记忆、迭代标准表 | [skill-memory §1、§4](skill-memory.md#1-三层越往下越难改) | ✅ | 设计 |
| 官方 Skill 与用户记忆分开（`MEMORY_DIR`） | [skill-memory §6](skill-memory.md#6-skill-是官方的用户改不了记忆还有用吗) | ✅ 离线测试覆盖；未在第三方产品验证 | 设计加可复核测试 |
| 记忆规则离线测试 | `node --test templates/study-notes-card/scripts/memory.test.cjs` | ✅ 8 项通过 | 可复核 |

## 现场演示前的准备

| 演示 | 需要 | 检查方法 |
| --- | --- | --- |
| 第 5 页周报校验 | Node（能直接运行 TypeScript）和本机已核验的基线 Skill | 提前跑一次 `node tools/demo.mjs`，退出码为 0 |
| 第 13 页模板练习 | Node 18 以上，仓库检出 | 提前跑一次 practice.md 里的两组命令，输出目录要是新目录 |
| 录屏没好时的替代 | `node tools/demo-components.mjs` 生成的离线 HTML | 双击能打开，切换按钮能用 |
| 复跑实验数字（备问） | Python 3、Node 22.6 以上、解压后的候选包 v2 | `python3 tools/check-experiment-2026-12-15.py --skill <目录>` |

## 还缺的素材

2026-12-16 维护者决定：真机验收和录屏本次跳过。下表 ⏭ 的几项不再补，讲的时候说明没测过；只剩讲者自己的两项。

| # | 素材 | 用在 | 状态 | 讲的时候 |
| --- | --- | --- | --- | --- |
| 1 | 录屏 01 | 第 4 页 | ⏭ 跳过 | 用离线演示，说明是本地示意 |
| 2 | N1/T1 与 S1/T1 的飞书截图并排 | 第 3 页 | ✅ 2026-12-16 已补 | 见[取证 §5](evidence-runs/2026-12-15.md#5-补测t1-在飞书里的样子2026-12-16) |
| 3 | 「学习手记」手机浅色截图、探针卡正式手机截图 | 第 1、7、14 页 | ⏭ 跳过 | 用电脑浅色截图；说明手机浅色没测，探针卡手机暗色只看过实拍照片（进度图白底、表格第三列被截断，见[手册 §8](handbook.md#8-演示素材能力探针卡)） |
| 4 | 录屏 03 | 第 9 页 | ⏭ 跳过 | 用离线演示的两版对照，说明是本地示意 |
| 5 | 用演讲设备计时排练一次 | 全场 | 待做，讲者 | 40 分钟 |
| 6 | 录屏 02（备用） | 备问 | ⏭ 跳过 | 不讲 |
| 7 | 讲者定稿 | 全场 | 待做，讲者 | — |
