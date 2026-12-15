# 音视频组件与配图模板

「学习手记」模板已包含音频、视频两个原生 Card 2.0 组件和视频封面图。公开模板保留可复用的主题、组件布局和素材字段，不包含本次机器人上传后生成的私有键。

## 模板文件

- [音频计划](../templates/study-notes-card/assets/audio.plan.json)：一张暖白主题音频卡。
- [视频计划](../templates/study-notes-card/assets/video.plan.json)：同主题视频卡，带封面图片槽。
- [封面图片](../templates/study-notes-card/assets/media-cover-template.png)：可上传到目标应用的配图。
- [SVG 源图](../templates/study-notes-card/assets/media-cover-template.svg)：可继续编辑的原创插图源文件。
- [Skill 入口](../templates/study-notes-card/SKILL.md)：描述计划格式、组件和离线生成流程。

![学习手记音视频封面](../templates/study-notes-card/assets/media-cover-template.png)

## 生成流程

1. 用目标机器人上传本次要展示的音频和视频，分别取得目标应用返回的 `file_key`。上传封面源图后取得同一目标应用返回的 `img_key`。
2. 复制对应 `.plan.json` 到任务目录，填入真实键。`file_key` 留空的模板不能直接生成卡片。视频 `cover` 可以留空或删掉，留空按不加封面处理。
3. 在 Skill 根目录用 `scripts/compose.cjs` 生成；输出到一个新的空目录：

   ```sh
   node scripts/compose.cjs assets/audio.plan.json ../audio-card-draft
   node scripts/compose.cjs assets/video.plan.json ../video-card-draft
   ```

4. 检查输出的 `card.json`，再通过当前目标应用预览。离线脚本只核对素材键格式，分辨不出格式正确的键是不是编的；不上传、不发送，也不验证素材是否属于该应用或客户端能否播放。

## 可改与固定

| 内容 | 可改范围 | 约束 |
| --- | --- | --- |
| 标题、摘要、纸艺强调色 | 按计划中的字段修改 | 只用已支持的文本限制与 `butter` / `mint` 强调色 |
| 音频/视频素材 | 换成用户授权、目标应用返回的真实 `file_key` | 不填本地路径、URL 或猜测键 |
| 视频封面 | 上传图片后填真实 `img_key`，也可省略 | 封面图源本身不是卡片图片键 |
| 播放器控件 | 由飞书客户端渲染 | 不通过卡片主题任意定制外观或交互 |
| 总览中的图文插槽 | 按 [图片绑定说明](../templates/study-notes-card/references/images.md) 重新绑定 | 公开的 `assets/board.json` 已清除机器人专属图片键 |

音视频消息可能不支持转发。当前生成脚本在含媒体组件时会按模板规则关闭 `enable_forward`。真实播放、封面显示和不同客户端的布局仍需在目标飞书客户端检查。
