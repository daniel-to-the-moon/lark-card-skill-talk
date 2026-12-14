// One owner, one public repository. Neither source nor destination comes from issue text.
export const ownerId = 15305918;
export const repoId = 1494179193;
export const repo = 'daniel-to-the-moon/lark-card-skill-talk';
const owner = c => c.user?.id === ownerId && c.user.type === 'User';
const has = (item, label) => item.labels.some(l => l.name.toLowerCase() === label);
const open = item => item.state === 'open' && !has(item, 'hold') && !has(item, 'access');

export function eligiblePR(pr) {
  return open(pr) && pr.base?.ref === 'main' && pr.base.repo?.id === repoId;
}
export function eligibleTopic(issue) {
  return issue.number !== 9 && !issue.pull_request && open(issue) && has(issue, 'topic');
}
export function requestText(comment) {
  if (!owner(comment)) return '';
  return comment.body?.trimEnd().match(/^[ \t]*[/@]gpt[ \t]+(\S[\s\S]*)$/i)?.[1] || '';
}
export function marker(job) {
  const key = job.kind === 'pr' ? job.sha + ':' + job.base : job.id;
  return '<!-- talk-gpt:v1:' + job.kind + ':' + job.number + ':' + key + ' -->';
}
export function alreadyPosted(comments, job) {
  const tag = marker(job);
  return comments.some(c => owner(c) && c.body?.trimEnd().endsWith(tag));
}
export function pendingQuestions(comments, number, since) {
  return comments.flatMap(c => {
    const question = requestText(c);
    if (!question || Date.parse(c.created_at) < Date.parse(since)) return [];
    const job = { kind:'topic', number, id:c.id, question };
    return alreadyPosted(comments,job) ? [] : [job];
  });
}
export function current(job, item, comments) {
  if (item.number !== job.number || alreadyPosted(comments, job)) return false;
  if (job.kind === 'pr') return eligiblePR(item) && item.head.sha === job.sha && item.base.sha === job.base;
  return eligibleTopic(item) && comments.some(c => c.id === job.id && requestText(c) === job.question);
}

// Resume after the last key even if it disappeared or GitHub reordered the list.
export function runBatch(jobs, state, start, attempt) {
  const pending = new Map(jobs.map(job => [marker(job), job]));
  const keys = [...pending.keys()].sort();
  const offset = Math.max(0, keys.findIndex(key => key > (state.lastAttempt ?? '')));
  const count = Math.min(keys.length, 3);
  let failed = 0;
  for (let i = 0; i < count; i++) {
    state.lastAttempt = keys[(offset + i) % keys.length];
    if (!attempt(pending.get(state.lastAttempt))) failed++;
  }
  if (!failed && count === keys.length) {
    // Overlap API indexing by two minutes. Comment IDs make replays harmless.
    state.since = new Date(Math.max(Date.parse(state.createdAt), start - 120000)).toISOString();
  }
  return failed;
}

// The bot is a document reviewer. Only the wrapper can add links, mentions or metadata.
export function redact(text) {
  return text.replace(/(?:\/Users\/|\/home\/|[A-Za-z]:\\Users\\)\S+/gi,'[本机路径]')
    .replace(/\bauthorization["']?\s*[:=]\s*["']?(?:(?:bearer|basic)\s+)?\S+/gi,'[已隐去]')
    .replace(/\b(?:sk-|gh[pousr]_|github_pat_|cli_|ou_|om_|oc_|tbl|app|xox[baprs]-)[\w-]{9,}\b/gi,'[已隐去]')
    .replace(/(?:api[_ -]?key|token|password|secret)\s*[:=]\s*\S+/gi,'[已隐去]')
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi,'[邮箱]');
}
function plain(text, limit) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('invalid response');
  return redact(text).trim().replace(/[\s\p{Cc}\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/gu,' ')
    .replace(/(?:https?:\/\/|www\.)\S+/gi,'[链接已省略]').replace(/@/g,'＠').replace(/#/g,'＃')
    .replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/([\\`*_~\[\]|])/g,'\\$1').slice(0,limit);
}
export function render(job, result, incomplete = false) {
  const isPR = job.kind === 'pr';
  const headings = { findings:'建议修改', clear:'未发现阻塞项', limited:'需人工核对', reply:'资料答疑' };
  if (!(isPR ? ['findings','clear','limited'] : ['reply']).includes(result.status) ||
      !Array.isArray(result.points) || result.points.length > 5) throw new Error('invalid verdict');
  const status = incomplete && result.status === 'clear' ? 'limited' : result.status;
  const title = isPR ? 'PR 审查 · ' + job.sha.slice(0,8) : '议题答疑';
  const rows = ['执行者：GPT（Codex · ' + title + '）'];
  if (isPR) {
    rows.push('**' + headings[status] + '**　' + plain(result.summary,340));
  } else {
    rows.push('回复[本次提问](https://github.com/' + repo + '/issues/' + job.number + '#issuecomment-' + job.id +
      ')。仅核对公开资料，未独立跑包，不计入议题实践结论。' +
      (incomplete ? '本次仅收到部分资料，未覆盖的内容仍需核对。' : ''), plain(result.summary,440));
  }
  if (result.points.length) rows.push(result.points.map(p => '- ' + plain(p,480)).join('\n'));
  if (isPR) {
    const scope = incomplete ? '部分差异未提供或已截断，请人工复核。' : '';
    rows.push('只读审查公开差异，未运行 PR 代码。' + scope + '是否合并由维护者决定。');
  }
  return [...rows, marker(job)].join('\n\n');
}
