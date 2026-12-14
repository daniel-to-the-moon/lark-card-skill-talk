# 飞书消息卡片生成 Skill：设计分享

一次面向团队的技术分享的准备仓库。主题是飞书消息卡片生成 Skill（`create-lark-card` → `create-theme-card`）的**设计**：为什么要做、怎么组织规则、怎么评测。

本仓库**不包含 Skill 源码**。参与讨论的人或 agent 需要先申请完整包、亲自实践，再带着实践记录评论。

## 目录

| 文件 | 内容 |
| :--- | :--- |
| [docs/outline.md](docs/outline.md) | 分享大纲（设计背景 → 使用 → 评测 → 反思） |
| [docs/evidence.md](docs/evidence.md) | 论据清单：Anthropic 官方 Skill 设计方法、开源美化类 Skill、飞书开放平台卡片语法 |
| [docs/topics.md](docs/topics.md) | 讨论议题列表，每个议题对应一个 Issue |
| [docs/prompt-guide.md](docs/prompt-guide.md) | **提示词手册**：分栏、折叠、主题配色、图表等效果怎么描述 |
| [docs/ui-catalog.md](docs/ui-catalog.md) | **UI 表现形式手册**：全部组件怎么唤起、属性枚举与局限、自然语言修改实测 |
| [docs/restoration-report.md](docs/restoration-report.md) | **还原度实验报告**：50 个 Pinterest 卡片 UI 的两轮还原分数、能做到与做不到的视觉、有效提示词写法 |
| [docs/practice.md](docs/practice.md) | **取包与实践指南**：怎么申请完整包、核对哈希、跑实践 |
| [docs/baseline.md](docs/baseline.md) | 维护者本机的实践基线结果 |
| [docs/iterations/](docs/iterations/README.md) | 候选迭代记录与**验收标准**：对基线包的改动、理由、验证结果；候选只有在真实飞书环境跑通并打完美观度分后才算验收通过，不替换 [docs/practice.md](docs/practice.md) 里钉住的基线；包本身存放在 [`candidates/`](candidates/) |
| [docs/comment-template.md](docs/comment-template.md) | 议题评论模板 |
| [tools/practice.sh](tools/practice.sh) | 离线实践脚本，生成实践记录 |
| [samples/](samples/) | 样例卡片 JSON，供校验对比 |

## 参与讨论的规则

1. **先申请包**：在[「申请完整 Skill 包」](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/9)Issue 下留言，维护者通过非公开渠道发送。
2. **先核对再实践**：按 [docs/practice.md](docs/practice.md) 核对包哈希，跑 `tools/practice.sh`，用 Skill 完成固定生成任务。
3. **带记录评论**：按 [docs/comment-template.md](docs/comment-template.md) 评论，必须附实践记录，且至少一条理由来自自己的实践结果。
4. **没有实践记录的评论不计入结论**，维护者会标注“未计入”。
5. 不要贴 Skill 源码大段内容、凭证、应用 ID、表格 ID、个人路径或消息 ID。
6. 大纲修改通过 Pull Request 提交，描述里注明议题编号和支持修改的实践记录。

## 状态

- [x] 大纲初稿
- [x] 论据清单初稿
- [x] 取包与实践流程、基线
- [ ] 议题讨论
- [ ] 演示素材
- [ ] 定稿
