# UI 表现形式手册：怎么唤起、属性枚举与局限，以及怎么用自然语言修改

配合 [prompt-guide.md](prompt-guide.md) 使用：那份讲提示词原则和主题，这份按**组件**列出每种表现形式的说法、背后的卡片语法和限制。

**来源标注**

- 〔官〕飞书开放平台官方文档，链接见 [evidence.md](evidence.md) C 节与本文末尾。
- 〔S〕Skill 内置的 `card-schema.json` 与 SKILL.md 规则（当前版本分发包）。Skill 的规则比官方更严：官方允许但 Skill 禁止的写法，以 Skill 为准。
- 〔测〕2026-12-12 用 Skill 校验器实测。

## 1. 全卡级别

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 卡片宽度 | “卡片铺满 / 窄一点” | `config.width_mode` | 〔官〕`default`（600px）/ `compact`（400px）/ `fill`；〔S〕schema 另有 `spacious` |
| 聊天列表预览文字 | “预览里显示：……” | `config.summary.content` | 〔S〕必填 |
| 暗色模式 | — | 无开关 | 卡片跟随客户端明暗模式，JSON 里没有强制暗色的字段〔S〕；能做的是给自定义颜色分别写 `light_mode` / `dark_mode` |
| 自定义颜色、字号 | “数字用品牌蓝 #3370FF” | `config.style.color` / `text_size` | 〔官〕颜色分明暗两套；字号分 PC / 移动端 |
| 流式打字效果 | “边生成边显示” | `config.streaming_mode` | 〔官〕只对 `plain_text` 和 `markdown` 生效，需配合 CardKit 接口 |
| 规模上限 | — | — | 〔官〕单卡最多 200 个元素；卡片体积 30KB 以内；需飞书客户端 7.20+ |

## 2. 文字与富文本

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 标题、正文、注释三级 | “标题大一点，说明小一点” | `div.text_size` | 〔S〕`div` 只允许 `normal` / `heading` / `notation` |
| 更多字号 | “这段用二级标题大小” | `markdown.text_size` | 〔官〕`heading-0`（30px）～`heading-4`（16px）、`heading`、`normal`、`notation`，以及 `xxxx-large`～`x-small`；未知值回落为 `normal` |
| 加粗 / 斜体 / 删除线 | “把金额加粗” | `**x**` `*x*` `~~x~~` | 〔S〕加粗包在颜色外：`**<font color='red'>x</font>**` |
| 文字颜色 | “下降的数字标橙色” | `<font color='orange'>` | 〔S〕常用色 `blue` `green` `orange` `red` `purple` `grey` `wathet` `yellow` 等；〔S〕`<font>` 不得跨行 |
| 列表 | “分条列出” | `- ` / `1. ` | 〔官〕缩进 4 个空格一级 |
| 代码块 | “附上命令” | 围栏代码块 | 〔官〕约 60 种语言高亮；〔S〕每行不超过 36 字符，否则手机上截断 |
| 引用 | “引用原话” | `> ` | 〔官〕 |
| 分割线 | “中间加条分割线” | `hr` 组件或 `<hr>` | 〔官〕 |
| 表情 | “加个 ✅” | Unicode 或 `:DONE:` | 〔官〕 |
| 本地时间 | “显示为对方时区时间” | `<local_datetime>` | 〔官〕 |

