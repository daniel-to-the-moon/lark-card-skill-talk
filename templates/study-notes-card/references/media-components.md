# 音频、视频与封面图

模板已经支持 `audio`、`video` 两种原生媒体组件。示例计划在 [audio.plan.json](../assets/audio.plan.json) 和 [video.plan.json](../assets/video.plan.json)。它们的素材字段故意留空，不能直接发送；脚本只接受目标飞书应用返回的真实素材键。

## 绑定素材

1. 按用户授权向目标机器人上传音频或视频，取得同一应用返回的 `file_key`。不要把别的机器人或个人空间的键拿来复用。
2. 视频封面可使用可直接上传的 [media-cover-template.png](../assets/media-cover-template.png)；[SVG 源图](../assets/media-cover-template.svg) 供编辑。按目标应用支持的图片上传方式上传后，取得真实 `img_key`。
3. 复制对应计划到新的任务目录，填入真实键。不要把素材键提交到公开仓库。
4. 在 Skill 根目录运行下面的离线生成命令。输出目录必须是空目录。

```sh
node scripts/compose.cjs assets/audio.plan.json ../audio-card-draft
node scripts/compose.cjs assets/video.plan.json ../video-card-draft
```

脚本会输出 `plan.json`、`source.json`、`card.json` 和摘要。`card.json` 才是生成出的 Card 2.0；模板计划不是 Card JSON。脚本只做格式检查：`file_key` 不能为空、不能像占位值，并且要符合 `file_…` 格式；填了封面时要符合 `img_…` 格式。它分辨不出一个格式正确的键是不是编的、属于哪个应用、能不能播放。生成只在本地进行，不上传、不发送，也不证明素材权限；这些要在目标应用里预览才知道。

## 字段与限制

| 计划字段 | 生成的 Card 2.0 组件 | 说明 |
| --- | --- | --- |
| `type: "audio"` + `file_key` | `audio` | 使用原生音频播放器，进度与时间显示由模板固定；上传键必须属于目标应用。 |
| `type: "video"` + `file_key` | `video` | 使用原生视频播放器，默认不开放下载；客户端控件不随主题任意换肤。 |
| `cover`（可选） | `video.cover.img_key` | 只接受当前目标应用上传图片得到的真实 `img_key`，不能填路径或图片 URL。不要封面时删掉这个字段或留空，留空按不加封面处理。 |
| 总览图位 | `img` | 五个图位在 `assets/board.json` 中是待绑定值。按 [图片绑定说明](images.md) 为对应图位重新绑定。 |

浅色纸艺主题控制媒体卡周围的容器和音频底色。播放器本体由飞书客户端绘制；不同端的尺寸、控制条和播放行为应在真实客户端预览。静态 HTML 或本地组件示意不代表线上播放器效果。
