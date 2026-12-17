# 「学习手记」六种主题：海报、图标与卡片同一画风

2026-12-17 做的一组主题样例。「学习手记」模板有两种布局：小结卡（单列，带海报、指标、环形图和折线图）和看板（三列宽版）。每种主题给这两种布局各出一张卡，并配一张海报、四个看板图标，海报和图标用同一套画法。六种主题一共 12 张卡、6 张海报、24 个图标。

看板后来加了人员组件，「新增笔记」后面的数量改成圆形数字角标，卡片名称也改叫「组件看板」，见第 6 节。小结卡没有改，名称仍是「学习手记」。

**测了什么**　12 张卡都通过了 Skill 校验器，然后发到飞书私聊，在**飞书电脑端（Mac）浅色模式**下截图。手机端和飞书暗色模式都**没测**。

![六种主题的看板，飞书电脑端浅色实拍](images/study-notes-themes/overview-boards.png)

## 1. 六种主题

| 主题 | 画法 | 海报 | 图标 |
| :--- | :--- | :--- | :--- |
| Wellness Planner | 柔和：渐变底块，软阴影 | 粉、黄、绿渐变底，斜放的「市场营销」票根，磨砂玻璃质感的「目标人群」块 | 粉彩渐变底块；扩音器块用黄色，统计图块用粉色 |
| Editorial Forest | 印刷：细墨线，平涂 | 报头「STUDY NOTES」，纸色票根，「统计学」块 | 纸色或粉色底块，森林绿描边 |
| Neo-Grid Bold | 粗野主义：粗黑描边，硬投影 | 网格纸底，超大「03」，黑色 MARKETING 条 | 荧光柠檬绿底块，粗黑描边加硬投影 |
| Handdrawn Dark | 手绘：线条带抖动 | 深色渐变底，「Chapter 03」，手绘下划线，靶心「目标人群」块，星芒 | 深色底块，淡紫色抖动边框 |
| Court Press | 运动：平涂，方角 | 绿色球场块和白色场线，粉色斜体「03」，速度线，白色票根 | 粉色或绿色方角底块，带一道白色斜条 |
| Macchiato | 单色：只用线条 | 杏仁色颗粒底，「STUDY NOTES · No. 03」，宋体票根，「随堂测验」块，两道很淡的杯印 | 杏仁色底块，灰褐描边，图形用浓缩咖啡色线条画 |

六种主题的名字和基础色（画布、文字、强调色）都取自 Skill 自定义视觉（custom-visual）里的同名子主题。这次做的是两件事：把基础色按模板各处的用途分到 13 个颜色上（见第 3 节），再给每种主题画一套海报和图标。

![每行是一种主题：左边海报，右边四个看板图标（扩音器、统计图、进度环、测验纸）](images/study-notes-themes/overview-art.png)

## 2. 海报和图标怎样保持同一画风

画图脚本是 [samples/study-notes-themes/draw_theme_art.py](../samples/study-notes-themes/draw_theme_art.py)，海报和图标都由它画。

- **形状只定义一次。** 扩音器、统计图、进度环、测验纸和靶心五个图形，都在同一个 0–100 的坐标格里定义。
- **每种主题一支“画笔”。** 画笔决定描边粗细、填色方式、阴影、抖动和底块形状。海报里的图标块和看板图标调用同一个函数，所以同一主题里，海报上的「目标人群」靶心和看板上的扩音器画法一样。
- **图标底色等于它在卡片里落的那个面。** 模板的图标都不透明，用 `crop_top` 裁切。所以落在内层小格（`cus-2`）上的图标，底色就画成 `cus-2`；落在格子卡面（`cus-1`）上的进度环，底色就画成 `cus-1`。这样图标边上不会多出一个方块。
- **尺寸跟模板的图片位一致。** 海报 1540×580（77:29），图标 256×256（1:1）。在卡片里，市场营销和统计学图标显示为 44px，测验纸 54px，进度环 24px。

重新出图：

```bash
python3 samples/study-notes-themes/draw_theme_art.py out
python3 samples/study-notes-themes/draw_theme_art.py out court-press macchiato
```

需要 Pillow 和 macOS 自带字体（黑体、宋体、Avenir Next、Didot、Chalkboard）。输出是 `out/art/<主题>.png` 和 `out/art/<主题>-icon-{megaphone,stats,progress,quiz}.png`。

## 3. 颜色 token 对照

模板的布局不动，只换 13 个自定义颜色。每个颜色的 `light_mode` 和 `dark_mode` 写同一个值，所以飞书切到暗色时卡片外观不变（暗色模式没测）。