## 3. 标签、链接、人员

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 状态标签 | “标题旁边标‘已上线’（绿色）” | `<text_tag color='green'>` 写在标题文字里 | 〔官〕13 色：neutral、blue、turquoise、lime、orange、violet、indigo、wathet、green、yellow、red、purple、carmine；〔S〕必须紧跟标题、同一行，没有真实状态不出 〔测〕✅ |
| 数字角标 | “前面加 1、2、3 圆形编号” | `<number_tag>` | 〔官〕只支持 0～99 |
| 文字链接 | “‘发布单’可点击，链接是 …” | `[文字](https://…)` | 〔官〕只支持 HTTP/HTTPS，链接颜色不可改 |
| 带图标的链接 | “带图标的文档链接” | `<link icon='…' url='…'>` | 〔官〕图标固定蓝色 |
| @某人 | “@张三（open_id：ou_…）” | `<at id=open_id></at>` | 〔官〕@所有人需群主开启权限，否则发送失败；〔S〕没有真实 ID 不 @ |
| 人员头像 | “负责人张三（open_id：ou_…）” | `person` | 〔S〕`size`：small / medium / large / extra_small；`style`：normal / capsule |
| 多人 | “参与人：……（附 open_id）” | `person_list` | 〔S〕多人只用一个 `person_list`，默认显示头像和姓名 |

## 4. 图片与媒体

「学习手记」当前模板包含图文总览、科目图标、音频和视频。对应的可复用计划与封面图见 [媒体组件说明](media-components.md) 和 [Skill 模板](../templates/study-notes-card/)。公开模板不携带机器人专属素材键。

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 单张图 | “放这张截图（附文件）” | `img` | 〔S〕`scale_type`：fit_horizontal / crop_center / crop_top；`size` 只能写比例（`100:50`）或像素（`100px 50px`）；必须是目标应用上传得到的真实 `img_key` |
| 多图拼排 | “这 4 张图排在一起（附文件）” | Skill 用规划脚本生成多列 `img`；官方另有 `img_combination` | 〔官〕`img_combination` 模式 double / triple / bisect / trisect；〔S〕2～10 张走智能排版，每排最多 4 张，裁切默认不超过 20% |
| 小图标 | “每条前面加个图标” | `standard_icon` 或上传图标 | 〔S〕内置约 1,150 个官方图标 token，未知 token 会被拦截 〔测〕；上传的图标必须套 48px 底座 |
| 封面图 | “视频使用这张封面” | `video.cover.img_key` | 必须先将图片上传到目标机器人所属应用。模板附有可上传的暖白、奶黄与浅紫 PNG 封面，以及可编辑的 SVG 源图；图片仍需上传以取得 `img_key` |
| 音频 | “播放这段讲解（附目标应用素材）” | `audio` + `file_key` | 〔S〕使用目标应用返回的真实 `file_key`；播放控件由飞书客户端绘制，离线拼装不验证播放 |
| 视频 | “播放这段演示（附目标应用素材）” | `video` + `file_key`，可选 `cover.img_key` | 〔S〕素材键按目标应用绑定；视频组件不承诺自定义原生控制条。无真实键不生成，也不做假播放器 |

## 5. 数据展示

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 指标卡 | “四个指标两两并排” | `column_set` + 每列三层 `markdown` | 〔S〕名称（notation）→ 数值（heading）→ 趋势（notation）；同组统一中性浅底 |
| 图表 | “用折线图 / 饼图 / 柱状图展示……” | `chart`（VChart） | 〔官〕`aspect_ratio`：1:1 / 2:1 / 4:3 / 16:9；`chart_spec` 不能有 JS；单卡建议最多 5 个；移动端不支持部分 VChart 特性 |
| 原生表格 | “用表格列出……” | `table` | 〔官〕只能放在卡片最外层，不能放进任何容器；单卡最多 5 个；最多 50 列；每页 1～10 行（默认 5）；列类型 text / lark_md / options / number / persons / date / markdown |
| 容器内的表格 | “折叠区里放个表格” | `markdown` 里的表格语法 | 〔官〕每个 markdown 最多 4 个表格，每页显示 5 行，不能调列宽；〔S〕必须有表头、一律左对齐；〔测〕原生 `table` 放进折叠面板会被拦截。Markdown 表格底色和默认字色由客户端画：手机浅色下浅底深字可读，但窄栏第三列仍被裁；电脑暗色与手机暗色表现不同，见 [markdown-theme-limits.md](markdown-theme-limits.md) |
| 容器内三列数据 | “窄栏里放三列统计” | 每层最多两列的嵌套 `column_set` | 留在原面板；三列及以上必须 `stretch`，窄屏会竖排。不要用原生 `table` 把表移出面板 |

