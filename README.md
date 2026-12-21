# 怎样让 AI 做出好看的东西：飞书卡片 Skill 分享

用一张飞书消息卡片，讲清楚怎样让 AI 的产物稳定地好看：哪些交给脚本查，哪些让 AI 自查，哪些只能由人来定。

[![30 套主题宣传片：自动播放的无声预览，点击下载 1080p 有声版](templates/board-themes-30/promo-video/preview.webp)](templates/board-themes-30/promo-video/board-themes-30-promo.mp4?raw=true)

*[组件看板 30 套主题](templates/board-themes-30/)宣传片，58.5 秒。上面是自动循环的无声预览，点击下载 1080p 有声版（26 MB，超过 GitHub 在线播放的大小）。离线预览，不是飞书截图，数据是模拟的。*

**[⬇ 下载 1080p 有声成片（MP4，26 MB）](templates/board-themes-30/promo-video/board-themes-30-promo.mp4?raw=true)**

[![飞书电脑端暗色实拍：组件看板主题卡片滚动浏览，自动播放的无声预览](docs/images/board-themes/feishu-pc-dark-themes-scroll-preview.webp)](docs/images/board-themes/feishu-pc-dark-themes-scroll.mp4?raw=true)

*飞书电脑端实拍录屏，55.5 秒，无声。客户端外观是暗色。上面是自动循环的无声预览，点击下载原片（MP4，14 MB）。画面是多套组件看板主题卡片依次滚动出现。数据是组件演示用的模拟数据。这段录屏只拍了飞书电脑端暗色外观。*

**[⬇ 下载飞书电脑端暗色录屏（MP4，14 MB）](docs/images/board-themes/feishu-pc-dark-themes-scroll.mp4?raw=true)**

## 20 分钟分享：四个问题

**[阅读完整文章 →](docs/sharing.md)**　图文、动图、参考资料和时间安排都在里面，适合做 AI 生成网页、幻灯片、海报或报表的设计师、产品经理和开发者。

| | |
| :--- | :--- |
| ![换掉颜色表，卡片随之换主题](docs/images/four-questions/q1-theme.gif) | ![同一份数据试出多种图表样式](docs/images/four-questions/q2-chart-styles.gif) |
| **为什么能自定义主题？**<br>卡片只记颜色编号，颜色放在另一张表里。换主题就是换表。 | **AI 为什么能挖出更多样式？**<br>试一次的成本变低了。一次改一处，再用真实截图留下有效的。 |
| ![卡片依次过四道关](docs/images/four-questions/q3-aesthetic-review.gif) | ![说清楚、生成、看截图、写回去](docs/images/four-questions/q4-how-to-use.gif) |
| **「审美审判」怎么工作？**<br>四道关：脚本、AI 自评、内容五问、真人看截图。它不打分。 | **个人怎么用好它？**<br>说清给谁看、第一眼看什么、有什么数据、什么风格，再把满意的意见写回去。 |

文章最后还有给同类岗位的建议，以及结合近期 AI 进展的展望。

## 更多材料

**名字**　Skill 统一叫 `create-lark-card`。分发包文件名、哈希和 2026-12-16 以前的取证记录里写的是 `create-theme-card`，指的是同一个 Skill 的分发包，记录保持原样不改。

**40 分钟功能宣讲**　[40 分钟大纲](docs/outline.md) · [16 页讲稿](docs/rehearsal.md) · [素材清单](docs/materials.md) · [功能宣讲稿](docs/feature-talk.md) · [取证记录](docs/evidence-runs/2026-12-15.md) · [Skill 越用越好](docs/skill-memory.md) · [录屏分镜](docs/recording.md)

**马上试试**　想看折叠面板、图表明暗切换、多图选择和勾选器，可以按[离线演示说明](docs/components-demo.md)生成一份可双击打开的 HTML。音频、视频和封面图的可复用模板见 [学习手记媒体组件](docs/media-components.md) 与 [Skill 模板](templates/study-notes-card/)；真实素材键按目标机器人绑定，不写入仓库。

参与讨论请先按[实践指南](docs/practice.md)申请非公开分发的基线包，带实践记录评论。仓库公开的两份[候选迭代包](docs/iterations/2026-12-14-create-theme-card.md)另行验收，保留原基线。

## 目录

