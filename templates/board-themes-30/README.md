# 组件看板 · 30 套主题模板

同一套三栏看板结构，30 套主题。每套主题包括：

- 19 个颜色值：15 个卡片颜色位（c0–c14）和 4 个图表颜色（s、t、p、pt），每个位置的含义见 [themes.json](themes.json) 的 `token_legend`；
- 一张抽象封面：主题色纯色底、同色系细线纹样、左下角黑色英文主题名；
- 4 张抽象图标位配图，同一组纹样，不含图标或象形符号；
- 一套圆角：大模块、模块内条目和封面、小按钮和图标位、24px 小图各一个值。

卡片内容是英文，数据是模拟的（页脚写着 *Sample data, for component demo only*）。

![30 套主题总览](../../docs/images/board-themes/overview-30-v4.jpg)

*离线预览拼图，不是飞书截图。*

**宣传片**　58.5 秒，1080p：[下载成片（MP4，26 MB）](promo-video/board-themes-30-promo.mp4?raw=true) · [说明和重新渲染的方法](promo-video/README.md)

## 文件

| 文件 | 内容 |
| :--- | :--- |
| `<主题>.json` | 卡片 JSON（飞书卡片 2.0），图片和人员是占位符 |
| `art/<主题>.png` | 封面，1540×580 |
| `art/<主题>-icon-<位置>.png` | 图标位配图，256×256 |
| [themes.json](themes.json) | 30 套主题的顺序、名称、19 个颜色值、圆角、封面用色和纹样类型 |

## 占位符

| 占位符 | 在卡片里的位置 | 换成什么 |
| :--- | :--- | :--- |
| `POSTER_<主题>` | 左栏顶部的封面 | `art/<主题>.png` 上传后的图片 key |
| `ICON_<主题>_megaphone` | To review 第一行（Marketing）的 52×52 缩略图 | `art/<主题>-icon-megaphone.png` 的图片 key |
| `ICON_<主题>_stats` | To review 第二行（Statistics）的 52×52 缩略图 | `art/<主题>-icon-stats.png` 的图片 key |
| `ICON_<主题>_progress` | Course progress 标题文字的前缀图标（`div.icon` 的 `custom_icon`） | `art/<主题>-icon-progress.png` 的图片 key |
| `ICON_<主题>_quiz` | Quick quiz 题目卡右侧的 54×54 配图 | `art/<主题>-icon-quiz.png` 的图片 key |
| `BIND_REQUIRED_member_1` 到 `_3` | Recent practice 卡片左上角的人员（头像加姓名），Weekly review goal、Course progress 右上角的头像 | 真实用户 ID，从群成员里取 |

图片 key 只对上传它的那个机器人应用有效，换机器人要重新上传。

## 怎么用

1. 选一个主题，复制 `<主题>.json`。
2. 用目标机器人上传 `art/` 里这个主题的 5 张图，把 `POSTER_` 和 `ICON_` 占位符换成返回的图片 key。
3. 把 3 个人员占位符换成真实用户 ID。还有占位符没换掉时不要发送，飞书会报图片 key 无效。
4. 用 create-theme-card Skill 的校验器检查：`validate_card.ts <文件>`，输出「通过」再发。
5. 发送 `interactive` 消息。模板里已开 `config.update_multi`，之后改了内容可以原地更新已发出的消息，不用重发。

## 30 套主题

圆角四个值依次是：大模块 / 模块内条目和封面 / 小按钮和图标位 / 24px 小图，单位 px。折叠面板固定 8px（Skill 规则），不随主题变。圆角小的主题用直线纹样，圆角大的用曲线纹样。

