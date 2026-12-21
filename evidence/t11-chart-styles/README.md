# T11 图表样式测试卡

执行者：Claude Code

2026-12-21 发到飞书的 4 张测试卡，共 20 项（S1～S20）。每项以 `templates/study-notes-card/assets/` 里的柱图、折线、环图为底，只改一类样式，数据都是示例。

| 文件 | 编号 | 包内校验器 | 飞书接口 |
| :--- | :--- | :--- | :--- |
| `style-1.json` | S1～S5 图形样式 | 通过 | 接受 |
| `style-2.json` | S6～S10 文字、坐标轴、图例、标题、提示框 | 通过 | 接受 |
| `style-3.json` | S11～S15 参考线、标记区域、自定义图形、环图 | 通过 | 接受 |
| `style-4.json` | S16～S20 边界测试 | **不通过**：S19 故意不写背景，触发 `chartOpaqueCanvas` | 接受 |

截图由维护者在飞书电脑端拍摄，来自 #54：[暗色](screenshots/feishu-pc-dark.png)、[浅色](screenshots/feishu-pc-light.png)（浅色缺 S1～S5）。手机没测。结果汇总在 [docs/chart-customization.md](../../docs/chart-customization.md)。
