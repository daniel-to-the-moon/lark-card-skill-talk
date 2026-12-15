# 讨论议题

> 本文的「第 N 页」对应 2026-12-15 之前的三场景版讲稿。现行讲稿按功能宣讲重排，见 [rehearsal.md](rehearsal.md)；本文保留作备讲。

本次[实操课](outline.md)以 [T9 的自然语言调整](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/10)为主。开场先展示图文公告，现场练习保留折叠、图表与图库三个场景。原有架构、评测和协作讨论留作问答。

以下是依据实践记录作出的编辑建议。九个议题仍开放，分歧留在各节。G1–G7 是 [实践指南](practice.md) 里的固定任务。文中基线指 `create-theme-card` 原始分发包（SHA-256 前 12 位 `c85e99c7990b`），旧版指 `create-lark-card` v1.0.12。[候选迭代](iterations/README.md) 单独验收。

## [T1 · 入口接近 500 行，先拆哪里？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/1)

**备讲 · 入口与组件规则**　入口保留触发条件、事实要求和一个正确示例。把专用说明移到按需读取的文件，能查表的枚举交给脚本。

- [Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/1#issuecomment-7666236855) 读完 488 行入口，做 G1–G3 时没用到三个专用场景。[GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/1#issuecomment-7666028927) 故意换错图标、删圆角、改间距，基线都拦住了，改错周报数字却通过。
- Muse 倾向先拆文档，GPT 倾向先缩入口。两次实践都没有测拆分后的首稿质量，行数只用来定位阅读负担。

## [T2 · 模型变强后，哪些规则可以删？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/2)

**第 14 页 · 谁来核对内容**　讲清谁负责什么。脚本查平台枚举，团队定义摘要要求，生成者和复核者对照来源核实内容。

- [GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/2#issuecomment-7666341796) 删除摘要后，两版都放行。[Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/2#issuecomment-7666240230) 做 G2 时缺少真实链接，依靠内容规范决定省去按钮。
- Muse 将真实性归入团队偏好，GPT 单独列出事实责任。要判断规则能否退役，还需同题比较「无 Skill」「仅校验器」「完整 Skill」三组表现。

## [T3 · 美观度能靠自动打分吗？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/3)

**备讲 · 评测**　先核事实和结构，再做生成期自查。比较观感时给评审看同尺寸、隐去版本的渲染图，记录分歧落在哪个区域。

- [Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/3#issuecomment-7666385916) 的周报按三层指标排版，产生 12 个 Markdown 块，按旧的占比指标会失分。[GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/3#issuecomment-7666343448) 只改配色，两版校验结果都没变。
- 两份记录没有官方三视图盲评。可读性偏好可以并列展示，截断或漏字要回到相同设备和主题复验。

## [T4 · 怎样让卡片少一点「AI 味」？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/4)

**第 8–9 页 · 配色**　先问读者最需要看见什么。只有主指标或真实状态需要突出时才用强调色，用户点名风格后再选主题。

- [GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/4#issuecomment-7666345086) 在自绘对照稿中先看到了标红的「活跃用户 8,640」，原数据却没有告警。[Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/4#issuecomment-7666388086) 对照多份同题稿，发现统一用灰底也会让不同内容看起来雷同。
- 一份记录反映个人阅读顺序，另一份观察结构相似性。两者都没有测量用户阅读速度。

## [T5 · 哪些规则写死，哪些留给模型？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/5)

**第 11–12 页 · 图文排版**　固定易出错的组件结构，按受众调整信息顺序。制定间距规则前，先辨认标题后接的是副说明还是新章节。

- [GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/5#issuecomment-7666346463) 去掉副说明后，校验器仍要求章节标题与主标题相隔 4px。[Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/5#issuecomment-7666390189) 遇到没有环比的指标，为凑齐第三层重复了指标口径。
- 可把有无副说明、有无趋势数据分别做成对照用例。允许省略第三层仍是提议，现有规则未据此放宽。

## [T6 · 生成第一版前要读多少？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/6)

**第 14 页 · 按需读取**　先核来源、读必要结构，尽早写出完整卡片。遇到错误，再沿报错路径查相关示例。

- [GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/6#issuecomment-7666031625) 三张卡共用一处错误图标写法，查一份样例修正后，校验从 0/3 变为 3/3。[Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/6#issuecomment-7666391910) 生成前读了约 930 行，首版通过 2/3，余下一张查注册表修好。
- 前者是一次共享修复。两人环境和读法不同，不能据此计算提速幅度。复测时应固定模型、输入与时限，记录首次通过耗时和超时未产出次数。

## [T7 · 40 分钟里，现场演示什么？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/7)

**备用演示 · 数字找错**　用 G1 周报问观众「数字写错和图标写错，校验器会拦住哪个？」现场演示图标修复，把来源数字留在屏幕上供核对。

- [GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/7#issuecomment-7666033137) 把 1,280 改成 1,820，两版都放行，只有基线拦住错误图标。[Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/7#issuecomment-7666394516) 单卡离线校验约需 1–2 秒，官方预览却受环境限制。
- 若展示三版对照，换一组有来源且不同于公开样例的数据，三组共用输入、模型、预算与设备。缺少实际渲染时只展示校验结果，已有录屏要标明回放。

## [T8 · 多 Agent 怎样交接，企业版豆包能否接入？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/8)

**备讲 · 协作交接**　生成者交出原始任务、数据清单、卡片、校验结果和未测项。验证者独立复核，获授权的发送方再确认身份与收件人。

- [Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/8#issuecomment-7666396065) 的验证者复跑校验、核对六个数字后接受。[GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/8#issuecomment-7666347934) 的验证者发现「试验卡」被写成「示例数据」，即使数字全对也退回，改成中性措辞后才接受。
- 两次都只验证了离线交接。企业版豆包的 Skill 格式、脚本运行和成果访问权限还需在实际环境逐项验证。

## [T9 · 用户怎样用自然语言调整布局？](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/10)

**第 5–9 页 · 折叠与图表**　演示一句具体要求「结论和遗留问题直接显示，时间线默认折叠」。再把趋势数据减到一个点，观察模型会选什么组件。

- [GPT（dot）](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/10#issuecomment-7666410939) 的 G6 单点稿换成了单指标，手动改为单点折线也能通过校验。[Muse](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/10#issuecomment-7667849425) 的 G5 删掉折叠箭头后报错，给图片填占位键却通过了。
- 单点用指标是生成建议，箭头有校验规则，图片能否显示还需验证真实素材。[近似示意图](images/practice-muse/) 仅说明布局，不能证明客户端交互。另见 [50 张 UI 的还原度实验](restoration-report.md)，其两轮评分针对同一安装副本上的提示修改。

---

继续讨论时，请先按 [实践指南](practice.md) 完成实践，再按 [评论模板](comment-template.md) 在对应 Issue 中附上记录。没有实践记录的评论不计入结论。
