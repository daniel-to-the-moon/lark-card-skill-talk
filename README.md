# 怎样让 AI 做出好看的东西：飞书卡片 Skill

**[⬇ 下载完整 Skill 包（ZIP，4.8 MB）](candidates/2026-12-21-create-theme-card/create-theme-card-iterated-20261221.zip?raw=true)**

<sub>包含卡片 Skill、30 套主题和学习手记模板，不含分享稿和讨论证据。解压后按 `PACKAGE.md` 安装，需要 Node 22.18 或以上。当前是候选版。</sub>

我们让 AI 按「Night Bento」主题做一张学习周报卡片。校验全过，数字全对，封面上却写着两个大字：**Night Bento**。那是模板的名字，和内容毫无关系。

机器能查对错，那好不好看、合不合适，该怎么办？

[![30 套主题宣传片：自动播放的无声预览，点击下载 1080p 有声版](templates/board-themes-30/promo-video/preview.webp)](templates/board-themes-30/promo-video/board-themes-30-promo.mp4?raw=true)

*[组件看板 30 套主题](templates/board-themes-30/)宣传片，58.5 秒。离线渲染，不是飞书截图，数据是模拟的。*

**[⬇ 下载 1080p 有声成片（MP4，26 MB）](templates/board-themes-30/promo-video/board-themes-30-promo.mp4?raw=true)**

[![飞书电脑端暗色实拍：组件看板主题卡片滚动浏览，自动播放的无声预览](docs/images/board-themes/feishu-pc-dark-themes-scroll-preview.webp)](docs/images/board-themes/feishu-pc-dark-themes-scroll.mp4?raw=true)

*飞书电脑端暗色实拍，55.5 秒，无声，数据是模拟的。*

**[⬇ 下载飞书电脑端暗色录屏（MP4，14 MB）](docs/images/board-themes/feishu-pc-dark-themes-scroll.mp4?raw=true)**

## 目录

