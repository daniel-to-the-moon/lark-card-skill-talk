import assert from 'node:assert/strict';
import test from 'node:test';
import { paused, discussionContext } from './worker.mjs';
import { requestText, eligibleTopic, eligiblePR, marker, alreadyPosted,
  current, pendingQuestions, render, redact, runBatch } from './policy.mjs';

const owner = { id: 15305918, type: 'User' };
const labels = (...names) => names.map(name => ({ name }));
const topic = { kind: 'topic', number: 1, id: 888 };
const pr = { kind: 'pr', number: 23, sha: 'a'.repeat(40), base: 'b'.repeat(40) };

test('participant evidence preserves its comment ID without granting command access', () => {
  const c = {id:42,user:{id:13,type:'User'},body:'实践记录\n包哈希核对：待复核'};
  const command = {...c, id:43, body:'/gpt '+c.body};
  const ctx = discussionContext({},'记录？','doc','text',[c, command, {...c,id:44,body:'实践记录？'}]);
  assert.equal(requestText(command),'');
  assert.deepEqual(ctx.data.records,[{id:42,author:'参与者',text:c.body}]);
  assert.equal(ctx.incomplete, false);
});

test('an omitted record or truncated document is disclosed to both the model and reader', () => {
  const c = {user:owner, body:'实践记录'};
  for (const [doc,thread] of [['a'.repeat(16001),[]],['',Array(6).fill(c)],['',[{...c,body:c.body.repeat(700)}]]]) {
    const ctx = discussionContext({},'问题','file',doc,thread);
    assert(ctx.incomplete && ctx.data.incomplete);
    assert.match(render(topic,{status:'reply', summary:'答复', points:[]},ctx.incomplete),/部分资料/);
  }
});

test('either pause variable is honored even on a subsequent page', () => {
  const first = {variables: Array.from({length:100}, (_,i) => ({name:'OTHER_'+i, value:'off'}))};
  assert.equal(paused(() => [first]), false);
  for (const [name, value] of [['DEVLOOP_PAUSED','True'], ['DEVLOOP_REVIEWER',' OFF ']]) {
    assert.equal(paused(path => {
      assert.equal(path, 'actions/variables');
      return [first, {variables:[{name, value}]}];
    }), true);
  }
});

test('render removes all C0 and C1 control characters from model text', () => {
  const controls = String.fromCharCode(0, 31, 127, 128, 159);
  const text = render(pr, {status:'clear',summary:'甲'+controls+'乙',points:[]});
  assert.match(text, /甲 乙/);
});

test('only the owner can ask GPT with a leading command and a question', () => {
  for (const body of ['  /GpT  如何验证？  ', '@GPT 如何验证？']) {
    assert.equal(requestText({ user: owner, body }), '如何验证？');
  }
  for (const body of ['@gpt', '/gpt  ', '/gptx 你好', '@gptbot 你好', '请 @gpt 回答', '> /gpt 你好', '引用\n@gpt 你好']) {
    assert.equal(requestText({ user: owner, body }), '', body);
  }
  for (const user of [{ ...owner, id: 42 }, { ...owner, type: 'Bot' }]) {
    assert.equal(requestText({ user, body: '/gpt 你好' }), '');
  }
});

test('the command and the start of its question must share the first line', () => {
  for (const body of ['/gpt\n问题', '@gpt  \r\n问题', '\n/gpt 问题']) {
    assert.equal(requestText({ user:owner, body }), '');
  }
  assert.equal(requestText({ user:owner, body:'  /gpt 问题\n补充资料  ' }), '问题\n补充资料');
});

test('authorization schemes and opaque values are both redacted', () => {
  for (const header of ['Authorization: Bearer dummy.value', 'authorization = Basic\tdummy.value',
    '"Authorization": "Bearer dummy.value"', 'AUTHORIZATION: dummy.value']) {
    assert.doesNotMatch(redact(header), /dummy|bearer|basic/i);
  }
});

test('only open topic issues qualify and access requests are always excluded', () => {
  const issue = { number: 1, state: 'open', labels: labels('topic') };
  assert.equal(eligibleTopic(issue), true);
  for (const patch of [
    { number: 9 }, { state: 'closed' }, { pull_request: {} }, { labels: [] },
    { labels: labels('topic', 'access') }, { labels: labels('hold', 'topic') },
  ]) assert.equal(eligibleTopic({ ...issue, ...patch }), false);
});

