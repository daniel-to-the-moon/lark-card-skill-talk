# 用飞书 CLI 和 Skill 做出好用的卡片

适合做群通知、运营周报和宣传公告的同学。讲解与演示 40 分钟，现场练习和讨论 15 分钟。听完可以用两轮对话交付一份能继续修改的卡片草稿，还能把常用配图整理成 AI 可以反复查询的索引。

**两轮对话怎么说**

> 第一轮，读我指定的材料。给谁看？第一眼要看到什么？哪些细节可以点开？请用 create-theme-card 先给草稿和预览，不发送。

> 第二轮，只改这一处。保留哪些原文、数字、图片和顺序？另存一版，列出前后差异。

## 40 分钟讲述顺序

| 分钟 | 页码 | 场景 | 听众能看到什么 |
| --- | --- | --- | --- |
| 0–3 | 1–2 | 公告改时间 | 猜猜海报里哪里是图片，哪些文字可以单独改 |
| 3–7 | 3–4 | CLI 与卡片 Skill 的分工 | 说出来源、读者和改动范围，分清三种仅 JSON 支持的组件 |
| 7–14 | 5–6 | 从一条消息做发布复盘 | 收起记录，再只改默认状态。两条问题始终可见 |
| 14–22 | 7–9 | 从两列数据做趋势卡 | 浅色换暗色，再用强调色指出 4 月回落 |
| 22–33 | 10–12 | 建图片库，让 AI 选图和换图 | 比较两个“制作卡片”候选。只换第一栏，再看手机顺序 |
| 33–36 | 13 | 从看图到选图 | 用表单收集选择，用勾选器自查 |
| 36–40 | 14–15 | 回顾生成过程，布置练习 | 指出资料来源、选图依据、布局规则和需要人工判断的地方 |

**15 分钟练习**　3 分钟选一条脱敏消息，5 分钟出首稿，4 分钟只改一处，最后 3 分钟请另一位同学对照原材料复述和挑错。没接飞书就用[示例输入](recording.md)练习，标明数据来源。

## 哪一步交给谁

- **飞书 CLI** 按授权读取指定的[消息](https://github.com/larksuite/cli/blob/v1.0.91/skills/lark-im/references/lark-im-messages-mget.md)、[工作表区域](https://github.com/larksuite/cli/blob/v1.0.91/skills/lark-sheets/references/lark-sheets-read-data.md)、[云盘目录](https://open.feishu.cn/document/server-docs/docs/drive-v1/folder/list)和所需的[原始文件](https://open.feishu.cn/document/server-docs/docs/drive-v1/download/download)。先确认读到了正文、数据和文件。
- **AI 与卡片 Skill** 先确定受众和新建或修改的意图，再按需读取组件规则和主题。把用户的要求写进卡片 JSON。图片库单独维护，AI 按索引选图，图文分栏与纯图集使用不同排版方式。
- **脚本与人** 分别检查结构和阅读效果。用原材料核数字、确认改动范围，检查电脑、手机、深色预览。发送需另行确认。

## 搭建工具与高级组件

飞书[组件总表](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/component-json-v2-overview)列出搭建工具暂不支持的三种组件。这里只比较官方文档写明的能力。

| 用户需要 | 怎么提要求 | 注意什么 |
| --- | --- | --- |
| [折叠面板](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/containers/collapsible-panel) | 结论始终可见，检查记录默认收起 | 折叠按钮组收起的是操作菜单 |
| [多图选择](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/interactive-components/image-picker) | 两张图可以多选，提交后传回编号 | 多选要放进表单，多图混排只供浏览 |
| [勾选器](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/interactive-components/checker) | 逐项勾掉已做的检查 | 本地勾选与应用收到结果是两件事 |

[图表面板](https://open.feishu.cn/document/feishu-cards/feishu-card-cardkit/components/chart)已有主题和 VChart 定义。可请 Skill 调整画布、轴、网格、折线和标签。[图表 JSON 说明](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/chart)指出，图表定义里声明了样式后，预设主题不会再生效。

## 讲者材料

- [15 页讲稿](rehearsal.md)和[三段视频作业](recording.md)。视频录好后依次放在第 5–6、7–9、10–12 页对应环节。现阶段可用[本地互动示例](components-demo.md)和两版图片对照。
- [提示词手册](prompt-guide.md)和[组件手册](ui-catalog.md)供听众会后查阅。
- [九个议题](topics.md)、[周报找错](demo.md)、[还原实验](restoration-report.md)与[候选迭代](iterations/README.md)保留为备讲，现场有人追问架构或评测再展开。
