# 候选包 create-theme-card-templates-20261221

维护者要求把当前 `main` 上的最新模板和 Skill 打成新包，供后续对照使用。本目录只新增这一份包，不改动 [`candidates/2026-12-14-create-theme-card/`](../2026-12-14-create-theme-card/) 里的两份旧 zip。

这是候选包，不是已验收基线。没有替换 [docs/practice.md](../../docs/practice.md) 里钉住的基线哈希，也没有跑完整的 `tools/practice.sh` 回归。

## 版本与核对

| 项目 | 值 |
| :--- | :--- |
| 版本名 | `create-theme-card-templates-20261221` |
| 文件 | [`create-theme-card-templates-20261221.zip`](create-theme-card-templates-20261221.zip) |
| 路径 | `candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip` |
| 大小（字节） | `5149118` |
| SHA-256 | `a0f2f594da18cbb23dca5ca832b50352bdde700c2df41478f188664d8a1a4608` |
| 来源提交 | `f4109e584906e4a91e3cc37c87ba1f741e486462` |
| 打包日期 | 2026-12-21 |

核对：

```bash
shasum -a 256 candidates/2026-12-21-create-theme-card/create-theme-card-templates-20261221.zip
```

哈希不一致就停下，不要使用这份包。

issue #46 曾把主题模板固定在提交 `6555602`。本包里的 `templates/board-themes-30` 来自 `f4109e5`，和 `6555602` 不同：30 套看板的「By subject」已改成分栏拼表。对照时以本包和上述 SHA-256 为准。

## 包里有什么

解压后根目录是 `create-theme-card-templates-20261221/`。

| 路径 | 内容 |
| :--- | :--- |
| `PACKAGE.md` | 包内说明：来源提交、安装方法、未放入的部分 |
| `create-theme-card/` | 可安装的卡片 Skill。正文与已公开的 v2 候选包 `create-theme-card-iterated-20261214-v2.zip` 逐字节相同，含 `SKILL.md`、`scripts/validate_card.ts`、`references/`、`assets/`、`evals/`、`SOURCE-MANIFEST.json` |
| `templates/board-themes-30/` | 当前 `main` 的 30 套主题 JSON、`themes.json`、`art/` 封面和图标、`README.md` |
| `templates/study-notes-card/` | 当前 `main` 的「学习手记」Skill 模板，含 PR #47 写入的跨端限制引用 |
| `docs/markdown-theme-limits.md` | 当前 `main` 的 Markdown 与主题配色跨端限制。模板里的相对链接解压后仍指向这份文件 |

仓库把这个 Skill 统称为 `create-lark-card`。包内可安装目录仍叫 `create-theme-card`，与 2026-12-14 候选包以及该目录 `SKILL.md` 的 `name` 字段一致。

安装时把 `create-theme-card/` 放到 Agent 的 Skill 目录。生成主题卡时读取同包或同一提交工作树里的 `templates/board-themes-30/<主题 id>.json` 和 `themes.json`。需要 Node 22.18 或以上。

本包用包内校验器检查了 30 套主题 JSON，全部通过。`templates/study-notes-card` 的 `compose.test.cjs` 与 `memory.test.cjs` 也通过。`create-theme-card/SOURCE-MANIFEST.json` 对 Skill 正文 335 个文件核对一致；清单里的 `treeSHA256` 仍是 2026-12-14 迭代时注明未重算的旧值。

## 没有放进去的部分

- `templates/board-themes-30/promo-video/`：宣传片约 33 MB，生成卡片不需要。因此包内 `templates/board-themes-30/README.md` 指向宣传片和 `docs/images/board-themes/` 的链接在仅解压本包时打不开。
- 讲稿、取证、截图、样例卡片、`tools/` 实践脚本。
- 仓库未公开的基线包 `create-theme-card-latest-local-20261212.zip`。本仓库没有这份文件。
- 2026-12-14 之后若维护者本机另有未提交进本仓库的 Skill 改动。本仓库能拿到的最新公开 Skill 正文是 v2 候选包。

## 敏感信息扫描

对解压后的文本文件查过凭证、应用 ID、图片 key、用户 ID、群或消息 ID、个人路径。结果：

- 没有发现应用 ID、真实用户 ID、群 ID、消息 ID、`app_secret` 或访问令牌。
- 主题模板和「学习手记」模板里的图片、人员都是占位符，例如 `POSTER_<主题>`、`ICON_<主题>_*`、`BIND_REQUIRED_member_*`、`img_BIND_REQUIRED_*`。
- `create-theme-card/DELIVERY.md` 仍写着 2026-12-14 已删除的旧路径 `/Users/bytedance/.nvm/...`，这是历史说明，不是当前可运行路径。
- `create-theme-card/references/themes/modern-minimal/components.md` 有一条文档示例 `img_key`：`img_v3_0238_073f1823-df2b-4377-86c6-e293f183622j`。原文写明这是示例值，实际使用必须换成上传得到的真实 key。这条字符串已经在 2026-12-14 的公开候选包里。无法在本环境确认它是否仍能被某个应用使用。
- 测试文件里还有明显的假 key，例如 `img_v3_content_news`、`img_v3_abcdefghijklmnop`。

旧的两份 zip 哈希复核仍为：

| 包 | SHA-256 |
| :--- | :--- |
| `create-theme-card-iterated-20261214.zip` | `abd1c925249d3c8624a35e3891fe47209bfb113bf1c13abd4299c9d8d9029703` |
| `create-theme-card-iterated-20261214-v2.zip` | `12a7c65c1e50348ea815335d5432538e776bf399493560f13adbac7fd755a4c4` |

## 同目录的第二份包：create-theme-card-iterated-20261221

在上面这份包的基础上，修改了 Skill 的宽度、图表、预览传图、模板取舍、自检和圆角规则，模板不变。**待验收。** T10 对照仍使用上面那份包，不要换成这份。

| 项目 | 值 |
| :--- | :--- |
| 文件 | [`create-theme-card-iterated-20261221.zip`](create-theme-card-iterated-20261221.zip) |
| 大小（字节） | `4771243` |
| SHA-256 | `67edadabcabc0090f715ff7dcf2fb1cc7f06de81382c7196a571740ff30f71d8` |
| 改动说明 | [docs/iterations/2026-12-21-create-theme-card.md](../../docs/iterations/2026-12-21-create-theme-card.md) |

`files/` 里是这份包中几个规则文件的原文，方便直接阅读和链接。完整内容以 zip 为准。
