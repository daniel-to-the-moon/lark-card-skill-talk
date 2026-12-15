# card.json 与模板的差异

模板：B/old.card.json
结果：A2/card.json

已用脚本逐个比较 JSON 树。两份文件的键集合、数组长度、值类型都完全一样，变的只有下面这些字符串和数字的值。config 整段（包括 style 的颜色和字号）、所有容器和分栏、所有 element_id（sn_metrics / sn_trend / sn_progress / sn_details）、chart 的样式参数、坐标轴 max=60、expanded=false 都没有改。

| 位置 | 旧 | 新 |
|---|---|---|
| sn_metrics 已学 | 17 节 | 21 节 |
| sn_metrics 待学 | 8 节 | 4 节 |
| sn_metrics 笔记 | 12 篇 | 15 篇 |
| sn_trend 标题（合计） | 本周学习 209 分钟 | 本周学习 249 分钟 |
| sn_trend 副标题 | 周六 最高 · 46 分钟 | 周三 最高 · 52 分钟 |
| sn_trend data.values 的 v（周一到周日） | 18,24,21,34,28,46,38 | 30,22,52,26,40,35,44 |
| sn_trend markPoint.coordinate | 六 / 46 | 三 / 52 |
| sn_trend markPoint 标签文字 | 46 | 52 |
| sn_progress 饼图 data 的 n（已学/待学） | 17 / 8 | 21 / 4 |
| sn_progress 中心百分比 | 68% | 84%（21/25） |
| sn_progress 底部说明 | 已学 17 节 · 还剩 8 节 | 已学 21 节 · 还剩 4 节 |
| sn_details 第 1 个 markdown | 复习统计学第 3 章 | 准备期末模拟考 |
| sn_details 第 2 个 markdown | 重做两套错题 | 整理错题本\n复习市场营销第 5 章 |

说明：
- 新的最大值 52 低于纵轴上限 60，所以 max 保持 60 不变。
- 模板的折叠面板只有 2 个 markdown 元素，新计划有 3 行。为了不新增元素（新增元素算结构变化），第 2 个元素里用换行符放了两行。这样第 2、3 行之间的行距会比第 1、2 行之间（元素间距 8px）稍微紧一点。如果更想要三行间距一致，可以复制现有 markdown 元素再加一个，属性完全照抄，但那样就会多出一项结构变化。
- 没有新增或改动任何素材键（media 仍为空，没有 img_key）。