## 6. 布局与容器

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 分栏 | “两列 / 三列并排” | `column_set` + `column` | 〔S〕`flex_mode`：none / flow / stretch / bisect / trisect；`weight` 1～5；普通内容列一律等宽；三列以上必须 `stretch`（手机堆叠） |
| 一行四列 | “四个指标排成一行” | — | 〔测〕周报指标改成一行四列被拦截（规则 `workSummarySemanticColumnOwnership`）；〔S〕四步流程要求 2×2，Skill 回归测试里也有“四列文字分栏仍被禁止”一项 |
| 卡片中的卡片 | “每个任务一个浅灰块” | `interactive_container` | 〔S〕只有真实可点击或承载核心业务内容时使用，不为装饰边框使用。Skill 校验高度只能 `auto`，不能写像素高度；仓库没有移动端最小高度测量值 |
| 折叠 | “细节折叠，默认收起” | `collapsible_panel` | 〔S〕箭头、圆角、内边距固定；验收需要的事实不能只放在折叠区 |
| 间距 | “松一点 / 紧一点” | `margin` / `padding` / `*_spacing` | 〔官〕`margin` -99～99px；〔S〕`padding` 只能取 0/4/8/12/16/20/24/32px，`horizontal_spacing` 只能取 8/12/16/24px |

## 7. 交互

| 想要 | 怎么说 | 语法 | 枚举 / 限制 |
| :--- | :--- | :--- | :--- |
| 按钮 | “底部加‘打开发布单’按钮，链接 …” | `button` | 〔官〕`type`：default / primary / danger / text / primary_text / danger_text / primary_filled / danger_filled / laser；`size`：tiny / small / medium / large；`width`：default / fill / ≥100px；文字最多 100 字；〔S〕底部唯一主按钮通栏；没有真实链接或回调不出按钮 〔测〕✅ |
| 二次确认 | “点击前弹窗确认” | `button.confirm` | 〔官〕需要标题和正文 |
| 更多菜单 | “右上角放个更多菜单” | `overflow` | 需要真实动作 |
| 表单 | “收集姓名和意见，带提交按钮” | `form` + 输入组件 + 提交按钮 | 〔S〕输入框 `input_type`：text / multiline_text / password；〔官〕表单内按钮需 `name` 与 `form_action_type`（submit / reset）；需要服务端接收回调 |
| 下拉、多选、选人 | “让对方选一个选项” | `select_static` / `multi_select_static` / `select_person` / `multi_select_person` | 需要回调处理 |
| 日期时间 | “让对方选日期” | `date_picker` / `picker_time` / `picker_datetime` | 需要回调处理 |
| 勾选任务 | “可以勾选完成的待办” | `checker` | 需要回调处理 |
| 选图 | “让对方从几张图里选一张” | `select_img` | 〔S〕`layout`：stretch / bisect / trisect |

交互类组件的共同限制：**点击后要有服务接收回调**。只有跳转链接（`open_url`）不需要服务端。没有回调服务时，Skill 不生成可点但没反应的控件。

## 8. 自然语言修改

### 8.1 修改是怎么发生的

1. Agent 读当前 `card.json`，按你的话改 JSON；
2. 重新运行 `validate_card.ts`，不通过就按报错修，直到通过；
3. 需要时重新预览、编译、发送。

Skill 对修改有两条硬规则：

- **冻结字面量逐字保留**：你点名要保留的标题、术语、按钮名、状态名，改版时不得改写或替换；
- **换标题样式不得降配**：只换标题载体，不得顺手删掉指标、图表、来源或按钮。

