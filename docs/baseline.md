# 实践基线（维护者本机）

用 `tools/practice.sh` 在维护者本机跑出的结果。你的实践结果和这里不同的地方，请在评论里说明。

- 时间：2026-12-12
- 环境：macOS（Darwin x86_64），Node v22.23.5
- 输入：原始分发包解压后的目录（未安装、未修改）

## 当前版本 create-theme-card

| 项目 | 结果 |
| :--- | :--- |
| 包完整性（SOURCE-MANIFEST.json） | 335 个文件全部一致，treeSHA256 `3c074ec1…c649e37e` |
| SKILL.md 行数 | 488 |
| Skill 自带测试（8 个脚本） | 全部退出码 0，合计约 4 分钟 |
| 样例卡片校验 | `samples/` 下四张全部通过 |
| 评测回归 harness-v3 | 337 项：329 通过，8 失败 |
| 评测回归 AB50 repair | 167 项：157 通过，10 失败 |

自带测试耗时：

| 脚本 | 耗时(s) |
| :--- | :--- |
| test_capture_harness_evidence | 3 |
| test_collapsible_panel_rules | 58 |
| test_insufficient_evidence_analysis_contract | 12 |
| test_mock_header_news_spacing | 87 |
| test_placeholder_image_reference | 3 |
| test_release_regression_contracts | 29 |
| test_smart_image_layout_rules | 52 |
| test_thread_record_card_contract | 0 |

harness-v3 的 8 个失败用例：

- 10、11、12：Trae 适配器与模型工作区相关
- 34、35、36：确定性 fixture 与 Schema 校验相关
- 240、241：正式流水线初始化与 postprocess 相关

失败日志里共有 9 次“找不到绝对路径”（ENOENT）报错，指向源码中写死的作者本机路径和内网预览工具。没有逐条确认每个失败都只是环境问题。

## 早期版本 create-lark-card v1.0.12

| 项目 | 结果 |
| :--- | :--- |
| 包完整性 | 该版本没有 SOURCE-MANIFEST.json，只能核对 zip 哈希 |
| SKILL.md 行数 | 295 |
| Skill 自带测试 | 该版本没有测试脚本 |
| 样例卡片校验 | `samples/` 下四张全部通过 |

## 已观察到的现象（可作为评论素材）

1. **评测回归结果不稳定**：同一台机器上，harness-v3 第一次和 Skill 测试并行跑时有 14 个失败，单独串行跑时是 8 个。说明部分用例对运行时机敏感。
2. **两个版本的校验器都放过了全部四张样例卡片**：样例卡片对比不出版本差异，需要用 G1～G7 生成的卡片做对比。
3. **安装后的 Skill 可能被改动**：维护者本机安装后的副本被追加了一段“资源清单”，SKILL.md 变成 503 行；`tools/verify_manifest.mjs` 能检测出这类改动（SKILL.md 和一个参考文件哈希不一致）。所以实践要用原始包，并先跑完整性核对。
4. **校验器拦不住素材类错误**：假图片 key、图片 URL、字符串形式的图表颜色都能通过当前版本校验，详见 [prompt-guide.md](prompt-guide.md) 第 8 节。

## 本基线未覆盖

- 官方三视图预览（依赖内网 npm 源）
- 真实发送
- 用 Skill 生成卡片（G1～G7）和多 agent 交接（4.3），留给参与者实践
