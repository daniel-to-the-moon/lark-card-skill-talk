# A1/card.json 与模板 B/old/card.json 的差异

校验：去掉所有字符串和数字后，两份 JSON 的结构完全一样（键、数组长度、嵌套都相同）；`config` 整段逐字节相同（颜色、字号、summary 都没动）；所有 element_id（sn_metrics / sn_trend / sn_progress / sn_details）、容器、分栏、`expanded:false` 都保留了。没有新增或删除任何键，也没有新增素材键。

| 位置 | 模板 | 新卡 |
|---|---|---|
| sn_metrics 已学 | 17 节 | 21 节 |
| sn_metrics 待学 | 8 节 | 4 节 |
| sn_metrics 笔记 | 12 篇 | 15 篇 |
| sn_trend 标题（合计） | 本周学习 209 分钟 | 本周学习 249 分钟 |
| sn_trend 副标题 | 周六 最高 · 46 分钟 | 周三 最高 · 52 分钟 |
| sn_trend 折线 data.values 的 v（一到日） | 18,24,21,34,28,46,38 | 30,22,52,26,40,35,44 |
| sn_trend markPoint.coordinate | 六 / 46 | 三 / 52 |
| sn_trend markPoint 标注文字 | 46 | 52 |
| sn_progress 环形图 data | 已学 17 / 待学 8 | 已学 21 / 待学 4 |
| sn_progress 中心百分比 | 68% | 84%（21/25） |
| sn_progress 底部说明 | 已学 17 节 · 还剩 8 节 | 已学 21 节 · 还剩 4 节 |
| sn_details 第 1 行 | 复习统计学第 3 章 | 准备期末模拟考 |
| sn_details 第 2 个 markdown | 重做两套错题 | 整理错题本`\n`复习市场营销第 5 章 |

保持不变的：y 轴 max 60（52 放得下），markPoint 的 offsetX 等样式参数，「下周计划」标题，卡片 summary「本周学习小结」。

需要你拍板的一处：模板的折叠面板只有 2 个 markdown 元素，但新计划有 3 行。为了满足"只允许文字和数字变化"，第 2、3 行放进了第 2 个 markdown，中间用换行隔开，所以这两行之间是行距，不是元素之间 8px 的 vertical_spacing。如果想让三行间距一样，就得复制一个同样式的 markdown 元素（不带 element_id）作为第 3 个元素，但这样就不只是文字变化了，算结构变化。
