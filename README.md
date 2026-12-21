# 怎样让 AI 做出好看的东西：飞书卡片 Skill

**[⬇ 下载完整 Skill 包（ZIP，4.8 MB）](candidates/2026-12-21-create-theme-card/create-theme-card-iterated-20261221.zip?raw=true)**

<sub>包含卡片 Skill、30 套主题和学习手记模板，不含分享稿和讨论证据。解压后按 `PACKAGE.md` 安装，需要 Node 22.18 或以上。当前是候选版。</sub>

我们让 AI 按「Night Bento」主题做一张学习周报卡片。校验全过，数字全对，封面上却写着两个大字：**Night Bento**。那是模板的名字，和内容毫无关系。

机器能查对错，那好不好看、合不合适，该怎么办？

[![30 套主题宣传片：自动播放的无声预览，点击下载 1080p 有声版](templates/board-themes-30/promo-video/preview.webp)](templates/board-themes-30/promo-video/board-themes-30-promo.mp4?raw=true)

*[组件看板 30 套主题](templates/board-themes-30/)宣传片，58.5 秒。*

**[⬇ 下载 1080p 有声成片（MP4，26 MB）](templates/board-themes-30/promo-video/board-themes-30-promo.mp4?raw=true)**

[![飞书电脑端暗色实拍：组件看板主题卡片滚动浏览，自动播放的无声预览](docs/images/board-themes/feishu-pc-dark-themes-scroll-preview.webp)](docs/images/board-themes/feishu-pc-dark-themes-scroll.mp4?raw=true)

*飞书电脑端暗色实拍，55.5 秒。*

**[⬇ 下载飞书电脑端暗色录屏（MP4，14 MB）](docs/images/board-themes/feishu-pc-dark-themes-scroll.mp4?raw=true)**

## 目录

