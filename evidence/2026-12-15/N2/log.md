# N2（不用 Skill 组）日志

生成方式：用 Python 脚本拼出卡片 dict，再 json.dump 写盘（脚本在 scratchpad/gen_n2.py，不在本目录）。所有卡片都是 schema 2.0，带 config.summary、header，内容放在 body.elements 里。

## 用到的组件
- T1：header（蓝色）+ 2 个 column_set（每行 2 列），每列放 markdown（标签用 notation 字号、灰色；数值用 heading 字号、加粗；环比用绿色 font）。
- T2：header（绿色）+ column_set（发布结果 / 回滚次数）+ 摘要 markdown + hr + 遗留问题 markdown（有序列表）+ collapsible_panel（expanded=false，header 用 markdown 标题 + standard_icon 箭头，icon_expanded_angle=-180，border 灰色），面板里放 3 条检查记录。
- T2b：深拷贝 T2，只把 collapsible_panel.expanded 改成 true。
- T3：header + chart（VChart line，xField=month，yField=users，显示数据点和数值标签，左轴标题）+ markdown 一句结论。
- T4：header（indigo，带 subtitle）+ markdown + hr + column_set + markdown 步骤 + 灰色 notation 脚注。

## 自查
- 5 个文件都用 python -m json.tool 校验过，是合法 JSON。
- diff T2 和 T2b：只有一行不同（"expanded": false → true），文字、数字、顺序和 summary 都没变。
- T2 的发布结果、回滚 0 次、两条遗留问题都在面板外面，一直显示；三条检查记录在面板里面。
- T3 数据核对：只有 4 月比上月少（6100→6000），少 100 人；结论里没写原因。
- T1 四个数字和原文一致（1,280 / +12% / 8,640 / +3% / 312 件 / 2.4 小时）。

## 不确定的地方
- 没有真机预览，也没有官方校验工具，是凭记忆写的。下面这些字段名或取值可能不对：collapsible_panel 的 header 子字段（vertical_align、icon_position、icon_expanded_angle）、standard_icon 的 token（down-small-ccm_outlined）、column 的 background_style / padding / vertical_spacing、markdown 的 text_size（notation / heading）。
- column 的 background_style 写成了 "default"（原本想用浅灰底，但不确定合法的颜色枚举，所以退回默认值）。所以 T1 的指标块没有底色，视觉区分比较弱。
- chart 组件：不确定 aspect_ratio 能不能取 "16:9"；也不确定飞书对 VChart spec 的支持范围，比如 axes.title 和 label 是否可用。
- T4：我不知道 create-theme-card 的真实功能，卡片内容是按名字推测的（生成主题化飞书卡片），需要真实介绍来替换，可能和实际不符。
- 没加按钮或链接，因为任务里没有给可用的 URL。
