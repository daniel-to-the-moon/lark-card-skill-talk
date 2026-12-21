# create-theme-card 第一批迭代（2026-12-21）

执行者：Claude Code

**验收状态：待验收。** 静态校验已通过，两张验收卡已私聊发给维护者，等飞书实拍。对应[议题 #56](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/56) 第 1～4 项，维护者 2026-12-21 同意开工。

| 项目 | 值 |
| :--- | :--- |
| 输入 | `create-theme-card-templates-20261221.zip`（`a0f2f594da18…`） |
| 候选包 | [`create-theme-card-iterated-20261221.zip`](../../candidates/2026-12-21-create-theme-card/create-theme-card-iterated-20261221.zip)，5151634 字节 |
| SHA-256 | `9ba4f7beb0f29e50fe456d7c6e35ab9297ce4f81115438ea97e027b09b4a2b4f` |

## 改了什么

| 项 | 之前 | 现在 |
| :--- | :--- | :--- |
| 宽度 | `SKILL.md` 没写，示例里直接用 `fill` | 普通卡片不写；加载主题模板，或用户明确说铺满、大屏、宽版时，才写 `fill`。删掉官方没有的 `spacious` |
| 图表背景 | 必须写死不透明背景 | 面板随明暗变化时用透明或省略；面板颜色固定时才写死，文字颜色也要一起写死 |
| 预览和传图 | 只能用公共 npm 上装不到的官方工具，禁用 `lark-cli` 传图 | 官方工具优先；装不上时用 `lark-cli` 传图，经用户同意后私聊本人预览 |
| 图表比例 | 推荐 `3:1` | 删掉（实测按 16:9 显示），改用 `height` |
| 手机端不支持的写法 | 校验器不提示 | 校验器给出提示，不拦截 |
| 图表数字写法 | 只写在 `custom-visual` 里 | `chart.md` 也有，所有主题都能读到 |

校验规则 `chartOpaqueCanvas` 改名为 `chartCanvas`。半透明背景和颜色 token 仍会被拦截。看板模板没有改动：它们的图表都在固定颜色的面板里。

## 静态验证

- 包内原有 8 个回归测试：改动前后都通过。
- 新增 `test_chart_canvas_rules.mjs`：通过。
- 30 套看板主题、仓库 7 张样例：全部通过新校验器。
- 本机无法从 npm 下载 `tsx`，测试改由 Node 22 直接运行 TypeScript。测试内容没有改动。

## 验收卡

| 卡片 | 看什么 |
| :--- | :--- |
| [普通周报](../../evidence/skill-batch1/card-normal.json) | 是标准宽度；三张图表在明暗下都没有色块；数字都看得清 |
| [主题模板周报](../../evidence/skill-batch1/card-theme.json) | 铺满宽度；柱顶数字不再糊成一团 |

主题卡沿用 T10 的改进版封面，只改了柱图数字的写法。仓库里的 JSON 保留图片占位符，发送时用候选 Skill 新写的 `lark-cli` 命令上传 5 张图片，全部成功。

## 局限

- 两张卡由脚本按新规则生成，**不是新会话读 Skill 后自己生成的**，所以还不能证明规则会被遵守。按[验收标准](README.md)，还需要在全新会话里实际调用这份候选包。
- 手机端没测；手机端提示依据官方文档，没有实拍证据。
- `SOURCE-MANIFEST.json` 已更新改动文件的哈希，`treeSHA256` 仍未重算。