| token | 用在哪里 | Wellness | Forest | Neo-Grid | Handdrawn | Court | Macchiato |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cus-0` | 卡片画布 | `#F7F1E3` | `#EFE7D4` | `#ECECE8` | `#05060A` | `#F2EFE6` | `#EDE7DD` |
| `cus-1` | 卡面、看板每一格 | `#FFFAF2` | `#F7F2E5` | `#F5F4EF` | `#0D0F18` | `#FFFFFF` | `#F5F1EA` |
| `cus-2` | 内层小格（指标、科目、测验） | `#F6EFE0` | `#E8DFC9` | `#FFFFFF` | `#181B28` | `#EEF3E6` | `#E5DECF` |
| `cus-3` | 次要文字 | `#746C5B` | `#2E4A2A` | `#696964` | `#BEBEC6` | `#567046` | `#6E6558` |
| `cus-4` | 主文字 | `#27301E` | `#1A1A17` | `#0A0A0A` | `#F8F8F8` | `#2F4224` | `#25211B` |
| `cus-5` | 笔记格一、折叠面板底 | `#F3D95F` | `#E89CB1` | `#E6FF3D` | `#30286E` | `#F5D0E0` | `#E2D6C2` |
| `cus-6` | 笔记格二 | `#F6D6E2` | `#F3D4DC` | `#F2FFA0` | `#462C1E` | `#D6E8C8` | `#D8CDBC` |
| `cus-7` | 小结的高亮条、看板折叠面板标题条 | `#FAE896` | `#F1C6D2` | `#E6FF3D` | `#2E2668` | `#F0BED3` | `#DACCB4` |
| `cus-8` | 按钮底 | `#25351F` | `#2E4A2A` | `#0A0A0A` | `#F8F8F8` | `#547C3E` | `#25211B` |
| `cus-9` | 按钮文字 | `#FFF8EE` | `#EFE7D4` | `#E6FF3D` | `#000000` | `#FFFFFF` | `#EDE7DD` |
| `cus-10` | 答对比例（81%） | `#667242` | `#2E4A2A` | `#287828` | `#AAE68C` | `#547C3E` | `#5C6446` |
| `cus-11` | 需复习比例（19%）、「日程」标签、看板「新增笔记」数字角标 | `#BE5A37` | `#A83E34` | `#C8321E` | `#FC753D` | `#C84678` | `#96523A` |
| `cus-12` | 柱状图里非最高的柱 | `#E7DCC9` | `#D6CBB2` | `#0A0A0A` | `#303444` | `#D6E2CC` | `#D6CEC0` |

自定义字号也叫 `cus-11`、`cus-12`、`cus-13`，但和颜色是两套名字，互不影响。图表画布用它所在格子的颜色，最高的那根柱、折线峰值标记用主题的强调色。

## 4. 指标格的改动

模板原版小结卡里，「已学 / 待学 / 课程共」是三个分栏，每栏各带底色。校验器的 `houseRule/columnSurfaceOwnership` 不允许这样写，会拦下来。这次把三栏放进同一个 `interactive_container`，底色只写在容器上，分栏本身不带底色。在飞书里看起来是一块带三列数字的格子，见下面的小结卡截图。

## 5. 飞书电脑端截图

截图方法：卡片发到和机器人的私聊里，在飞书 Mac 端浅色模式下用 PageDown 逐屏截图，拼接后按卡片边缘裁切，裁掉了消息旁的头像、名字和聊天背景。看板里人员组件显示的是真实成员头像，截图里换成了灰色占位头像，位置和大小不变。悬停时出现的工具条、图片说明浮层不在截图里。右下角「跳到最新」按钮盖住的那一条，用同一张卡错开位置的另一张截图补上。

| 主题 | 小结卡 | 看板 |
| :--- | :--- | :--- |
| Wellness Planner | ![](images/study-notes-themes/wellness-planner-summary-pc-light.png) | ![](images/study-notes-themes/wellness-planner-board-pc-light.png) |
| Editorial Forest | ![](images/study-notes-themes/editorial-forest-summary-pc-light.png) | ![](images/study-notes-themes/editorial-forest-board-pc-light.png) |
| Neo-Grid Bold | ![](images/study-notes-themes/neo-grid-bold-summary-pc-light.png) | ![](images/study-notes-themes/neo-grid-bold-board-pc-light.png) |
| Handdrawn Dark | ![](images/study-notes-themes/handdrawn-dark-summary-pc-light.png) | ![](images/study-notes-themes/handdrawn-dark-board-pc-light.png) |
| Court Press | ![](images/study-notes-themes/court-press-summary-pc-light.png) | ![](images/study-notes-themes/court-press-board-pc-light.png) |
| Macchiato | ![](images/study-notes-themes/macchiato-summary-pc-light.png) | ![](images/study-notes-themes/macchiato-board-pc-light.png) |

| 视图 | 结果 |
| :--- | :--- |
| 飞书电脑端 · 浅色 | 12 张都看过：海报、图标、图表正常显示，颜色和本页 token 表一致；看板的头像和数字角标正常显示 |
| 飞书电脑端 · 暗色 | 没测 |
| 飞书手机端 · 浅色 | 没测 |
| 飞书手机端 · 暗色 | 没测 |

## 6. 看板的人员组件和数字角标

