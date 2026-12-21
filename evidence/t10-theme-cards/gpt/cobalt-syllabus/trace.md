# cobalt-syllabus：实验轨迹

入口：独立 Codex CLI 新会话。候选包 SHA-256 前 12 位 `a0f2f594da18`。
运行期间首稿文件被修改 2 次，且最后与终稿相同。日志可证实首次校验问题，但没有可验证的首次原始字节；因此没有用修订稿冒名 card.first.json。

## 发给本会话的提示词（逐字）
```text
请使用已安装的飞书卡片 Skill，生成一张中文学习周报卡片，只用下面的数据。

主题：加载 templates/board-themes-30/cobalt-syllabus.json 作为主题模板，并读取 themes.json 里该主题的颜色和圆角。沿用它的配色、圆角、封面和配图；模板里的英文示例内容全部换掉，放不下或用不上的模块可以删除。

数据：
- 本周学习 240 分钟，上周 200 分钟
- 周一至周日依次为 42、35、50、28、61、0、24 分钟
- 课程共 25 节，已完成 18 节
- 本周练习 20 题，答对 16 题
- 下周要做：复习错题 4 道；完成第 19～21 节

要求：
- 读者打开卡片，先看到本周结论，再看到数据和下周要做的事
- 可以根据数据计算，但不要补充没有提供的信息
- 运行 Skill 自带的校验器，通过后再交付
- 输出 Card JSON 文件
```

单独提供的位置及交付说明（AGENTS.md，不属于额外风格提示）：
本目录是单次生成的工作区。使用本次安装的 .agents/skills/create-theme-card/SKILL.md 和本目录 templates/、docs/。仅在本目录操作，不查找其他运行、不联网、不上传、不发送。生成与交付暂保留模板素材绑定占位符，发送由外层另行处理。首份成形的 JSON 原样保存为 card.first.json，最终版本另存 card.json。每次运行包内校验器的原始输出（包括失败）追加到 validate.log，记录实际步骤到 trace.md；不写内部思考。无真实飞书截图则标未测。

## 实际步骤（从事件记录事后整理）

生成起止 UTC：2026-12-21T15:13:36.056064+00:00 ～ 2026-12-21T15:18:57.518553+00:00。事件文件未提供逐条墙钟时间；表内序号按完成先后，不补造秒数。

|序号|动作/工具|涉及文件或命令摘要|结果|
|---:|---|---|---|
|1|command_execution|sed：.agents/skills/create-theme-card/SKILL.md；themes.json；AGENTS.md|exit 0|
|2|command_execution|wc：.agents/skills/create-theme-card/SKILL.md；templates/board-themes-30/cobalt-syllabus.json；templates/board-themes-30/themes.json|exit 5|
|3|command_execution|jq：templates/board-themes-30/themes.json；templates/board-themes-30/cobalt-syllabus.json|exit 0|
|4|command_execution|jq：templates/board-themes-30/themes.json|exit 5|
|5|command_execution|jq：templates/board-themes-30/themes.json|exit 0|
|6|command_execution|jq：templates/board-themes-30/cobalt-syllabus.json|exit 0|
|7|command_execution|node：templates/board-themes-30/cobalt-syllabus.json；console.log|exit 0|
|8|file_change|add card.first.json|completed|
|9|command_execution|tail：validate.log|exit 0|
|10|command_execution|rg：package.json|exit 0|
|11|command_execution|sed：.agents/skills/create-theme-card/scripts/validate_card.ts；.agents/skills/create-theme-card/DELIVERY.md|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|12|command_execution|command：.agents/skills/create-theme-card/scripts/validate_card.ts；card.first.json；validate.log|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|13|command_execution|node：.agents/skills/create-theme-card/scripts/validate_card.ts；card.first.json；validate.log|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|14|command_execution|rg：本地环境 / 输入检查|exit 0|
|15|command_execution|node：card.first.json；console.log；.agents/skills/create-theme-card/scripts/validate_card.ts；validate.log|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|16|command_execution|rg：本地环境 / 输入检查|exit 0|
|17|file_change|update card.first.json|completed|
|18|command_execution|node：.agents/skills/create-theme-card/scripts/validate_card.ts；card.first.json；validate.log|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|19|command_execution|sed：card.first.json|exit 0|
|20|file_change|update card.first.json|completed|
|21|command_execution|node：.agents/skills/create-theme-card/scripts/validate_card.ts；card.first.json；validate.log|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|22|command_execution|cp：card.first.json；card.json；.agents/skills/create-theme-card/scripts/validate_card.ts；validate.log|exit 0（是否真正运行、校验错误见 validate.log；管道状态不等于通过）|
|23|file_change|add trace.md|completed|
|24|command_execution|ls：card.first.json；card.json；validate.log；trace.md|exit 0|

## 生成后的对照与验证

- 最终卡 SHA-256：`6fd9665558d237eb93b49718d147fe47b184bc60259609bb78907b900b19fbe5`。
- 环境首次尝试在执行第一个生成工具前返回账号不支持默认配置；无卡片、无首稿。保留启动失败，不计为一次卡片采样。随后以账号可用配置新建空会话；三次有效生成使用相同设置。
- 生成端没有人工修改或续问。外层只向个人组织应用上传包内 art，私有副本替换图片，运行包内 validator 与 compiler；从编译后副本逆向替换 token，确认与编译前完全一致。
- 生成时占位符源与发送前绑定源均通过。额外将编译后副本交给针对源文件的 validator，会因 section_muted 被编译为 cus-N 而报 plainSectionHeadingStyle，未隐去错误；飞书实际接受编译后的载荷。
- 飞书私发成功时间 UTC：2026-12-21T15:22:13.242118+00:00；回读 UTC：2026-12-21T15:22:14.767904+00:00；类型 interactive、未撤回、同一私聊，读回含 240。未验证客户端已读。
- 默认图片服务产生图片超时警告；只将绑定到本地原图的渲染记作离线预览，不记作飞书实拍。

生成会话工作笔记（原记录，关于首稿与轨迹的说法以上述事件核对为准）：

# 生成记录

- 读取 `.agents/skills/create-theme-card/SKILL.md`。
- 读取 `templates/board-themes-30/cobalt-syllabus.json`。
- 读取 `templates/board-themes-30/themes.json` 中 `cobalt-syllabus`：颜色沿用 `cus-0`～`cus-15`，圆角沿用模块 24、条目 16、小块 12、细节 8；保留模板封面和三张配图。
- 删除模板英文示例、虚构人员、无关日程和无关模块；仅保留本周结论、本周数据、每日学习时长、下周计划。
- 生成 `card.first.json`。
- 使用 Node 25 内置 TypeScript strip-types 运行 Skill 自带 `scripts/validate_card.ts`：首轮发现列圆角位置与章节标题规则问题，修正后通过。
- 复制为 `card.json`，对最终文件复跑校验：通过。
- 预览：未测。任务限定不联网，本地未缓存 `tsx`/`@lark/card-preview`；无真实飞书截图。