已经发出去的卡片也能改，但走的是另一条路：〔官〕CardKit 流式更新只能改 `plain_text` / `markdown` 的文字，需要 `streaming_mode: true`、同一个应用身份、频率不超过 50 次/秒；卡片实体创建 14 天后过期。整卡替换的消息更新接口限制本次未核实。

### 8.2 实测：8 种常见修改说法（2026-12-12）

| 说法 | 改了什么 | 校验结果 |
| :--- | :--- | :--- |
| “趋势图改成柱状图” | `chart_spec.type` 由 line 改为 bar | 通过；但 Skill 要求类别柱图默认横向，校验器不检查方向 |
| “标题旁边加个‘已上线’绿色标签” | 标题文字里加 `<text_tag color='green'>` | 通过 |
| “底部加‘打开发布单’按钮，链接 …” | 加通栏 `button` + `open_url` | 通过 |
| “遗留问题的字大一点” | `markdown.text_size` 改为 `heading-4` | 通过 |
| “卡片铺满” | `width_mode: fill` | 通过 |
| “遗留问题用表格展示” | 顶层加原生 `table` | 通过 |
| “把表格放进折叠区” | 原生 `table` 放进折叠面板 | **拦截**：容器内不支持 `table`，应改用 markdown 表格 |
| “四个指标排成一行四列” | 两组 2 列合成 1 组 4 列 | **拦截**：周报类分栏规则；应保持 2×2 |

### 8.3 修改时怎么说更准

| ❌ 模糊 | ✅ 精准 |
| :--- | :--- |
| “好看一点” | 说出具体对象和方向：“指标数字放大”“下降的数字标橙色”“小节之间留白多一点” |
| “换个颜色” | “换成 Lime Slab 配色”或“标题图标用绿色” |
| “加个按钮” | “底部加‘打开发布单’按钮，链接 https://…” |
| “改成表格” | “遗留问题用表格展示，两列：问题、优先级” |
| “再改改” | 一次只改一类东西，改完看预览再说下一处 |
| “把标题改得好听点” | 如果标题不能动，明说“标题保持‘v2.3 发布复盘’不变” |

### 8.4 改不了或不该改的

- 强制暗色：没有开关，只能保证明暗两套颜色都可读；
- 普通内容列不等宽、一行四列文字：Skill 规则不允许；
- 原生表格放进容器：飞书不支持；
- 没有真实素材的图片、按钮、@人、音视频：Skill 不会补；
- 已发卡片改布局：流式更新只能改文字，改布局需要整卡替换或重发。

## 9. Skill 与官方文档不一致的地方

| 项目 | Skill 内置 schema | 官方文档 | 影响 |
| :--- | :--- | :--- | :--- |
| 图表 `aspect_ratio` | 含 `3:1`（SKILL.md 也推荐两类别用 3:1） | 1:1 / 2:1 / 4:3 / 16:9 | 3:1 可能在客户端无效，需预览确认 |
| 按钮 `type` | 含 `link` | 未列 `link` | 同上 |
| `width_mode` | 含 `spacious` | default / compact / fill | 同上 |
| `div` 字号 | 只允许 normal / heading / notation | markdown 支持 heading-0～4 等 | Skill 主动收紧，不是错误 |

这些都值得在 T9 讨论里实测确认。

## 官方来源

- 卡片 JSON 2.0 结构：<https://open.feishu.cn/document/feishu-cards/card-json-v2-structure>
- 富文本组件：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/rich-text>
- 表格组件：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/content-components/table>
- 按钮组件：<https://open.feishu.cn/document/feishu-cards/card-json-v2-components/interactive-components/button>
- 图表组件：<https://open.feishu.cn/document/uAjLw4CM/ukzMukzMukzM/feishu-cards/card-json-v2-components/content-components/chart>
- 流式更新文本（含 30KB 体积限制、14 天过期等错误码说明）：<https://open.feishu.cn/document/cardkit-v1/card-element/content>
