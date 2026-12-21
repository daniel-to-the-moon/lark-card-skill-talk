# 图表 Chart

- 何时使用：展示 / 图表
- 主要用途：图表组件基于 VChart 配置展示折线图、柱状图、饼图、进度图等数据可视化。

## 组件介绍

图表组件基于 VChart 配置展示折线图、柱状图、饼图、进度图等数据可视化。

## 字段说明

```ts
const Chart = z.object({
  chart_spec: z.record(z.unknown()).describe('VChart 的 JSON 配置对象'),
  color_theme: z.enum(['brand', 'rainbow', 'complementary', 'converse', 'primary']).describe('图表配色主题。brand=品牌；rainbow=彩虹；complementary=互补；converse=反向；primary=主色').optional(),
  tag: z.literal('chart').describe('组件标签，固定为 chart').optional(),
  aspect_ratio: z.enum(['16:9', '4:3', '2:1', '1:1']).describe('图表或图片宽高比。16:9=宽屏；4:3=传统；2:1=横向；1:1=正方形').optional(),
  element_id: z.string().describe('组件唯一标识，用于组件 API、交互定位和更新').optional(),
  height: z.string().describe('高度').optional(),
  margin: z.string().describe('外边距').optional(),
  preview: z.boolean().describe('是否允许点击预览').optional(),
})
```


## 注意事项

- `chart_spec` 必须是纯 JSON 对象，不能包含函数或 JavaScript 表达式。
- 数据优先使用扁平对象数组。
- 图表类型和字段名应与 VChart 配置保持一致。
- `chart_spec.color` 必须是颜色字符串数组（如 `["#3370FF"]`），不能是单个颜色字符串；后者可能通过宽松 Skill schema，但会被 Card Preview renderer 拒绝。
- `aspect_ratio` 不支持 `3:1`：写了会按 16:9 显示。需要更矮的图表时用 `height`（`1px`–`999px`）。
- 画布：面板随明暗变化时背景写 `"transparent"` 或省略，且不写文字颜色；面板颜色固定时，背景和所有文字颜色都写字面量。
- 数值标签：只写 `style.fill` 会被自动反色覆盖，或被默认描边糊成一团。面板随明暗变化时不写颜色，由客户端处理。面板颜色固定时，写 `"smartInvert": false`，`style.fill` 用该面板的文字色，`style.stroke` 用该面板的底色，`lineWidth` 用 `2`。数字压在柱体上时，改用黑字白描边：`{"fill": "#000000", "stroke": "#FFFFFF", "lineWidth": 2}`。`custom-visual` 主题按自己的规则执行。
- 官方文档标明手机端不支持、可能导致图表加载失败的写法：纹理 `texture`、锥形渐变 `gradient: "conical"`、词云 `layoutMode: "grid"`、`extensionMark` 的 `repeatX` / `repeatY`。校验器会提示，不会拦截。