| 文件 | 内容 |
| :--- | :--- |
| [docs/sharing.md](docs/sharing.md) | **20 分钟分享文章（最新）**：四个问题、给同类岗位的启发、展望和参考资料；动图和生成脚本在 [docs/images/four-questions/](docs/images/four-questions/) |
| [docs/feature-talk.md](docs/feature-talk.md) | **功能宣讲稿**：为什么需要卡片 Skill、能生成哪些组件和布局、哪些能对话修改、怎么用模板稳定输出；附 40 分钟安排、常见问题和素材状态 |
| [docs/audience-review.md](docs/audience-review.md) | **听众视角复盘**：听众最关心的 8 件事，讲稿答了没有、补了什么、还要维护者确认什么 |
| [docs/outline.md](docs/outline.md) | 40 分钟功能宣讲大纲：三个问题、每页安排、结论与证据 |
| [docs/rehearsal.md](docs/rehearsal.md) | 16 页逐页讲稿 |
| [docs/materials.md](docs/materials.md) | **素材清单**：每页素材、位置、状态、依据类型，以及还缺什么 |
| [docs/evidence-runs/2026-12-15.md](docs/evidence-runs/2026-12-15.md) | **取证记录**：官方文档核对、不用 Skill 与用 Skill 对照、模板一致性实验 |
| [docs/skill-memory.md](docs/skill-memory.md) | **Skill 怎样越用越好**：三层记忆、rubric 门禁、硬门禁怎样迭代、迭代标准、官方 Skill 与用户记忆分开 |
| [docs/evidence-runs/2026-12-16-memory.md](docs/evidence-runs/2026-12-16-memory.md) | **记忆迭代取证**：20 轮模拟使用、空记忆对照、局限；原始文件在 [evidence/2026-12-16-memory/](evidence/2026-12-16-memory/)，用 [tools/check-memory-run.py](tools/check-memory-run.py) 复跑 |
| [docs/evidence-runs/2026-12-16-real-device.md](docs/evidence-runs/2026-12-16-real-device.md) | **真机验证**：记忆实验的卡片在飞书电脑端逐项核对、第 21 轮真机记忆闭环、和离线预览的差异；截图在 [docs/images/real-device/](docs/images/real-device/) |
| [docs/real-device.md](docs/real-device.md) | **怎么用、怎么真机验证**：带记忆的模板日常用法、记反馈，以及把卡片发到飞书逐项核对的清单 |
| [evidence/2026-12-15/](evidence/2026-12-15/) | 实验生成的全部卡片和日志；用 [tools/check-experiment-2026-12-15.py](tools/check-experiment-2026-12-15.py) 复跑 |
| [docs/evidence.md](docs/evidence.md) | 论据清单：Anthropic 官方 Skill 设计方法、开源美化类 Skill、飞书开放平台卡片语法 |
| [docs/topics.md](docs/topics.md) | 九个议题的实践依据、分歧与备讲建议 |
| [docs/inspiration.md](docs/inspiration.md) | **灵感图**：dashboard、modern-minimal、custom-visual 三套主题的公开设计参考，每条写借鉴点、飞书能做到几成和对应提示词；只放链接不放原图 |
| [docs/prompt-guide.md](docs/prompt-guide.md) | **提示词手册**：分栏、折叠、主题配色、图表等效果怎么描述 |
| [docs/ui-catalog.md](docs/ui-catalog.md) | **UI 表现形式手册**：全部组件怎么唤起、属性枚举与局限、自然语言修改实测 |
| [docs/chart-customization.md](docs/chart-customization.md) | **图表样式总表**：图表每个部分能改什么、用哪个字段、有什么限制；20 项已在飞书电脑端明暗实拍，手机没测 |
| [docs/handbook.md](docs/handbook.md) | **卡片 Skill 使用宣讲手册**：「学习手记」模板拆解、能生成的卡片类型、组件与可自定义属性、24 种布局、稳定输出的方法与检查清单 |
| [docs/markdown-theme-limits.md](docs/markdown-theme-limits.md) | **Markdown 与主题配色的跨端局限**：电脑 / 手机 × 浅色 / 暗色；手机浅色已补验收卡截图，原生 table 等项仍未验证 |
| [docs/restoration-report.md](docs/restoration-report.md) | **还原度实验报告**：50 个 Pinterest 卡片 UI 的两轮还原分数、能做到与做不到的视觉、有效提示词写法 |
| [docs/practice.md](docs/practice.md) | **取包与实践指南**：怎么申请完整包、核对哈希、跑实践 |
| [docs/baseline.md](docs/baseline.md) | 维护者本机的实践基线结果 |
| [GPT 协作](docs/gpt-collaboration.md) | 自动审查 PR，维护者用 `/gpt` 在议题中提问，合并由维护者决定 |
| [docs/comment-template.md](docs/comment-template.md) | 议题评论模板 |
| [tools/practice.sh](tools/practice.sh) | 离线实践脚本，生成实践记录 |
| [samples/](samples/) | 样例卡片 JSON，供校验对比 |
| [templates/study-notes-card/](templates/study-notes-card/) | 最新「学习手记」Skill 模板：图文、折叠、指标、图表及音视频计划 |
| [docs/media-components.md](docs/media-components.md) | 音视频、封面图片的真实素材绑定与生成方式 |
| [docs/icon-library.md](docs/icon-library.md) | **怎样维护一个手绘图标库**：从参考图采集图标、按形状查重、按意思稳定召回、放进卡片能过校验，以及版权规则和实测记录 |
| [docs/study-notes-themes.md](docs/study-notes-themes.md) | **「学习手记」六种主题**：海报和图标同一画风、颜色 token 对照、12 张卡的飞书电脑端截图；看板（「组件看板」）带人员头像和圆形数字角标；卡片 JSON 和画图脚本在 [samples/study-notes-themes/](samples/study-notes-themes/) |
| [docs/talk-aesthetic-20min.md](docs/talk-aesthetic-20min.md) · [docs/qa-aesthetic-evaluation.md](docs/qa-aesthetic-evaluation.md) | **20 分钟审美分享稿与问答**：按 issue #40 三个维度写的独立新稿，以及仓库分享材料问题和美观度评测挑战问题的逐条回答；电脑端浅色截图在 [docs/images/aesthetic-2026-12-20/](docs/images/aesthetic-2026-12-20/) |

