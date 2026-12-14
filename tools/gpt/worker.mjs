import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate } from './model.mjs';
import { ownerId, repoId, repo, eligiblePR, eligibleTopic, pendingQuestions,
  alreadyPosted, current, render, runBatch } from './policy.mjs';

const root = join(homedir(),'.local/share/lark-card-skill-talk-gpt');
const cursor = join(root,'cursor.json');
const log = (...items) => console.log(new Date().toISOString(),...items);
const apiRoot = 'repos/' + repo;
const positive = n => Number.isSafeInteger(n) && n > 0;
function api(endpoint, options = {}) {
  const args = ['api','--hostname','github.com',endpoint];
  if (options.pages) args.push('--paginate','--slurp');
  if (options.body) {
    if (!new RegExp('^' + apiRoot + '/issues/[1-9][0-9]*/comments$').test(endpoint)) throw new Error('unexpected write target');
    args.push('-X','POST','--input','-');
  }
  const run = spawnSync('gh',args,{
    input:options.body && JSON.stringify({body:options.body}), encoding:'utf8',
    timeout:45000,killSignal:'SIGKILL',maxBuffer:24*1024*1024
  });
  if (run.status !== 0) throw new Error('GitHub request failed ' + endpoint.split('?')[0] + ' ' + (run.error?.code ?? run.status));
  const result = JSON.parse(run.stdout);
  return options.pages ? result.flat() : result;
}
const get = path => api(apiRoot + '/' + path);
const all = path => api(apiRoot + '/' + path + (path.includes('?') ? '&' : '?') + 'per_page=100',{pages:true});
const comments = n => all('issues/' + n + '/comments');
export function paused(fetchPages = all) {
  // Unlike list endpoints, each page wraps its results in a variables array.
  const pages = fetchPages('actions/variables');
  return pages.some(page => page.variables.some(({name,value}) =>
    (name === 'DEVLOOP_PAUSED' && value.trim().toLowerCase() === 'true') ||
    (name === 'DEVLOOP_REVIEWER' && value.trim().toLowerCase() === 'off')));
}
function verifyTarget() {
  const target = api(apiRoot);
  if (target.id !== repoId || target.owner.id !== ownerId || target.archived || target.private ||
      target.default_branch !== 'main' || api('user').id !== ownerId) throw new Error('unexpected repository or account');
}
function prJob(pr) {
  return {kind:'pr',number:pr.number,sha:pr.head.sha,base:pr.base.sha};
}
function reviewInput(pr) {
  const files = all('pulls/' + pr.number + '/files');
  let budget = 64000;
  let incomplete = files.length !== pr.changed_files || files.length > 80;
  const changes = files.slice(0,80).map(f=>{
    const patch = f.patch?.slice(0,Math.min(budget,24000)) || '';
    if (!patch || patch.length !== f.patch.length) incomplete = true;
    budget -= patch.length;
    return {path:f.filename, status:f.status, plus:f.additions,minus:f.deletions,patch};
  });
  const guidelines = Buffer.from(get('contents/README.md?ref='+pr.base.sha).content,'base64').toString('utf8').slice(0,5000);
  return {incomplete,data:{baselineReadme:guidelines,title:pr.title, description:pr.body?.slice(0,3500),incomplete,changes}};
}
export function discussionContext(issue, question, file, md, thread) {
  const description = issue.body || '';
  const records = thread.filter(c => c.body?.includes('实践记录') &&
    !c.body.includes('<!-- talk-gpt:') && !/^[ \t]*[/@]gpt\s/i.test(c.body) &&
    (c.user?.id === ownerId || /包哈希核对|practice-record\.md/i.test(c.body)));
  const recent = records.slice(-5);
  const incomplete = recent.length < records.length || recent.some(c => c.body.length > 2600) ||
    description.length > 3600 || md.length > 16000;
  return {incomplete, data:{title:issue.title, description:description.slice(0,3600), question,
    records:recent.map(c=>({id:c.id, author:c.user?.id === ownerId ? '维护者' : '参与者',
      text:c.body.slice(0,2600)})), source:file, document:md.slice(0,16000), incomplete}};
}
function discussionInput(issue, question) {
  const n = issue.number;
  const related = {1:'baseline',2:'evidence',3:'baseline',4:'evidence',5:'prompt-guide',
    6:'baseline',7:'outline',8:'practice',10:'ui-catalog',11:'restoration-report'};
  const file = 'docs/' + (related[n] || 'outline') + '.md';
  const md = Buffer.from(get('contents/' + file + '?ref=main').content,'base64').toString('utf8');
  return discussionContext(issue, question, file, md, comments(n));
}