- [一、为什么卡片 Skill 能自定义主题？](#q1)
- [二、逐项试属性：AI 验证了哪些开发文档没写的样式？](#q2)
- [三、「审美审判」具体怎么工作？](#q3)
- [延伸一：检查之前，哪些文件决定了卡片外观？](#rule-files)
- [延伸二：四个 AI 做同一道题的行动轨迹](#traces)
- [四、个人怎样用好这个 Skill？](#q4)
- [五、给同样在做「AI 生成好看产物」的人](#q5)
- [六、接下来会怎样？](#q6)

---

<a id="q1"></a>

## 一、为什么卡片 Skill 能自定义主题？

**一句话：卡片里写的是颜色编号，颜色本身放在另一张表里。换主题，就是换这张表。**

![动图：左边颜色表的数值先变，右边的卡片随后换成新主题，版式不动](docs/images/four-questions/q1-theme.gif)

### 事实

飞书卡片允许在开头定义一组自己的颜色，后面的组件只引用编号。这是[飞书官方文档](https://open.feishu.cn/document/feishu-cards/enumerations-for-fields-related-to-color)写明的能力，不是这个 Skill 发明的。

我们数过 [30 套主题](templates/board-themes-30/)中的 `night-bento`：整张卡有 112 处用到颜色编号，但只定义了 16 个颜色。30 份卡片的组件骨架完全相同，变的是颜色、圆角和配图。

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

### 推演过程

**如果没有这张表会怎样？** 换一次主题要改 112 处。改漏一处，就会出现「整张卡是深色，角落里还有一块白」。有了表，只改 16 处。

**有了表就够了吗？** 还不够。只给一串颜色，AI 可能拿按钮的颜色去写正文。所以 [`themes.json`](templates/board-themes-30/themes.json) 给每个颜色写了分工：画布、卡面、主要文字、按钮等。

**还剩什么？** 剩下编号管不到的地方：图表颜色要单独替换，圆角只有部分容器支持，封面是图片。封面上的模板名就是这样漏过去的。

所以，飞书提供了「可以换」的位置，主题表规定「换成什么」，Skill 负责「别漏掉」。

<sub>更多：[怎样自己换一次主题](docs/details.md#q1)</sub>

---

<a id="q2"></a>

## 二、逐项试属性：AI 验证了哪些开发文档没写的样式？

**一句话：飞书的图表页面只教你怎么画出一张图。AI 顺着底层图表库的属性清单往下查，把能改的部分列出来，再逐项发到飞书验证。**

![动图：同一份数据依次换成 9 种样式，最后 20 项测试铺成一面墙，标出没生效和没看到的](docs/images/four-questions/q2-chart-styles.gif)

### 事实

飞书的图表组件建立在开源图表库 VChart 上。[飞书图表页面](https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/chart)给出了 13 种图表的示例，更细的属性没有展开。我们让 AI 去读 VChart 的类型定义，做成 20 项测试。测试用到 102 个属性名，其中 61 个没有在飞书的页面里出现过。

| 图表的哪个部分 | 飞书页面没写、实测有效的样式 | 属性 |
| :--- | :--- | :--- |
| 柱子 | 虚线描边、背景槽 | `lineDash`、`barBackground` |
| 折线 | 平滑或阶梯，换数据点形状 | `curveType`、`symbolType` |
| 环图 | 扇区留缝，改成半圆 | `padAngle`、`startAngle` |
| 文字 | 副标题，给数字加单位 | `subtext`、`formatter` |
| 标注 | 参考线，标出一段区域 | `markLine`、`markArea` |
| 自由绘制 | 在图上加矩形、文字和符号 | `customMark` |

20 项里，16 项看到效果，2 项没生效，2 项在静态截图里看不出来。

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

### 推演过程

**为什么要查到底层去？** 一个组件能做什么，取决于画它的那个库，不取决于介绍它的那一页。

**为什么这件事适合 AI？** 人也能查，只是不划算：属性一层套一层，还要逐个写配置、发送、看效果。AI 的优势不是更懂审美，而是不怕枯燥。

**那 AI 会主动去试吗？** 不会。30 套模板也是 AI 做的，里面有 126 个图表，却只用了 13 种里的 4 种。是「逐项列出来再试」这个做法起了作用。

**列在清单里，就等于能用吗？** 也不等于。飞书照样接收，没有报错，显示出来却可能不一样。清单只告诉你可以试什么，截图才告诉你什么是真的。

<sub>更多：[20 项测试的属性和截图](docs/chart-customization.md) · [可以直接复制的查询提示词](docs/details.md#q2)。手机端还没测。</sub>

---

<a id="q3"></a>

## 三、「审美审判」具体怎么工作？

**一句话：它不是一个打分的 AI 评委，而是四道关。越靠前越像质检，越靠后越像审美。**

![动图：一张有四处毛病的卡片依次过四关，每关圈出一处问题并改掉](docs/images/four-questions/q3-aesthetic-review.gif)

### 事实

| 关卡 | 谁来看 | 查什么 | 拦下的例子 |
| :--- | :--- | :--- | :--- |
| 1. [格式脚本](candidates/2026-12-21-create-theme-card/files/create-theme-card/scripts/validate_card.ts) | 程序 | 79 条硬规则，如间距、圆角、图标 | 圆角写在不支持的容器上 |
| 2. [审美自评](candidates/2026-12-21-create-theme-card/files/create-theme-card/references/beauty-review.md) | AI | 7 个维度，如首屏、层级、图表 | 第一眼看不到结论 |
| 3. [内容五问](candidates/2026-12-21-create-theme-card/files/create-theme-card/SKILL.md?plain=1#L410-L415) | AI | 结论在最前吗？数字重复吗？标题和图对得上吗？有没有编的内容？明暗都看得清吗？ | 进度条写着 240/240，可是没人给过目标 |
| 4. 飞书截图 | 人 | 飞书里的最终样子 | 封面写着模板名 |

第一关不通过，卡片不能交付。第二、三关靠 AI 逐条自查，没有程序强制。第四关必须有人看。

### 推演过程

**为什么不直接让 AI 打分？** 早期版本这么做过，后来删掉了。分数很容易骗：图片满 3 张就能拿高分，塞 3 张没用的图也算。研究也发现，对着不完美的评分一直优化，[真实质量反而会下降](https://arxiv.org/abs/2210.10760)。

**为什么要分成四关？** 因为问题的性质不同。圆角写错位置，对错分明，交给程序最便宜。「第一眼看不到结论」需要读懂内容，AI 可以查。「封面和内容没关系」要看到最终画面，还要知道这张卡给谁看，目前只有人能可靠地判断。

**脚本能拦住多少？** 我们把合格的卡每次改坏一处，15 处里拦住 7 处，放行 8 处：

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

**人看出问题之后呢？** 写成规则，往前挪。每一轮都让第四关少看一类问题，这才是「审判」真正进步的方式。

<sub>更多：[改坏 15 处的完整结果](evidence/rule-coverage-20261221/README.md) · [用一张真实的卡走完四关](docs/details.md#q3)</sub>

---

<a id="rule-files"></a>

## 延伸一：检查之前，哪些文件决定了卡片外观？

**一句话：校验脚本（`validate_card.ts`）和审美自检（`beauty-review.md`）只负责检查。卡片长什么样，在检查之前就由另外六类文件定下了。**

![动图：同一份学习数据，从一堆纯文字开始，依次经过内容、排版、主题、图表、封面、偏好六类文件变成完整卡片，最后一类文件只扫描检查](docs/images/four-questions/q7-rule-files.gif)

### 事实

| 管什么 | 主要文件 | 在卡片上看到的变化 |
| :--- | :--- | :--- |
| 写什么 | [`content.md`](candidates/2026-12-21-create-theme-card/files/create-theme-card/references/content.md)、[`SKILL.md`](candidates/2026-12-21-create-theme-card/files/create-theme-card/SKILL.md) 里的模块取舍 | 结论提前，没数据的模块消失 |
| 怎么排 | `SKILL.md`；多图时用 [`plan_image_layout.mjs`](candidates/2026-12-21-create-theme-card/files/create-theme-card/scripts/plan_image_layout.mjs) | 标准宽度，借用看板模板时最多两栏，多张图对齐等高 |
| 穿什么 | [`themes.json`](templates/board-themes-30/themes.json) 和 30 套模板；另有 3 种内置风格 | 颜色、圆角、整体气质 |
| 怎么画 | [`chart.md`](candidates/2026-12-21-create-theme-card/files/create-theme-card/references/schema/chart.md)；`card-schema.json` 规定有哪些字段可用 | 图表类型、柱顶数字、底色 |
| 配什么图 | [封面工具](templates/board-themes-30/make-cover.mjs)；201 个图标 | 封面图形、图标风格 |
| 你的偏好 | 学习手记模板的 [`notes.md` 和 `rubric.json`](templates/study-notes-card/memory/README.md) | 强调色、标题长度、模块顺序 |
| 查一遍 | `validate_card.ts`、`beauty-review.md`、`SKILL.md` 里的五问 | 不直接改画面，不合格就退回去改 |

### 推演过程

**它们影响外观的方式一样吗？** 不一样，可靠程度依次不同：

1. 直接决定结果。主题表里写着什么颜色，卡片就是什么颜色。
2. 靠 AI 照着做。「结论放最前」写在说明文字里，AI 读到了、没忘记，才会生效。
3. 做错了会被拦。校验脚本不会让卡片变好看，只能挡住一部分难看的写法。

**规则写在哪里重要吗？** 重要。柱顶数字怎么写才清楚，仓库里早有答案，但写在另一种风格的文件里，AI 没去读，截图里数字就糊成一团。挪进所有图表都要读的 `chart.md` 后，才开始起作用。

**想改外观，先改哪个文件？** 先问这个问题是哪一步造成的，再改那一步的文件。比如用户指出封面写着主题名，我们改的是 `SKILL.md` 里的这两条：

```markdown
- **保留主题海报，不要整张换掉**：底色、线条和版式都沿用，只把主题名的位置换成这张卡的短标题。
- 主题名（如 Night Bento）是选主题用的编号，不写进封面、标题、`alt` 或正文。
```

<sub>节选自 [SKILL.md](candidates/2026-12-21-create-theme-card/files/create-theme-card/SKILL.md?plain=1#L285)。</sub>

<sub>更多：[想改外观，先改哪个文件](docs/details.md#rule-files)</sub>

---

<a id="traces"></a>

## 延伸二：四个 AI 做同一道题的行动轨迹

**一句话：四个 AI 都通过了校验，真正让卡片变好的修改，大多发生在通过之后。**

![动图：Claude、GPT、Grok、Muse 四条路线先后通过校验，三家在通过之后又改了内容，但都没有换掉封面上的模板名](docs/images/four-questions/q6-agent-traces.gif)

### 事实

Claude、GPT、Grok、Muse 用同一段提示词、同一个 Skill 包，各做 3 套主题的学习周报。12 张卡最后全部通过校验。

| | Claude | GPT | Grok | Muse |
| :--- | :--- | :--- | :--- | :--- |
| 首次校验没过 | 2 张 | 3 张 | 0 张 | 2 张 |
| 通过之后又改了 | 1 张 | 0 张 | 3 张 | 1 张 |
| 组件数（模板是 191 个） | 55 / 65 / 49 | 47 / 38 / 27 | 191 / 125 / 185 | 195 / 73 / 95 |
| 原始轨迹 | [讨论记录](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/46#issuecomment-7914285848) | [文件](evidence/t10-theme-cards/gpt) | [文件](evidence/t10-theme-cards/grok) | [文件](evidence/t10-theme-cards/muse) |

### 推演过程

![动图：两张卡都通过校验，Grok 的卡把 240 写了 5 次，GPT 的卡把趋势图写成几行字；接着 Grok 重读另一张卡，发现满格进度条等于编了一个目标，把它删掉](docs/images/four-questions/q8-after-pass.gif)

**一次通过，说明做得更好吗？** 不一定。Grok 三张都一次通过，其中一张的组件数和模板一模一样，同一个「240」出现了 5 次。GPT 走向另一头，有两张把每天的趋势图换成了几行文字。一个太满，一个太空，校验器都放行了。

**那改进发生在哪？** 发生在通过之后又读一遍的时候。Grok 的另一张卡里，进度条是满的，等于说目标就是 240 分钟，可是没人给过目标，于是它删掉了这一条：

```js
// Grok 第一版：本周学了 240 分钟，进度条的满格也写成 240
"type": "linearProgress", "min": 0, "max": 240,
"data": {"values": [{"name": "本周", "minutes": 240}]}
```

<sub>节选自 [card.first.json](evidence/t10-theme-cards/grok/night-bento/card.first.json)，过程见[轨迹](evidence/t10-theme-cards/grok/night-bento/trace.md)。</sub>

**学到的经验会留下来吗？** 不会自动留下。Grok 的另外两张卡是独立会话，满格仍然在。一个会话明白的事，下一个会话并不知道，除非写进 Skill。

**于是我们改了什么？** 把「通过之后再读一遍」写成了第三关的五个问题。之后用 3 个没有前文的会话重做，没有再出现编造的目标，见[验收记录](docs/iterations/2026-12-21-create-theme-card.md)。

<sub>每家每套主题只跑了一次，不能用来给模型排名。更多：[怎样记录轨迹，以及数据边界](docs/details.md#traces)</sub>

---

<a id="q4"></a>

## 四、个人怎样用好这个 Skill？

**一句话：少说「好看一点」，多说四件事：给谁看、第一眼看什么、有什么数据、什么风格。**

![动图：填好四件事后生成卡片，指出封面问题，把偏好记下来，下一张直接做对](docs/images/four-questions/q4-how-to-use.gif)

### 直接复制这段

```text
用 create-lark-card 做一张卡片，先不要发送。
给谁看：我自己，每周一早上看。
第一眼要看到：这周比上周多学了 40 分钟。
数据：每天学习分钟数……；课程 25 节，完成 18 节。没给的不要补。
风格：Swiss Lime 的配色和圆角；保留主题海报，标题换成「学习周报」。
```

### 推演过程

**为什么是这四件事？** 倒过来想，AI 做错时错在哪。不知道给谁看，就写成公告腔。不知道第一眼看什么，就把所有数字排得一样大。没说数据边界，就补一个你没给过的目标。没说风格，就退回默认样子。

**说不清风格怎么办？** 让它一次出三版，你来挑。挑比描述容易。

**为什么一次只改一处？** 一次改三处，变好了不知道是哪处起了作用。说清位置和现象就够了，比如「封面和内容没关系」。

**为什么要写回去？** AI 不会自己记住上次的教训。我们模拟了 20 轮使用：同样 5 个任务，没有记忆要改 8 处，带着记忆只要改 1 处。记下来的就是这样的几行字：

```markdown
- [accent] 团队换了视觉规范：从现在起统一用奶黄色（accent 用 butter），不再用薄荷色。（提过 2 次，最近第 13 轮）
- [summary] 会话摘要请统一写成「学习手记 · 标题」，例如「学习手记 · 本周学习小结」。（提过 1 次，最近第 1 轮）
```

<sub>节选自实验第 20 轮后的 [notes.md](evidence/2026-12-16-memory/v2/snap/i20/notes.md)。</sub>

### 每次照着做

1. 用上面的模板说清四件事。
2. 发给自己，在飞书里看真实效果，预览图不算数。
3. 对照原文核一遍数字。
4. 指出一处最不满意的地方，改完再看下一处。
5. 把满意的改法写回去。

<sub>[记忆实验](docs/skill-memory.md)里的用户意见是模拟的，结果偏乐观。更多：[同一个需求，两种说法](docs/details.md#q4) · [提示词手册](docs/prompt-guide.md)</sub>

---

<a id="q5"></a>

## 五、给同样在做「AI 生成好看产物」的人

**一句话：把「好看」拆成三份：机器能查的、AI 能自查的、只有人能定的。然后每次把第三份里能说清的部分，往前挪一点。**

网页、幻灯片、海报和报表，遇到的问题和卡片很像。

- **设计师：交付规则，不只交付效果图。** 除了设计稿，再交一张变量表，写清每个变量的用途，和「不能怎么用」。
- **写 Skill 的人：规则要来自真实的翻车。** 凭想象写的规则往往又多又空，还会占满 AI 的注意力。能用脚本查的，就交给脚本。
- **产品经理：先写清「第一眼看到什么」。** 把「学习时长 240 分钟」换成「比上周多学 40 分钟」，不改任何颜色，读者就更容易明白。
- **做评测的人：别把「合规」和「好看」加成一个分。** 如果只考核首次通过率，得分最高的会是几乎照搬模板的那一家。

### 如果只能先做一件事

找出最近一次「AI 做得不对，但所有检查都通过了」的例子。写下是谁发现的、怎么发现的、下次能不能更早发现。

<sub>更多：[给前端、平台开发和团队负责人的建议](docs/details.md#q5)</sub>

---

<a id="q6"></a>

## 六、接下来会怎样？

**一句话：做到「大多数人觉得还行」会越来越便宜，知道自己要什么会越来越值钱。**

![动图：30 套主题排成一面墙，20 个圆点落在不同的卡片上，最后留下其中一张](docs/images/four-questions/q5-taste.gif)

**界面会越来越多地由 AI 当场生成。** 2026 年 1 月，MCP Apps 成为 [MCP 的第一个官方扩展](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)，工具可以直接在对话里返回能操作的界面。今天在卡片上遇到的问题，以后会出现在更多产品里。

**AI 开始看自己画出来的东西。** 有研究让视觉模型看网页截图、提意见、再修改，[三轮后表现最多提高 17.8%](https://arxiv.org/abs/2604.05839)。我们的第四关，也会有一部分交给机器先看。

**审美不会收敛成一个标准答案。** 20 位专业设计师比较 AI 生成的界面，[一致性系数只有 0.25](https://arxiv.org/abs/2511.20513)，1 才是完全一致。更有价值的可能不是最懂审美的 AI，而是懂你的 AI。

### 最后

那张写着 Night Bento 的封面，四个 AI 都交了出来。看出问题的是人，记住这件事的是 Skill。

**好看没有标准答案，但你可以把自己的那一份教给它。**

<sub>外部研究的数字来自论文摘要，没有复现。更多：[趋势的展开说明](docs/details.md#q6) · [全部参考资料](docs/sharing.md#参考资料)</sub>

---

[完整的事实、依据和推演](docs/details.md) · [全部文档](docs/README.md)