脚本是 [samples/study-notes-themes/add_people.py](../samples/study-notes-themes/add_people.py)，输入加人员组件之前的看板 JSON，输出现在仓库里的看板。

**最后定下的放法**

| 位置 | 组件 | 设置 |
| :--- | :--- | :--- |
| 「课程完成度」标题行右上角 | `person_list`，三个人 | 只显示头像，`size: extra_small`；头像放在 72px 宽的右对齐列里 |
| 「最近练习」两个科目小格，科目名正下方 | 每格一个 `person` | 只显示头像，`size: small`，不加底座 |
| 「新增笔记」标题后面 | 圆形数字角标 | 实心圆圈数字字符（❷），颜色用 `cus-11`，字号 `heading` |

试过但没有采用的放法：单独一张「学习小组」卡、日程格里的头像、测验格里的「出题人」胶囊、科目小格里带名字的人员胶囊。前三种去掉，是为了把人员只放在右上角；带名字的胶囊在 Handdrawn Dark 上看不清（胶囊里的名字是飞书默认的深色字，落在深色小格上），垫一块浅色底能看清，但最后改成只显示头像，就不需要垫底了。

**人员 ID 用哪种**　`person` 和 `person_list` 接受 open_id、union_id、user_id。open_id 跟着应用走：用另一个应用（比如命令行工具）查到的 open_id，换成发卡机器人发送时对不上。这次用的是 union_id，同一个开发者名下的应用通用，用机器人发卡时名字和头像都正常显示。查群成员可以调群成员接口 `GET /open-apis/im/v1/chats/<群 ID>/members`，带 `member_id_type=union_id`；机器人需要 `im:chat.members:read` 权限，没有的话可以用有这个权限的用户身份查。

**数字角标为什么用字符**　先试了用 `interactive_container` 画一个圆：

- 写 px 宽高，校验器 `houseRule/interactiveContainerDimension` 不允许，容器宽只能是 auto 或 fill，高只能是 auto；
- 把带底色的容器单独放进一列，`houseRule/columnSurfaceOwnership` 也会拦；
- 外面再套一层容器能过校验，但飞书发送时报 200450「container exceeds the maximum number of occurrences」，这张看板的容器已经很多了。

所以改用 Unicode 的实心圆圈数字（❶–❿、⓫–⓴），只能表示 1–20。字形来自系统字体，不同设备上圆的粗细会略有差别。

**碰到的其他校验规则**　「课程完成度」标题行原来是图标、标题两列，加上头像会变成三列；三列以上的分栏必须写 `flex_mode: "stretch"`（`houseRule/mobileColumnStack`），手机上会拆成三行。所以把图标和标题收进一列，整行仍是两列。

## 7. 怎样用这些卡

卡片 JSON 在 [samples/study-notes-themes/](../samples/study-notes-themes/)，每种主题两份：`<主题>.summary.card.json` 和 `<主题>.board.card.json`。图片键都是占位符，要先把图片上传到**你自己的机器人**，换成真实键再发送：

| 占位符 | 换成哪张图上传后的键 |
| :--- | :--- |
| `img_BIND_REQUIRED_poster_<主题>` | `docs/images/study-notes-themes/art/<主题>.png`，小结卡和看板都用 |
| `img_BIND_REQUIRED_icon_<主题>_megaphone` | `art/<主题>-icon-megaphone.png` |
| `img_BIND_REQUIRED_icon_<主题>_stats` | `art/<主题>-icon-stats.png` |
| `img_BIND_REQUIRED_icon_<主题>_progress` | `art/<主题>-icon-progress.png` |
| `img_BIND_REQUIRED_icon_<主题>_quiz` | `art/<主题>-icon-quiz.png` |

占位符里主题名的连字符写成下划线，例如 `court-press` 写成 `court_press`。真实图片键跟着机器人走，不要提交到仓库。

看板里还有三个人员占位符，换成真实的人员 ID（推荐 union_id，见第 6 节）：

| 占位符 | 出现在哪里 |
| :--- | :--- |
| `BIND_REQUIRED_member_1` | 「课程完成度」右上角第一个头像，建议填收卡人本人 |
| `BIND_REQUIRED_member_2` | 右上角第二个头像，以及「市场营销」小格 |
| `BIND_REQUIRED_member_3` | 右上角第三个头像，以及「统计学」小格 |

真实人员 ID 同样不要提交到仓库。换完键后再跑一次校验器，然后按 Skill 的发送流程发。

## 8. 局限

- 海报上的中文（「市场营销」「目标人群」等）是画进图片里的，改文案要重新出图。图片的说明文字（alt）写在卡片 JSON 里。
- 进度环在卡片里只有 24px，细节会糊，所以只保留了环和对勾。
- 画图脚本依赖 macOS 自带字体，换到其他系统需要改字体路径。
- 数字角标只支持 1–20，见第 6 节。
- 人员组件只有在发卡机器人能看到这些人时才显示头像。
- 暗色模式和手机端都没测。按设计，暗色下外观和浅色一样；这一点要等真机截图确认。
