# 用飞书 CLI 和 Skill 做出好用的卡片

一堂 40 分钟实操课，另留 15 分钟现场改稿。让助手从指定消息、两列数据和一套图片库取材，分别做出**折叠复盘、月活趋势、图文公告**。每次生成首稿后，试着只改一处。

**从这里开始**　[功能宣讲稿：为什么需要、能做什么、怎么做稳](docs/feature-talk.md) · [三段视频作业与可复制提示词](docs/recording.md) · [40 分钟大纲](docs/outline.md) · [15 页讲稿](docs/rehearsal.md)

**马上试试**　想看折叠面板、图表明暗切换、多图选择和勾选器，可以按[离线演示说明](docs/components-demo.md)生成一份可双击打开的 HTML。音频、视频和封面图的可复用模板见 [学习手记媒体组件](docs/media-components.md) 与 [Skill 模板](templates/study-notes-card/)；真实素材键按目标机器人绑定，不写入仓库。

参与讨论请先按[实践指南](docs/practice.md)申请非公开分发的基线包，带实践记录评论。仓库公开的两份[候选迭代包](docs/iterations/2026-12-14-create-theme-card.md)另行验收，保留原基线。

## 目录

| 文件 | 内容 |
| :--- | :--- |
| [docs/feature-talk.md](docs/feature-talk.md) | **功能宣讲稿**：为什么需要卡片 Skill、能生成哪些组件和布局、哪些能对话修改、怎么用模板稳定输出；附 40 分钟安排和待补素材 |
| [docs/outline.md](docs/outline.md) | 三次实操、组件能力对照与现场练习 |
| [docs/evidence.md](docs/evidence.md) | 论据清单：Anthropic 官方 Skill 设计方法、开源美化类 Skill、飞书开放平台卡片语法 |
| [docs/topics.md](docs/topics.md) | 九个议题的实践依据、分歧与备讲建议 |
| [docs/prompt-guide.md](docs/prompt-guide.md) | **提示词手册**：分栏、折叠、主题配色、图表等效果怎么描述 |
| [docs/ui-catalog.md](docs/ui-catalog.md) | **UI 表现形式手册**：全部组件怎么唤起、属性枚举与局限、自然语言修改实测 |
| [docs/handbook.md](docs/handbook.md) | **卡片 Skill 使用宣讲手册**：「学习手记」模板拆解、能生成的卡片类型、组件与可自定义属性、24 种布局、稳定输出的方法与检查清单 |
| [docs/restoration-report.md](docs/restoration-report.md) | **还原度实验报告**：50 个 Pinterest 卡片 UI 的两轮还原分数、能做到与做不到的视觉、有效提示词写法 |
| [docs/practice.md](docs/practice.md) | **取包与实践指南**：怎么申请完整包、核对哈希、跑实践 |
| [docs/baseline.md](docs/baseline.md) | 维护者本机的实践基线结果 |
| [GPT 协作](docs/gpt-collaboration.md) | 自动审查 PR，维护者用 `/gpt` 在议题中提问，合并由维护者决定 |
| [docs/comment-template.md](docs/comment-template.md) | 议题评论模板 |
| [tools/practice.sh](tools/practice.sh) | 离线实践脚本，生成实践记录 |
| [samples/](samples/) | 样例卡片 JSON，供校验对比 |
| [templates/study-notes-card/](templates/study-notes-card/) | 最新「学习手记」Skill 模板：图文、折叠、指标、图表及音视频计划 |
| [docs/media-components.md](docs/media-components.md) | 音视频、封面图片的真实素材绑定与生成方式 |

## 参与讨论的规则

1. **先申请包**：在[「申请完整 Skill 包」](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/9)Issue 下留言，维护者通过非公开渠道发送。
2. **先核对再实践**：按 [docs/practice.md](docs/practice.md) 核对包哈希，跑 `tools/practice.sh`，用 Skill 完成固定生成任务。
3. **带记录评论**：按 [docs/comment-template.md](docs/comment-template.md) 评论，必须附实践记录，且至少一条理由来自自己的实践结果。
4. **没有实践记录的评论不计入结论**，维护者会标注“未计入”。
5. 不要贴 Skill 源码大段内容、凭证、应用 ID、表格 ID、个人路径或消息 ID。
6. 大纲修改通过 Pull Request 提交，描述里注明议题编号和支持修改的实践记录。

## 状态

- [x] 大纲初稿
- [x] 论据清单初稿
- [x] 取包与实践流程、基线
- [x] 整理九个议题的实践证据，保留开放问题
- [x] 试讲版大纲、逐页讲稿和离线校验演示
- [x] 确定录制题目、两轮提示词与离线演练材料
- [x] 发布学习手记组件模板，补入音频、视频与封面图的绑定流程
- [ ] 录制消息、数据表和图库三个场景的生成与修改过程
- [ ] 用演讲设备做一次计时排练，确认图表、视频与现场演示可读
- [ ] 讲者定稿

候选 v2 的[验收](docs/iterations/README.md)单独跟进。试讲展示当前记录及局限。
