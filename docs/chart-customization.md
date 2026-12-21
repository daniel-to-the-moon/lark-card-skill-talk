# 图表组件能改哪些样式

执行者：Claude Code

这张表回答：飞书卡片的 `chart` 组件，每个部分能改到什么程度。讨论和截图在 [#54](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/54)。

**目前状态**：20 项样式测试在 2026-12-21 发到飞书，维护者已提供电脑浅色和暗色截图。**手机端还没测，飞书客户端版本没有记录。**

**结论**
- 图形、坐标轴、标题、图例、参考线、自定义图形和环图中心文字，绝大多数能按配置改。
- 没生效的有 2 处：柱内标签的白色、`3:1` 宽高比。
- 没看到的有 2 处：提示框（S10）、入场动画（S18）。
- **背景写成固定颜色，暗色下会出现大块浅色，部分文字看不清。** 透明或不写背景则正常。

| 截图 | 覆盖范围 |
| :--- | :--- |
| [电脑暗色](../evidence/t11-chart-styles/screenshots/feishu-pc-dark.png) | R1～R4、S1～S20 |
| [电脑浅色](../evidence/t11-chart-styles/screenshots/feishu-pc-light.png) | R1～R4、S6～S20；**缺 S1～S5** |

S1～S5 的图表背景写死为浅色，暗色截图里也能看清图形效果，但浅色卡片里的样子还没有证据。

## 怎么读这张表

- **接口接受**：飞书收下并送达。飞书不会在发送时检查样式是否生效，所以这不代表显示正确。
- **显示结果**：以飞书电脑端截图为准。
- **编号**：对应 [evidence/t11-chart-styles/](../evidence/t11-chart-styles/) 里的测试卡，每个编号只改一类样式。`—` 表示字段来自 VChart 1.12.3 的类型定义，还没有测。

## 总表

| 部分 | 能改什么 | 字段（在 `chart_spec` 里） | 编号 | 接口接受 | 显示结果 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 图形颜色 | 按分类给单根柱子换色 | `seriesField` + `color: {type, domain, range}` | S1 | 是 | **生效**：周六变橙，标签同色 |
| 图形颜色 | 多系列依次配色 | `color: [..]`，必须是数组 | S9 | 是 | **部分确认**：截图里「上周」处于关闭状态，只看到第一种颜色 |
| 图形颜色 | 线性渐变 | `bar.style.fill: {gradient: "linear", stops}` | S2 | 是 | **生效**；柱顶数值不跟随渐变，仍取 `color` 的颜色 |
| 柱子 | 圆角 | `bar.style.cornerRadius` | S2 | 是 | **生效** |
| 柱子 | 描边、虚线、透明度 | `bar.style.stroke`、`lineDash`、`fillOpacity` | S3 | 是 | **生效** |
| 柱子 | 固定宽度、背景槽 | `barWidth`、`barBackground` | S3 | 是 | **生效** |
| 折线 | 粗细、颜色、虚线 | `line.style.lineWidth`、`stroke`、`lineDash` | S4、S5 | 是 | **生效** |
| 折线 | 平滑或阶梯 | `line.style.curveType` | S5 | 是 | **生效** |
| 折线 | 数据点形状、大小、空心 | `point.style.symbolType`、`size`、`fill`、`stroke` | S4、S5 | 是 | **生效** |
| 面积 | 渐变填充 | `area.style.fill` | S4 | 是 | **生效**，但很淡：起始透明度写 0.55，看起来接近浅灰紫 |
| 环图、饼图 | 内外半径、扇区间隙、圆角 | `innerRadius`、`outerRadius`、`padAngle`、`cornerRadius` | S14 | 是 | **生效** |
| 环图、饼图 | 半圆或任意角度 | `startAngle`、`endAngle` | S15 | 是 | **生效**；下半部分仍占空间，留白很大 |
| 环图、饼图 | 外侧标签和引线 | `label.position: "outside"`、`label.line` | S14 | 是 | **生效** |
| 环图、饼图 | 中心多行文字 | `indicator.title`、`indicator.content[]` | S14 | 是 | **生效**；不写颜色时，暗色加固定浅底会看不清（S17） |
| 数据标签 | 位置、字号、字重、颜色 | `label.position`、`label.style` | S6 | 是 | **部分生效**：柱内位置和加粗生效；**白色没生效，显示为黑色** |
| 数据标签 | 加单位 | `label.formatter: "{v}分"` | S6 | 是 | **生效** |
| 坐标轴 | 文字颜色和格式 | `axes[].label.style`、`label.formatter` | S7 | 是 | **生效** |
| 坐标轴 | 轴线、轴标题、刻度数量、范围 | `axes[].domainLine`、`title`、`tick.tickCount`、`min`、`max` | S7 | 是 | **生效** |
| 坐标轴 | 网格颜色和虚线 | `axes[].grid.style` | S7 | 是 | **生效** |
| 坐标轴 | 反向、隔行底色 | `axes[].inverse`、`grid.alternateColor` | — | 没测 | 没测 |
| 标题 | 主副标题、对齐、颜色、字号 | `title.text`、`subtext`、`align`、`textStyle` | S8 | 是 | **生效** |
| 图例 | 位置、形状、文字 | `legends.orient`、`position`、`item.shape`、`item.label` | S9 | 是 | **生效**；「上周」呈关闭状态，说明图例能筛选，是否为手动点击待确认 |
| 提示框 | 底色、文字颜色 | `tooltip.style.panel`、`titleLabel`、`keyLabel`、`valueLabel` | S10 | 是 | **没看到**：截图时没有触发提示框 |
| 十字线 | 选中时的高亮带 | `crosshair.xField.line` | S10 | 是 | **没看到**：同上 |
| 参考线 | 颜色、虚线、带底色的文字 | `markLine[]` | S11 | 是 | **生效**；文字块会盖住柱子，线会压住数值，要留位置 |
| 标记区域 | 底色、透明度、文字 | `markArea[]` | S12 | 是 | **生效**；只覆盖周六中心到周日中心，不是完整两天 |
| 标注点 | 气泡、引线、目标点 | `markPoint` | R2 | 是 | **生效**，明暗都正常 |
| 自定义图形 | 按坐标画矩形、文字、符号 | `customMark[]` | S13 | 是 | **生效** |
| 画布 | 不透明背景色 | `background` | S1～S18 | 是 | **生效**，但**暗色下是一整块浅色**，不跟随明暗 |
| 画布 | 透明背景，跟随明暗 | `background: "transparent"`，文字不写颜色 | R1～R3 | 是 | **生效**：R1～R3 本轮电脑明暗都正常；此前电脑浅色、暗色和手机暗色有截图，见[功能宣讲稿 §2.5](feature-talk.md#25-改卡示例用学习手记模板逐项改真机截图)；手机浅色没测 |
| 画布 | 内边距 | `padding` | S13 | 是 | **生效** |
| 动画 | 入场动画、逐个出现 | `animation`、`animationAppear` | S18 | 是 | **没法确认**：静态图看不出动画，最终画面正常 |
| 配色主题 | 5 种内置配色 | 组件字段 `color_theme`；写了样式颜色后不生效 | S19（只测 `rainbow`） | 是 | **生效**：`rainbow` 在明暗下自动换色，背景和文字也跟随 |
| 尺寸 | 固定高度 | 组件字段 `height`，1～999px | S1～S19 | 是 | **生效** |
| 尺寸 | 宽高比 | 组件字段 `aspect_ratio`；官方 4 种，`3:1` 不在其中 | S20（只测 `3:1`） | 是 | **`3:1` 没生效**：实际显示约 1.78:1，也就是 16:9 |

R1～R4 是包内模板的现成图表，单独发在图表实测卡 1，配置没有改动。

## 做不到或有风险的

| 写法 | 限制 | 编号 | 依据 |
| :--- | :--- | :--- | :--- |
| 函数，如 `formatMethod`、`customShape` | 不支持 JavaScript；改用 `formatter` 字符串模板 | — | 飞书文档 |
| 纹理 `texture` | 手机端图表加载失败 | S16 | 飞书文档；电脑端显示正常，手机没测 |
| 锥形渐变 `conical` | 手机端图表加载失败 | S17 | 飞书文档；电脑端显示正常，手机没测 |
| 词云 `layoutMode: "grid"` | 手机端图表加载失败 | — | 飞书文档 |
| `extensionMark` 图片的 `repeatX`、`repeatY` | 手机端图表加载失败 | — | 飞书文档 |
| SVG 柱背景 | 手机端图表加载失败 | — | 飞书文档 |
| 新版样式在旧客户端上 | 7.27 以下的客户端用的是更旧的 VChart，字段可能无效 | — | 飞书文档的版本表 |
| 单卡图表数量 | 建议最多 5 个 | — | 飞书文档 |

## 和 Skill 规则的冲突

- **不透明背景**：校验器的 `chartOpaqueCanvas` 强制写死背景，结果 S1～S18、S20 在暗色下都是大块浅色，S15 的图例和 S17 的中心文字几乎看不见。违反这条规则的 R1～R3、S19 反而明暗都正常。
- **`3:1`**：Skill 推荐给两个短类别的柱图，实际没生效。要压低高度，改用 `height`。
- **手机端禁用写法**：S16、S17 通过了校验器，说明校验器不会提醒。
- **条形进度 R4**：来自看板模板，背景也是固定浅色，暗色下轨道很亮，圆角外露出浅色方角。

## 还没测

- 官方图表里的面积堆叠、组合双轴、漏斗、散点、雷达、词云，以及文档没写的热力、桑基、仪表盘等类型。
- 缩放条、时间轴播放，以及 `rainbow` 以外的配色主题。
- 手机端，以及旧版飞书客户端。
- S10 的提示框、S18 的动画、S1～S5 的浅色卡片效果。

## 来源

- [飞书卡片 JSON 2.0 图表组件文档](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/chart)
- npm 包 `@visactor/vchart@1.12.3` 的类型定义