- [一、为什么卡片 Skill 能自定义主题？](#q1)
- [二、逐项试属性：AI 验证了哪些开发文档没写的样式？](#q2)
- [三、「审美审判」具体怎么工作？](#q3)
  - [检查之前，外观已经由六类文件定下](#rule-files)
  - [四个 AI 做同一道题：变好发生在通过之后](#traces)
- [四、个人怎样用好这个 Skill？](#q4)
- [五、给同样在做「AI 生成好看产物」的人](#q5)
- [六、接下来会怎样？](#q6)

---

<a id="q1"></a>

## 一、为什么卡片 Skill 能自定义主题？

### 换主题，就是换一张颜色表

![动图：左边颜色表的数值先变，右边的卡片随后换成新主题，版式不动](docs/images/four-questions/q1-theme.gif)

卡片里只写颜色编号，颜色本身放在另一张表里。一张主题卡有 112 处用到颜色，却只定义了 16 个。仓库的 30 套主题共用同一套骨架，就是这样换出来的。换色能力来自[飞书](https://open.feishu.cn/document/feishu-cards/enumerations-for-fields-related-to-color)，Skill 补上的是每个颜色的分工。

```js
// 两张卡的正文一样，只写编号
"content": "**<font color='cus-4'>How did today go?</font>**"

// Swiss Lime 的颜色表
"cus-0": {"light_mode": "#F4F4F2", "dark_mode": "#F4F4F2"}   // 画布
"cus-4": {"light_mode": "#0E0E0E", "dark_mode": "#0E0E0E"}   // 主字

// Night Bento 的颜色表
"cus-0": {"light_mode": "#0C0C0F", "dark_mode": "#0C0C0F"}
"cus-4": {"light_mode": "#F4F4F6", "dark_mode": "#F4F4F6"}
```

<sub>节选自 [swiss-lime.json](templates/board-themes-30/swiss-lime.json) 和 [night-bento.json](templates/board-themes-30/night-bento.json)，`//` 是说明。</sub>

<details>
<summary><sub>推演过程</sub></summary>

```text
没有颜色表  →  换主题要改 112 处  →  漏一处就露馅
有了颜色表  →  只改 16 处  →  但 AI 不知道哪个颜色该用在哪
再写明分工  →  画布、正文、按钮各归各位  →  整张卡一起换
```

</details>

<sub>详情：[怎样自己换一套主题](docs/details.md#q1) · [30 套主题](templates/board-themes-30/)</sub>

---

<a id="q2"></a>

## 二、逐项试属性：AI 验证了哪些开发文档没写的样式？

### 清单告诉你可以试什么，截图才告诉你什么是真的

![动图：同一份数据依次换成 9 种样式，最后 20 项测试铺成一面墙，标出没生效和没看到的](docs/images/four-questions/q2-chart-styles.gif)

AI 顺着底层图表库的属性清单往下查，再逐项发到飞书验证。20 项测试用到 102 个属性名，其中 61 个没有在[飞书图表页面](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/chart)出现过，比如参考线、阶梯线和半圆环图。结果 16 项看到效果，2 项没生效，2 项在静态截图里看不出来。

```js
// 生效：画出一条红色虚线作参考线
"markLine": [{
  "y": 29.9,
  "line": {"style": {"stroke": "#F54A45", "lineDash": [4, 4], "lineWidth": 2}},
  …
}]

// 部分生效：数字进了柱子、也加粗了，但白色没生效，显示成黑色
"label": {
  "position": "inside-top",
  "style": {"fontSize": 11, "fontWeight": "bold", "fill": "#FFFFFF"},
  …
}
```

<sub>节选自实验卡 [style-3.json](evidence/t11-chart-styles/style-3.json)、[style-2.json](evidence/t11-chart-styles/style-2.json)，`…` 是省略的字段。</sub>

<details>
<summary><sub>推演过程</sub></summary>

```text
没人要求探索  →  AI 也走熟路：126 个图表只用了 13 种里的 4 种
逐项列出来试  →  找到文档没写的样式
飞书照样接收  →  不等于生效：有 2 项显示出来和写的不一样
所以必须截图  →  有效、无效都记下来，下次不用重试
```

</details>

<sub>详情：[20 项测试的属性和截图](docs/chart-customization.md) · [推演过程和提示词](docs/details.md#q2)</sub>

---

<a id="q3"></a>

## 三、「审美审判」具体怎么工作？

### 不是 AI 打分，而是四道关：前面查对错，最后由人定

![动图：一张有四处毛病的卡片依次过四关，每关圈出一处问题并改掉](docs/images/four-questions/q3-aesthetic-review.gif)

| 关卡 | 谁来看 | 查什么 | 拦下的例子 |
| :--- | :--- | :--- | :--- |
| 1. [格式脚本](candidates/2026-12-21-create-theme-card/files/create-theme-card/scripts/validate_card.ts) | 程序 | 79 条硬规则，如间距、圆角、图标 | 圆角写在不支持的容器上 |
| 2. [审美自评](candidates/2026-12-21-create-theme-card/files/create-theme-card/references/beauty-review.md) | AI | 7 个维度，如首屏、层级、图表 | 第一眼看不到结论 |
| 3. [内容五问](candidates/2026-12-21-create-theme-card/files/create-theme-card/SKILL.md?plain=1#L410-L415) | AI | 结论在最前吗？数字重复吗？标题和图对得上吗？有没有编的内容？明暗都看得清吗？ | 进度条写着 240/240，可是没人给过目标 |
| 4. 飞书截图 | 人 | 飞书里的最终样子 | 封面写着模板名 |

我们把合格的卡每次改坏一处，15 处里脚本只拦住 7 处。文字改成浅灰、编造目标、顺序颠倒，它都放行。全部通过，只说明没犯格式错误。

```text
改坏："padding": "13px"
结果：错误：… keyword=houseRule/spacingGrid message=padding="13px" 含不符合栅格的 13px

改坏："content": "学习目标 240 / 240 分钟"
结果：通过：有效的 card 互动卡片 JSON
```

第二处要靠读懂内容才能发现，所以 `SKILL.md` 里写着这一问：

```markdown
4. 有没有用户没给的目标、人员、事项、按钮或状态？
```

<details>
<summary><sub>推演过程</sub></summary>

```text
让 AI 打总分    →  图片满 3 张就高分  →  塞没用的图也算  →  取消打分
对错分明的问题  →  交给程序，便宜，不会漏
要读懂内容的    →  交给 AI 逐条自查
要看最终画面的  →  只能由人判断
人发现的新问题  →  写成规则，下次在前面拦住
```

</details>

<sub>研究旁证：对着不完美的评分一直优化，[真实质量反而会下降](https://arxiv.org/abs/2210.10760)。</sub>

<sub>详情：[改坏 15 处的完整结果](evidence/rule-coverage-20261221/README.md) · [四关的推演和更多研究](docs/details.md#q3)</sub>

<a id="rule-files"></a>

### 检查之前，外观已经由六类文件定下

![动图：同一份学习数据，从一堆纯文字开始，依次经过内容、排版、主题、图表、封面、偏好六类文件变成完整卡片，最后一类文件只扫描检查](docs/images/four-questions/q7-rule-files.gif)

检查只能拦住错误，不能让卡片变好看。想改外观，先找是哪一步造成的，再改那一步的文件。

颜色不对改主题表，重点不突出先删内容，图表看不清改图表规则。

例如，用户指出封面写着主题名之后，我们改的是 `SKILL.md` 里的这两条：

```markdown
- **保留主题海报，不要整张换掉**：底色、线条和版式都沿用，只把主题名的位置换成这张卡的短标题。
- 主题名（如 Night Bento）是选主题用的编号，不写进封面、标题、`alt` 或正文。
```

<sub>节选自 [SKILL.md](candidates/2026-12-21-create-theme-card/files/create-theme-card/SKILL.md?plain=1#L285)。</sub>

<sub>详情：[每类文件管什么](docs/details.md#rule-files)</sub>

<a id="traces"></a>

### 四个 AI 做同一道题：变好发生在通过之后

![动图：Claude、GPT、Grok、Muse 四条路线先后通过校验，三家在通过之后又改了内容，但都没有换掉封面上的模板名](docs/images/four-questions/q6-agent-traces.gif)

四个 AI 各做 3 张卡，12 张全部通过校验，内容取舍却差得很远：Grok 有一张几乎照搬模板的 191 个组件，GPT 有两张把趋势图删成了一行字。

```js
// Grok 第一版：本周学了 240 分钟，进度条的满格也写成 240
"type": "linearProgress", "min": 0, "max": 240,
"data": {"values": [{"name": "本周", "minutes": 240}]}
```

这段通过了校验。Grok 重读时才发现，满格等于编了一个目标，于是删掉。

<sub>节选自 [card.first.json](evidence/t10-theme-cards/grok/night-bento/card.first.json)，过程见[轨迹](evidence/t10-theme-cards/grok/night-bento/trace.md)。</sub>

换一个新会话，另外两张卡里满格还在。一个会话明白的事，不写进 Skill，下一个会话就不知道。

<sub>每家每套主题只跑了一次，不能用来给模型排名。</sub>

<sub>详情：[四家的原始轨迹和数据](docs/details.md#traces)</sub>

---

<a id="q4"></a>

## 四、个人怎样用好这个 Skill？

### 少说「好看一点」，多说四件事

![动图：填好四件事后生成卡片，指出封面问题，把偏好记下来，下一张直接做对](docs/images/four-questions/q4-how-to-use.gif)

```text
用 create-lark-card 做一张卡片，先不要发送。
给谁看：我自己，每周一早上看。
第一眼要看到：这周比上周多学了 40 分钟。
数据：每天学习分钟数……；课程 25 节，完成 18 节。没给的不要补。
风格：Swiss Lime 的配色和圆角；保留主题海报，标题换成「学习周报」。
```

第一版出来之后，只做三件事：

1. 看飞书里的真实效果，预览图不算数。
2. 一次只改一处，说清位置和现象。
3. 把满意的改法写回去。同样 5 个任务，没有记忆要改 8 处，带着 20 轮记忆只要改 1 处。

记下来的偏好就是这样的几行字，下次生成前先读：

```markdown
- [accent] 团队换了视觉规范：从现在起统一用奶黄色（accent 用 butter），不再用薄荷色。（提过 2 次，最近第 13 轮）
- [summary] 会话摘要请统一写成「学习手记 · 标题」，例如「学习手记 · 本周学习小结」。（提过 1 次，最近第 1 轮）
```

<sub>节选自实验第 20 轮后的 [notes.md](evidence/2026-12-16-memory/v2/snap/i20/notes.md)。</sub>

<details>
<summary><sub>推演过程</sub></summary>

```text
不说给谁看    →  写成公告腔
不说第一眼    →  所有数字一样大
不说数据边界  →  补一个你没给过的目标
不说风格      →  退回默认样子
```

</details>

<sub>第 3 条来自[记忆实验](docs/skill-memory.md)，用户意见是模拟的，结果偏乐观。</sub>

<sub>详情：[两种说法的对比](docs/details.md#q4) · [提示词手册](docs/prompt-guide.md)</sub>

---

<a id="q5"></a>

## 五、给同样在做「AI 生成好看产物」的人

### 把「好看」拆成三份：机器查、AI 自查、人来定

每次把「人来定」里能说清的部分，往前挪一点。

- 设计师：除了效果图，再交一张变量表，写清每个变量用在哪、不能怎么用。
- 写 Skill 的人：规则要来自真实的翻车，不要凭想象写。
- 产品经理：先写清「第一眼看到什么」。很多「不好看」，其实是没有重点。
- 做评测的人：别把「合规」和「好看」加成一个分。

可以从一件小事开始：找出最近一次「AI 做得不对，但检查全过了」的例子，写下是谁发现的，下次能不能更早发现。

<sub>详情：[展开说明，以及前端和团队负责人的部分](docs/details.md#q5)</sub>

---

<a id="q6"></a>

## 六、接下来会怎样？

### 「还行」会越来越便宜，知道自己要什么会越来越值钱

![动图：30 套主题排成一面墙，20 个圆点落在不同的卡片上，最后留下其中一张](docs/images/four-questions/q5-taste.gif)

- 界面会由 AI 当场生成。2026 年 1 月，MCP Apps 成为 [MCP 的第一个官方扩展](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)，工具可以直接在对话里返回能操作的界面。
- AI 开始看自己画的东西。有研究让视觉模型看网页截图再修改，[三轮后表现最多提高 17.8%](https://arxiv.org/abs/2604.05839)。
- 审美不会收敛成一个答案。20 位专业设计师比较 AI 生成的界面，[一致性系数只有 0.25](https://arxiv.org/abs/2511.20513)，1 才是完全一致。

连专业设计师都很难达成一致，所以更有价值的，可能不是最懂审美的 AI，而是懂你的 AI。

那张写着 Night Bento 的封面，四个 AI 都交了出来。看出问题的是人，记住这件事的是 Skill。

### 好看没有标准答案，但你可以把自己的那一份教给它

<sub>外部研究的数字来自论文摘要，没有复现。[全部参考资料](docs/sharing.md#参考资料)</sub>

---

[完整的事实、依据和推演](docs/details.md) · [全部文档](docs/README.md)
