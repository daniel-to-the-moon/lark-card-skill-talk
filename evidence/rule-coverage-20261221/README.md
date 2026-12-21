# 校验脚本能拦住哪些外观问题

执行者：Claude Code，2026-12-21。

做法：拿两张已通过校验的验收卡，每次只改坏一处，再跑候选包里的 `validate_card.ts`。重跑：`python3 check.py <Node 22 路径>`，几秒完成。

| 改坏的地方 | 脚本拦住了吗 | 命中的规则 |
| :--- | :--- | :--- |
| （对照）原卡 swiss-lime | 放行 |  |
| （对照）原卡 normal | 放行 |  |
| 圆角写在不支持的分栏上 | 拦住 | `additionalProperties` |
| 内边距写成 13px | 拦住 | `houseRule/spacingGrid` |
| 图表用半透明底色 | 拦住 | `houseRule/chartCanvas` |
| 三列在手机上不堆叠 | 拦住 | `houseRule/mobileColumnStack` |
| 加了飞书原生标题栏 | 拦住 | `houseRule/nativeHeaderForbidden` |
| 加粗写进颜色标签里 | 拦住 | `houseRule/markdownFontEmphasisOrder` |
| 图标名不存在 | 拦住 | `houseRule/standardIconRegistry` |
| 宽度改成铺满 | 放行 |  |
| 图表换成红绿蓝 | 放行 |  |
| 图表颜色写成一个字符串 | 放行 |  |
| 主要文字改成浅灰 | 放行 |  |
| 图片说明写成主题名 | 放行 |  |
| 编造 240/240 的目标 | 放行 |  |
| 同一句话重复三次 | 放行 |  |
| 内容顺序整个倒过来 | 放行 |  |

改坏 15 处，拦住 7 处，放行 8 处。

## 边界

- 15 处是人工挑选的，不是随机抽样，拦截比例不能推广到全部 79 条规则。
- 「放行」只说明这个脚本没有报错。没有发到飞书，不知道客户端会怎样显示。
- 宽度、主题名、编造目标等在 `SKILL.md` 里已有文字规则，但没有程序检查。
