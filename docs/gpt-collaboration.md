# GPT 怎样参与协作

参考 [a2a-devloop 的本机审核方式](https://github.com/daniel-to-the-moon/a2a-devloop/tree/067797e4dbf2e3880fc1162b5fd513545664157c)。维护者的 Mac 每 5 分钟检查一次。GPT 通过维护者的 GitHub 账号发表带有「执行者：GPT（Codex）」署名的普通评论。它不改文件、不作 GitHub 批准、不合并，也不自动发布。

## 审查 PR

1. 打开面向本仓库 main 的 PR，草稿也可以。GPT 读取标题、描述、基线 README 和公开差异。它不检出分支，不执行 PR 里的代码，不打开压缩包。
2. 重点核对分享材料的依据、样例和评测口径。改动涉及二进制文件或差异过长时，会说明未覆盖的部分。自动评论不代替测试、实际渲染或维护者的验收。
3. 修改后继续向原分支提交。每个 PR 以头提交和目标分支提交的组合去重。回复前再检查一次。遇到新提交、关闭或暂停时，不把旧结论发到新版本。
4. 维护者核对结果，决定是否合并。

## 按需答疑

仓库所有者在带有 `topic` 标签的开放 Issue 新发一条评论，第一行用 `/gpt` 加空格开头。例如在 [还原度实验](https://github.com/daniel-to-the-moon/lark-card-skill-talk/issues/11) 下写

```text
/gpt 请对照实验报告解释主评和复评的分数，哪些材料还不足以证明还原度上限？
```

也识别行首的 `@gpt`。请优先用 `/gpt`，以免误提及其他 GitHub 用户。机器人、其他账号、正文中间的引用、安装前的旧评论、#9 及带有 `access` 标签的议题均不触发。每条提问按评论 ID 回复一次。追问时新发评论即可。

GPT 只引用公开议题、最近五条匹配的实践记录和相关文档。参与者的记录需包含“实践记录”及“包哈希核对”或 `practice-record.md`。引用时按评论编号区分来源。资料截断时会提示，问题超过 2400 字符请分条提问。

**资料答疑不计入实践结论**。正式立场仍按[实践指南](practice.md)和[评论模板](comment-template.md)提交独立记录。不要在问题里粘贴私有包、内部链接、凭据或个人信息。

## 维护者操作

需要 macOS、Node.js 22 以上、已登录仓库所有者账号的 GitHub CLI 和已登录的 Codex CLI。推理使用本机 Codex 的可用额度。总开关使用 GitHub Actions 仓库变量，账号需有读取权限。无需往仓库上传模型密钥。

先在可信的本地副本运行测试和只读预演。以下命令不会发评论。

```sh
node --test tools/gpt/*.test.mjs
node tools/gpt/worker.mjs review 12
node tools/gpt/worker.mjs ask 11 '两轮评分分别来自谁？'
```

确认后用以下命令管理服务。安装会立即检查打开的 PR。每次最多处理三个请求。只在一台机器上启用，避免多机同时回复。

```sh
bash tools/gpt/service.sh install
bash tools/gpt/service.sh status
tail -n 10 ~/.local/share/lark-card-skill-talk-gpt/worker.log
```

- **临时暂停** 在仓库 Actions 变量中设 `DEVLOOP_PAUSED=true` 或 `DEVLOOP_REVIEWER=off`，恢复时删掉对应变量。暂停期间不推进游标。单个 PR 或议题可加 `hold` 标签。暂缓的议题恢复后请重新提问。
- **停止** 运行 `bash tools/gpt/service.sh uninstall`。移除当前用户的启动项，保留本地日志和游标。
- **更新** 服务只执行安装时复制到本地的三个模块，不从分支自动拉代码。审阅新版本后重新运行安装命令。
- **离线** Mac 休眠、关机、退出登录或无法访问 GitHub 和 Codex 时不能审查。恢复后继续轮询。服务只记录时间、任务编号、结果与错误类别。失败时先检查两个 CLI 的登录状态。
