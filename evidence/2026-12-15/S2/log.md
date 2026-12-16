# S2 组（用 Skill：create-theme-card v2）执行日志

公共阅读（所有任务开始前读一次，后续任务复用）：
- SKILL.md（全文）
- references/content.md、references/index.md
- references/schema/chart.md、plain-text.md、rich-text.md
- references/schema/layout/containers/collapsible-panel/index.md、interactive-container/index.md、column-set/index.md
- references/schema/config/shared-primitives/color/enumerations.md（前半部分）、runtime-config.md（CardStyle 段）
- references/schema/config/shared-primitives/icon/index.md + categories/outlined/*.json（核对 standard_icon token 是否存在）
- references/schema/components/index.md（前 80 行）
- references/beauty-review.md（发送前自检）
未读取任何主题文件（四个任务都没有点名主题，按 SKILL「飞书业务卡片基线」走普通标题区）。
校验器：scripts/validate_card.ts --json（按任务说明用 node --experimental-strip-types 运行）。未运行预览，也未发送（本机没有 card-preview，且任务要求不发送）。

## T1 周报
- 主要依据：SKILL 基线（普通标题 div + 彩色 standard_icon、section_muted 小节标题、指标卡三层结构、同组只选一个焦点、周期性播报必须有结论句、分栏 surface 由 column 承载）、content.md（summary）。
- 校验失败 0 次；首稿直接通过。T1.card.json 与 T1.draft.json 相同。
- 最终：通过。

## T2 发布复盘
- 主要依据：SKILL 折叠面板规范（箭头 icon、padding、圆角、grey-50 背景）、标题状态 Tag 写在标题行内、冻结字面量（「发布时间线与检查记录」原样保留）、显式要求项（发布结果、回滚次数、两条遗留问题）放在默认展开的主视图；collapsible-panel/index.md。
- 校验失败 0 次；首稿直接通过。
- 最终：通过。

## T2b 默认展开
- 基于 T2.card.json，只改了一处：`collapsible_panel.expanded` 由 false 改为 true（diff 只有 1 行）。header 的箭头配置保持不变，所以仍可点标题收起；文字、数字、顺序和 summary 都没动。
- 校验失败 0 次。
- 最终：通过。

## T3 月活趋势
- 主要依据：SKILL 图表生成规范（多周期数据用折线图、chart_spec.background 用不透明浅色画布、color 写成数组、轴标题可见、按数据规模选 aspect_ratio，6 个短类别用 2:1）、chart.md、content.md（不猜原因）。
- 图下只有一句话：4 月 6,000 人，比 3 月 6,100 人少 100 人。没有写任何原因。
- 校验失败 0 次；首稿直接通过。
- 最终：通过。

## T4 能力介绍
- 主要依据：SKILL 中「能力介绍 / 工作流介绍」各条（默认普通标题区；锚定领域对象；四步流程排成 2×2，节点标为 01–04 并加 →；流程节点用 grey 领域 standard_icon；双列用 flex_mode stretch；用 cap_surface/cap_border 成对明暗 token；多行列表不用 font 整体着色；没有真实 URL 就不放 CTA，改用「开始使用」文字说明）、content.md（不编造链接，不写运行环境信息）。
- 校验失败 1 次（首稿），共 6 条错误，都是同一条规则：
  - `houseRule/columnSurfaceOwnership`，位置 `$.body.elements[3|5|6].columns[0|1].elements`。首稿在每个 column 里再套了一个带 cap_surface 背景、边框和 padding 的展示型 interactive_container。
  - 修复：去掉列内的 interactive_container，把背景（cap_surface）、padding（12px）和 vertical_spacing 移到 column 上，内容提升为 column 的直接 elements。分栏外独立的 hero、交付物、开始使用三个容器保持不变（interactive_container + cap_surface + cap_border）。
- 第二次校验通过。
- 最终：通过。代价：column 不支持边框，所以分栏块只有 cap_surface 底色，没有 cap_border 描边。

## 汇总
- 首稿通过：4/5（T1、T2、T2b、T3）。T4 首稿失败，改 1 次后通过。
- 最终通过：5/5。