test('open pull requests to this repository’s main branch include drafts unless held', () => {
  const base = { ref: 'main', repo: { id: 1494179193 } };
  const pull = { number: 23, state: 'open', base, draft: true, labels: [] };
  assert.equal(eligiblePR(pull), true);
  assert.equal(eligiblePR({ ...pull, draft: false }), true);
  for (const patch of [
    { state: 'closed' }, { labels: labels('hold') },
    { base: { ...base, ref: 'dev' } }, { base: { ...base, repo: { id: 42 } } },
  ]) assert.equal(eligiblePR({ ...pull, ...patch }), false);
});

test('deduplication requires the owner’s exact trailing marker for these inputs', () => {
  for (const job of [topic, pr]) {
    const tag = marker(job);
    assert.match(tag, /^<!--[^\r\n]+-->$/);
    const body = '回复\n\n' + tag;
    const posted = [{ user: owner, body }];
    assert.equal(alreadyPosted(posted, job), true);
    assert.equal(alreadyPosted([{ user: { ...owner, id: 42 }, body }], job), false);
    assert.equal(alreadyPosted([{ user: owner, body: body + '\n引用' }], job), false);
    assert.equal(alreadyPosted([{ user: owner, body: body.slice(0, -1) }], job), false);
    const changes = job === pr ? [{ sha: 'c'.repeat(40) }, { base: 'd'.repeat(40) }] : [{ id: 889 }];
    for (const patch of changes) assert.equal(alreadyPosted(posted, { ...job, ...patch }), false);
  }
});

test('failed batches rotate across polls without skipping older questions', () => {
  const since = '2026-12-14T08:00:00.000Z';
  const state = { createdAt:since, since };
  const start = Date.parse(since) + 300000;
  const jobs = [pr, ...[1,2,3,4,5].map(id => ({ ...topic, id }))];
  const seen = [];
  const fail = job => { seen.push(marker(job)); return false; };
  assert.equal(runBatch(jobs,state,start,fail), 3);
  assert.equal(state.since, since);
  assert.equal(state.lastAttempt, seen.at(-1));
  const restored = JSON.parse(JSON.stringify(state));
  assert.equal(runBatch([...jobs].reverse(),restored,start,fail), 3);
  assert.equal(new Set(seen).size, 6);
  assert.equal(restored.since, since);
  assert.equal(runBatch([pr],restored,start,fail), 1);
  assert.equal(restored.since, since);
  assert.equal(runBatch(jobs,restored,start,() => true), 0);
  assert.equal(restored.since, since);
  assert.equal(runBatch([topic],restored,start,() => true), 0);
  assert.equal(restored.since, new Date(start-120000).toISOString());
});

test('do not publish on a stale head or base, on hold or after a manual close', () => {
  const open = { number:pr.number, state:'open', labels:[], head:{sha:pr.sha},
    base:{ref:'main',sha:pr.base,repo:{id:1494179193}} };
  assert(current(pr, open, []));
  for (const changes of [{head:{sha:'next'}},{base:{...open.base,sha:'other'}},
    {state:'closed'},{labels:labels('hold')},{number:11}]) {
    assert(!current(pr, {...open,...changes}, []));
  }
  const own = {user:owner,body:'review\n'+marker(pr)};
  assert(!current(pr,open,[own]));
});

test('an edited or deleted question expires, and overlapping polls do not replay', () => {
  const comment={id:888,user:owner,body:'/gpt 口径？',created_at:'2026-12-14T08:00:00Z'};
  const issue={number:1,state:'open',labels:labels('topic')};
  const [job]=pendingQuestions([comment],1,comment.created_at);
  assert.equal(job.question,'口径？');
  assert(current(job,issue,[comment]));
  assert(!current(job,issue,[]));
  assert(!current(job,issue,[{...comment,body:'/gpt 其他问题'}]));
  assert.deepEqual(pendingQuestions([comment],1,'2026-12-14T08:01:00Z'),[]);
  assert.deepEqual(pendingQuestions([comment,{user:owner,body:marker(job)}],1,comment.created_at),[]);
});

test('never treat a partial diff as an all-clear or invoke users or render model HTML', () => {
  const data={status:'clear',summary:'文本 @someone <img src="https://example.com/1"> /Users/name/foo',points:[]};
  const result=render(pr,data,true);
  assert.match(result,/需人工核对/);
  assert.doesNotMatch(result,/未发现阻塞项|@someone|<img|example.com|Users/);
  assert(result.endsWith(marker(pr)));
  assert.throws(()=>render(topic,data));
  const reply=render(topic,{...data,status:'reply'});
  assert.match(reply,/未独立跑包，不计入议题实践结论/);
  assert(reply.endsWith(marker(topic)));
});
