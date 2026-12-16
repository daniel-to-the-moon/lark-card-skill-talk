# 离线更换学习手记的图片键

切换飞书应用时，先取得目标应用有权使用的五个真实 `img_key`。公开模板的 `assets/board.json` 已将原图键替换为待绑定值，不能直接拿来发送。只有本地图片时，先向用户说明还需上传到目标应用并取得授权。此脚本只读写本地文件，不会上传、发送或验证图片权限。

| 映射字段 | 对应图片 | 使用位置 |
| --- | --- | --- |
| `tickets` | 课程票根横图，77∶29 | 总览顶部海报 |
| `marketing` | 纸艺扩音器，方图 | 总览和 `subjects` 左栏 |
| `statistics` | 折角统计图，方图 | 总览和 `subjects` 右栏 |
| `progress` | 课程进度环，方图 | 总览插图 |
| `quiz` | 测验答题纸与铅笔，方图 | 总览插图 |

没有原图时，可以上传 `assets/` 里的原创替代图：`weekly-poster.png`（海报，77∶29，也可用于 `poster` 模块）、`subject-marketing.png` 和 `subject-statistics.png`（方图，用于 `subjects` 两栏）。SVG 源图在同一目录。

1. 在原 Skill 目录外的工作目录执行以下命令。示例假设原 Skill 位于当前目录的 `study-notes-card` 下，`images.json` 尚不存在。

   ```sh
   (set -C; node ./study-notes-card/scripts/rebind-images.cjs --list > images.json)
   ```

2. 编辑 `images.json`，保留全部五个字段，将值换成对应的图片键。局部换图时保留其余仍有权限的原键。图片内容应符合原图说明和比例。请勿填本地路径、网址或文件键。
3. 指定原 Skill 之外尚不存在的新目录，父目录需已存在。执行后核对 `changed` 中的图位名。

   ```sh
   node ./study-notes-card/scripts/rebind-images.cjs images.json ./study-notes-card-new
   node ./study-notes-card-new/scripts/rebind-images.cjs --list
   ```

4. 用新副本中的 `scripts/compose.cjs` 按原计划重新生成。生成前先确认 `--list` 返回的五个值都是目标应用真实图片键。模板脚本会在生成总览或 `subjects` 模块时检查图片键，仍有待绑定值就会拒绝。可用 `{"preset":"board"}` 检查全部五处，再用包含 `subjects` 的计划核对左右栏。离线检查只确认映射结构和键格式。交付前在目标应用中确认实际显示。

新副本包含入口 `SKILL.md` 和 `agents`、`assets`、`references`、`scripts` 四个目录。脚本拒绝复制符号链接和特殊文件，只替换副本 `assets/board.json` 中对应的 `img_key`。原 Skill、已生成的卡片、视频封面和动态 `progress` 环图均保持不变。视频的 `cover` 是单独绑定的图片键，操作见 [媒体组件](media-components.md)。