## 参与讨论的规则

1. **先申请包**：在[「申请完整 Skill 包」](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/9)Issue 下留言，维护者通过非公开渠道发送。
2. **先核对再实践**：按 [docs/practice.md](docs/practice.md) 核对包哈希，跑 `tools/practice.sh`，用 Skill 完成固定生成任务。
3. **带记录评论**：按 [docs/comment-template.md](docs/comment-template.md) 评论，必须附实践记录，且至少一条理由来自自己的实践结果。
4. **没有实践记录的评论不计入结论**，维护者会标注“未计入”。
5. 不要贴 Skill 源码大段内容、凭证、应用 ID、表格 ID、个人路径或消息 ID。
6. 大纲修改通过 Pull Request 提交，描述里注明议题编号和支持修改的实践记录。

## 状态

- [x] 论据清单、取包与实践流程、九个议题
- [x] 学习手记组件模板，含音频、视频与封面图
- [x] 按功能宣讲重写大纲和 16 页讲稿（2026-12-15）
- [x] 官方文档核对、不用 Skill 与用 Skill 对照、模板一致性实验（2026-12-15）
- [x] 素材清单
- [x] 模板加上记忆和门禁，跑 20 轮迭代和空记忆对照（2026-12-16，模拟团队）
- [x] 休眠规则第二版，重跑受影响的 4 轮（2026-12-16）
- [x] 记忆效果的飞书真机验证（2026-12-16，电脑端；暗色只测了图表、手机没测，见 docs/evidence-runs/2026-12-16-real-device.md）
- [x] 「学习手记」六种主题样例，海报和图标同一画风（2026-12-17，电脑端浅色；暗色和手机没测，见 docs/study-notes-themes.md）
- [x] 20 分钟分享文章，配 5 张动图（2026-12-21，待维护者审阅）
- [ ] 录屏 01（发布消息 → 折叠复盘）和 03（图库换图）；02 备用
- [ ] 对照实验卡片和模板的飞书真实截图（电脑、手机、暗色）
- [ ] 用演讲设备做一次计时排练
- [ ] 讲者定稿

候选 v2 的[验收](docs/iterations/README.md)单独跟进。试讲展示当前记录及局限。