| # | id | 名称 | 圆角 | 封面底色 token | 纹样 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | `night-bento` | Night Bento | 20 / 14 / 10 / 6 | `p` | 直线和曲线 |
| 02 | `cobalt-syllabus` | Cobalt Syllabus | 24 / 16 / 12 / 8 | `c0` | 曲线 |
| 03 | `midnight-deck` | Midnight Deck | 22 / 14 / 10 / 8 | `s` | 直线和曲线 |
| 04 | `lilac-glass` | Lilac Glass | 32 / 24 / 18 / 12 | `s` | 曲线 |
| 05 | `ember-glow` | Ember Glow | 28 / 20 / 14 / 10 | `s` | 曲线 |
| 06 | `olive-grove` | Olive Grove | 6 / 4 / 2 / 2 | `p` | 直线 |
| 07 | `tomato-ink` | Tomato Ink | 10 / 6 / 4 / 4 | `p` | 直线和曲线 |
| 08 | `evergreen-points` | Evergreen Points | 28 / 20 / 16 / 10 | `s` | 曲线 |
| 09 | `peach-skin` | Peach Skin | 36 / 28 / 20 / 12 | `p` | 曲线 |
| 10 | `deep-wallet` | Deep Wallet | 28 / 20 / 14 / 10 | `s` | 曲线 |
| 11 | `folder-pop` | Folder Pop | 16 / 12 / 8 / 6 | `p` | 直线和曲线 |
| 12 | `candy-tiles` | Candy Tiles | 28 / 20 / 16 / 10 | `s` | 曲线 |
| 13 | `swiss-lime` | Swiss Lime | 0 / 0 / 0 / 0 | `p` | 直线 |
| 14 | `sage-bento` | Sage Bento | 20 / 14 / 10 / 6 | `c0` | 直线和曲线 |
| 15 | `mint-leaf` | Mint Leaf | 32 / 24 / 16 / 12 | `p` | 曲线 |
| 16 | `sky-pastel` | Sky Pastel | 32 / 24 / 18 / 12 | `s` | 曲线 |
| 17 | `ticket-stack` | Ticket Stack | 12 / 8 / 6 / 4 | `s` | 直线和曲线 |
| 18 | `sunset-mesh` | Sunset Mesh | 32 / 24 / 16 / 12 | `s` | 曲线 |
| 19 | `quiet-violet` | Quiet Violet | 12 / 8 / 6 / 4 | `c6` | 直线和曲线 |
| 20 | `kraft-resume` | Kraft Resume | 2 / 2 / 2 / 2 | `p` | 直线 |
| 21 | `clay-teal` | Clay & Teal | 8 / 6 / 4 / 2 | `p` | 直线 |
| 22 | `oolong` | Oolong | 6 / 4 / 4 / 2 | `p` | 直线 |
| 23 | `pink-studio` | Pink Studio | 8 / 6 / 4 / 4 | `c7` | 直线 |
| 24 | `gym-night` | Gym Night | 16 / 12 / 8 / 6 | `s` | 直线和曲线 |
| 25 | `velvet-night` | Velvet Night | 20 / 16 / 12 / 8 | `p` | 直线和曲线 |
| 26 | `boarding-pass` | Boarding Pass | 14 / 10 / 6 / 4 | `p` | 直线和曲线 |
| 27 | `butter-mission` | Butter Mission | 40 / 28 / 20 / 12 | `s` | 曲线 |
| 28 | `bauhaus-toy` | Bauhaus Toy | 0 / 0 / 0 / 0 | `p` | 直线 |
| 29 | `ribbon-pastel` | Ribbon Pastel | 36 / 28 / 20 / 12 | `p` | 曲线 |
| 30 | `long-read` | Long Read | 2 / 0 / 0 / 0 | `p` | 直线 |

封面底色取表里的 token；放黑字的对比度不到 6.5:1 时，保持色相和饱和度提亮。

## 已知限制

- 整卡 182 个组件、交互容器嵌套 3 层。飞书上限是 200 个、3 层，加模块前先数一下。
- 48px 以下的图片要放进带边框的底座（Skill 校验规则），底座不能单独占一列，卡片也没有多余的嵌套层。所以图标位要么大于 48px（缩略图），要么放进文字的前缀图标（`custom_icon`）。不要用 1:1 比例写小图尺寸，手机上会被拉高。
- 电脑端左栏的 3 列 Markdown 表格只露出 2 列，第 3 列要横向滑动。
- 每套主题浅色、暗色用同一组颜色。
- 飞书电脑端浅色截了 3 套主题（Cobalt Syllabus、Long Read、Butter Mission），截图在 [docs/images/board-themes](../../docs/images/board-themes/)。手机端修正后**没测**，暗色**没测**。

## 来源

- 主题配色从 Pinterest 收藏里提炼，颜色都重新定过。
- 封面的风格参考了 Pinterest 上一组播放列表封面：纯色底、同色系细线纹样、黑字标题。纹样和配色都按主题重新画，参考图不进仓库。
- 生成脚本在维护者本机，没进仓库。
