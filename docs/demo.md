# 一张周报，四次校验

**现场问题**　图标拼错和新增用户数写错，校验器能拦住哪一个？

这段演示约 2 分钟。投屏时先让听众记住 [实践指南](practice.md)第 4.2 节 G1 给出的新增用户数 **1,280**。用[仓库里的周报样例](../samples/weekly-report.card.json)做对照，避免现场生成带来其他变化。

## 离线运行

在仓库根目录执行以下命令，每次按回车推进一步。去掉 `--step` 可连续运行。

```sh
node tools/demo.mjs --step
```

需要支持直接运行 TypeScript 的 Node 和本机已核验的 `create-lark-card`。脚本默认读取 `~/.agents/skills/create-lark-card`，找不到时再读旧目录 `create-theme-card`；其他安装位置可用 `--skill` 指定技能根目录。演示不读取仓库里的候选包。若本机缺少该技能或脚本指纹不同，可直接投屏下方回放。

[演示脚本](../tools/demo.mjs)在内存中修改周报副本，通过标准输入交给技能自带的 `scripts/validate_card.ts --json`。校验器读取本地 schema 和图标枚举。演示不下载依赖，不解压候选包，不渲染或发送消息，不改动样例。终端只显示结果摘要，省略原始 JSON 里的机器路径。

## 实测回放

2026-12-14，Node v25.8.1，连续模式的完整输出如下。

```text
G1 原文 · 本周新增用户 1,280
1  原始周报 · report_outlined
   结构通过，退出码 0，错误 0 项
2  只改图标 · report_typo_outlined
   结构拦截，退出码 1，错误 1 项
   $.body.elements[0].icon.token  houseRule/standardIconRegistry
3  恢复图标 · report_outlined
   结构通过，退出码 0，错误 0 项
4  只改新增用户 · 摘要 1,820，正文 1,820
   结构通过，退出码 0，错误 0 项
独立核对 · G1 原文 1,280 ≠ 卡片 1,820，退回修改。
```

第二步只改 `body.elements[0].icon.token`。错误路径指出具体字段，规则名表明图标不在本地图标库中。把它恢复为原值，确认校验恢复通过。

第四步同时改 `config.summary.content` 和 `body.elements[3].columns[0].elements[1].content`，让摘要和正文互相吻合。此时停一下，问听众「两处数字相同，能发了吗？」再按回车显示最后一行。

**最后一行来自演示脚本的独立比对。** 它只核对「新增用户」这一项。校验器只接收卡片，没读到 G1 原文。上线前还需逐项核对其他数字、单位和环比。这次实验也没有验证视觉效果和实际送达。

## 复现条件

四个子进程分别返回上面展示的退出码。第二次的预期错误也要命中指定路径与规则，整场演示才算复现成功，脚本退出码为 0。缺少输入或结果不符时脚本返回 2。

下表记录本次使用的文件 SHA-256。脚本在调用前核对校验器指纹。这些记录只对应本机已安装版本，未核验完整分发包。

| 文件 | SHA-256 |
| --- | --- |
| `scripts/validate_card.ts` | `e8d6f7d4afb6933d9d49b44333469e4b1763fe290f153d8278592ba097de2f38` |
| `references/card-schema.json` | `9f8073e816af3eb35dfe927e6dd3fae1f078436944ca566b67b498b563ced750` |
| `samples/weekly-report.card.json` | `89ac10003c307489750e3b0ad0dfc24a7912571d9326937f97ad50147867305a` |