function queue(since) {
  const jobs=[];
  for (const pr of all('pulls?state=open&base=main').filter(eligiblePR)) {
    const job=prJob(pr);
    if (!alreadyPosted(comments(job.number),job)) jobs.push(job);
  }
  const issues = all('issues?state=open&labels=topic&since=' + encodeURIComponent(since));
  for (const issue of issues.filter(eligibleTopic)) {
    jobs.push(...pendingQuestions(comments(issue.number),issue.number,since));
  }
  return jobs;
}

function readItem(job) {
  return get((job.kind==='pr'?'pulls/':'issues/') + job.number);
}
function fresh(job,item) {
  if (job.kind==='topic' && !eligibleTopic(item)) return false;
  return current(job,item,comments(job.number));
}
function prepare(job,item) {
  if (job.kind === 'topic' && job.question.length > 2400) {
    return render(job,{status:'reply',summary:'问题过长，请把问题拆成几条较短的 /gpt 评论，每条不超过 2400 字符。',points:[]});
  }
  const {data,incomplete} = job.kind==='pr' ? reviewInput(item) : discussionInput(item,job.question);
  return render(job,generate(job,data),incomplete);
}
function handle(job) {
  const item = readItem(job);
  if (!fresh(job,item)) return;
  const body = prepare(job,item);
  // Re-read after inference. An author can push, close, edit, hold or pause meanwhile.
  verifyTarget();
  if (paused()) throw new Error('paused before publication');
  if (!fresh(job,readItem(job))) return;
  const posted=api(apiRoot + '/issues/' + job.number + '/comments',{body});
  if (!alreadyPosted([posted],job)) throw new Error('could not confirm published marker');
  log('posted',job.kind,job.number,posted.id);
}

function tick() {
  if (fileURLToPath(import.meta.url) !== join(root,'app/worker.mjs')) throw new Error('tick requires the installed service');
  const start=Date.now();
  const createdAt=new Date(start).toISOString();
  if (!existsSync(cursor)) writeFileSync(cursor,JSON.stringify({createdAt,since:createdAt}),{flag:'wx',mode:0o600});
  const state = JSON.parse(readFileSync(cursor,'utf8'));
  if (![state.since,state.createdAt].every(t=>Number.isFinite(Date.parse(t)))) throw new Error('invalid cursor');
  verifyTarget();
  if (paused()) return log('paused');
  const jobs=queue(state.since);
  const failed=runBatch(jobs,state,start,job => {
    try { handle(job); return true; }
    catch (e) {
      log('failed',job.kind,job.number,e instanceof SyntaxError ? 'invalid response' : e.message.slice(0,130));
      return false;
    }
  });
  writeFileSync(cursor+'.next',JSON.stringify(state),{mode:0o600});
  renameSync(cursor+'.next',cursor);
  if (failed) throw new Error('retry at next poll');
  log('checked',jobs.length,'pending at start');
}

function main([mode,value,...rest]) {
  if (mode==='tick') return tick();
  const number=Number(value);
  if (!positive(number) || number===9 || !['review','ask'].includes(mode)) {
    throw new Error('preview only: review PR_NUMBER | ask TOPIC_NUMBER QUESTION');
  }
  verifyTarget();
  if (mode==='review') {
    const item=get('pulls/'+number);
    if (item.base.repo.id!==repoId) throw new Error('unexpected target');
    console.log(prepare(prJob(item),item));
  } else {
    const item=get('issues/'+number);
    if (!eligibleTopic(item) || !rest.join(' ').trim()) throw new Error('expected an open topic and a question');
    console.log(prepare({kind:'topic',number,id:0,question:rest.join(' ')},item)
      .replace(/\[本次提问\]\([^)]+\)/,'本次模拟提问'));
  }
}

if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch(e) { log('stopped', e instanceof SyntaxError ? 'invalid response' : e.message.slice(0,160)); process.exitCode=1; }
}
