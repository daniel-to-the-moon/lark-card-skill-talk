# 与模板差异（B/old/card.json → A3/card.json）

已核对：`config`（含 style 全部颜色、字号）完全一致；element_id 列表一致（sn_metrics、sn_trend、sn_progress、sn_details）；容器、分栏、图表配置的其余字段都没动；没有新增素材键。

| 位置 | 模板 | 本周 |
|---|---|---|
| sn_metrics 已学 | 17 节 | 21 节 |
| sn_metrics 待学 | 8 节 | 4 节 |
| sn_metrics 笔记 | 12 篇 | 15 篇 |
| sn_trend 标题 | 本周学习 209 分钟 | 本周学习 249 分钟（30+22+52+26+40+35+44） |
| sn_trend 副标题 | 周六 最高 · 46 分钟 | 周三 最高 · 52 分钟 |
| sn_trend 折线数据 v（一至日） | 18, 24, 21, 34, 28, 46, 38 | 30, 22, 52, 26, 40, 35, 44 |
| sn_trend markPoint.coordinate | 六 / 46 | 三 / 52 |
| sn_trend markPoint 标注文字 | 46 | 52 |
| sn_progress 环形图数据 | 已学 17 / 待学 8 | 已学 21 / 待学 4 |
| sn_progress 中心百分比 | 68% | 84%（21/25） |
| sn_progress 底部说明 | 已学 17 节  ·  还剩 8 节 | 已完成 21 节 / 共 25 节 |
| sn_details 第 1 行 | 复习统计学第 3 章 | 准备期末模拟考 |
| sn_details 第 2 行 | 重做两套错题 | 整理错题本 |
| sn_details 第 3 行 | （没有） | 复习市场营销第 5 章 |

sn_details 仍是 `expanded:false`（默认收起），标题「下周计划」不变。

## 唯一一处不是纯文字/数字的变化
- 「下周计划」模板只有 2 行，要求是 3 行，所以在 sn_details.elements 末尾加了 1 个 markdown 元素。它照抄已有行的写法（text_size normal、left、`<font color='cus-4'>`），没有 element_id，也没有新样式键。不加这一行就满足不了「三行」的要求。

## 没改、但请留意
- 纵轴 `max:60` 没改，本周最高 52 仍在范围内。
- markPoint 的 `offsetX:-38` 没改。最高点从周六换到周三，标注仍在点的左侧，位置合理。
