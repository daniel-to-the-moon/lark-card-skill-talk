# N1（不用 Skill 组）日志

所有卡片都用 JSON 2.0 结构：`schema: "2.0"`、`config`、`header`、`body.elements`。

## T1 周报
- 组件：header（蓝色，带标题、副标题、standard_icon）、两组 column_set（bisect 模式），排成 2x2 的灰底指标块，每块用 3 个 markdown 写标签、大号数字和环比（`<font color='green'>`）。
- 4 个数字和 2 个环比都照原文写，没有加日期，也没有加结论。

## T2 发布复盘
- 组件：header（绿色，副标题写「整体按计划完成，核心指标稳定」，text_tag_list 放「已全量」标签）、column_set 两个指标块（发布结果：今天全量；回滚次数：0 次）、markdown 写 2 条遗留问题、hr、collapsible_panel（element_id=timeline_panel，expanded=false，header 用 markdown 标题加 down-small-ccm_outlined 图标，图标在右侧、展开时旋转 -180 度），面板里用一个 markdown 有序列表写 3 条检查记录。
- 发布结果、回滚次数、遗留问题都放在面板外面，始终显示。

## T2b
- 从 T2 深拷贝后只改了 `expanded: false -> true`。用 diff 核对过，全文只有这 1 行不同。展开后仍可以点标题收起（collapsible_panel 本来就是这样）。

## T3 月活趋势
- 组件：chart（VChart line，data 为 `[{id, values}]`，xField=month，yField=users，显示数据点和数值标签，左轴带标题，aspect_ratio 16:9），图下一个 markdown。
- 结论句：「4 月比 3 月少了 100 人（6,100 → 6,000），其余月份均环比增长。」逐月算过：+400、+500、-100、+800、+500，只有 4 月下降。句子没有写原因。

## T4 能力介绍
- 组件：header（indigo 色，带副标题和「新能力」标签）、markdown 简介、hr、两组 column_set 的 2x2 特性块、markdown 写用法步骤、markdown 页脚（notation 字号）。

## 自查
- 5 个 JSON 都用 `python3 -m json.tool` 校验过，均能解析。
- T2/T2b 用 diff 比较过。
- 核对了数字和原文一致（1,280/+12%/8,640/+3%/312/2.4；回滚 0；遗留问题 2 条；检查记录 3 条；月活 6 个值）。
- 没有在飞书里实际发送或预览，也没有任何 schema 校验工具，所以只能确认 JSON 能解析。

## 不确定的地方
- 2.0 的部分字段名和取值全凭记忆：collapsible_panel 的 header.icon / icon_position / icon_expanded_angle / border、column 的 padding / vertical_spacing、markdown 的 text_size（heading/notation）、header.icon 的 standard_icon token 名（chart-line_outlined、down-small-ccm_outlined）。token 写错的话图标可能不显示，甚至卡片可能报错。
- chart 组件的 `color_theme`、`preview` 字段，以及 chart_spec.data 用数组还是对象，在 2.0 下是否都支持，不确定。
- 我不知道 create-theme-card 实际是什么能力。T4 的内容是按名字推测的（「生成主题风格统一的飞书卡片」），推广前需要用真实的功能说明替换。卡片里没有放按钮或链接，因为没有真实的文档地址。
- T2 的「发布结果」写的是「今天全量」，取自原文「今天全量了」，卡片里没有写具体日期。
