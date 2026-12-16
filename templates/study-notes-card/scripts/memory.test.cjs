// 离线回归：node --test templates/study-notes-card/scripts/memory.test.cjs
// 验证记忆迭代标准：记录、覆盖、休眠、恢复、硬门禁候选、--fixed、MEMORY_DIR。每个用例用临时目录，不碰仓库里的 memory/。
'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync,spawnSync}=require('child_process')
const GATE=path.join(__dirname,'gate.cjs'),REMEMBER=path.join(__dirname,'remember.cjs')
const tmp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'mem-'))
function env(mem){return {...process.env,MEMORY_DIR:mem}}
function round(mem,iter,feedback,plan,gateArgs=[]){
  const run=tmp()
  if(plan){fs.writeFileSync(path.join(run,'plan.json'),JSON.stringify(plan));spawnSync(process.execPath,[GATE,path.join(run,'plan.json'),...gateArgs],{env:env(mem)})}
  fs.writeFileSync(path.join(run,'feedback.json'),JSON.stringify({iter,task:iter,items:feedback}))
  return JSON.parse(execFileSync(process.execPath,[REMEMBER,String(iter),run],{env:env(mem)}).toString())
}
const rub=(mem)=>JSON.parse(fs.readFileSync(path.join(mem,'rubric.json'),'utf8'))
const item=(mem,id)=>rub(mem).items.find(i=>i.id===id)
const MINT={key:'accent',say:'我们团队的卡片统一用薄荷色（accent 用 mint）。'}
const BUTTER={key:'accent',say:'团队换了视觉规范：从现在起统一用奶黄色（accent 用 butter），不再用薄荷色。'}
const ok={title:'本周学习小结',summary:'学习手记 · 本周学习小结',accent:'mint',blocks:[{type:'notice',text:'x'}]}

test('用户指出一次就记，并写进生成前必读', () => {
  const mem=tmp(); round(mem,1,[MINT])
  assert.equal(item(mem,'accent').count,1)
  assert.deepEqual(item(mem,'accent').check,{kind:'field',path:'accent',equals:'mint',default:'butter'})
  assert.match(fs.readFileSync(path.join(mem,'notes.md'),'utf8'),/\[accent\]/)
})
test('偏好改变：以新意见为准，旧文字进 history，检查值跟着换', () => {
  const mem=tmp(); round(mem,1,[MINT]); round(mem,13,[BUTTER])
  const it=item(mem,'accent'); assert.equal(it.count,2); assert.equal(it.check.equals,'butter')
  assert.deepEqual(it.history,[{until:13,rule:MINT.say}])
})
test('连续 6 轮安静转休眠：移出必读，门禁仍检查；被门禁拦下就恢复', () => {
  const mem=tmp(); round(mem,1,[MINT])
  for(let i=2;i<=6;i++)assert.deepEqual(round(mem,i,[],ok).dormant,[])
  assert.deepEqual(round(mem,7,[],ok).dormant,['accent'])
  assert.doesNotMatch(fs.readFileSync(path.join(mem,'notes.md'),'utf8'),/\[accent\]/)
  const bad={...ok,accent:'butter'},run=tmp(); fs.writeFileSync(path.join(run,'plan.json'),JSON.stringify(bad))
  assert.equal(spawnSync(process.execPath,[GATE,path.join(run,'plan.json')],{env:env(mem)}).status,1,'休眠条目门禁照样拦')
  assert.deepEqual(round(mem,8,[],bad).active,['accent'])
})
test('自查修正用 --fixed 报上，同样算门禁拦下，条目不进入休眠', () => {
  const mem=tmp(); round(mem,1,[{key:'periodic_conclusion',say:'周期汇报要有一句用数字说话的结论。'}])
  for(let i=2;i<=6;i++)round(mem,i,[],ok)
  assert.deepEqual(round(mem,7,[],ok,['--fixed','periodic_conclusion']).active,['periodic_conclusion'])
  assert.equal(item(mem,'periodic_conclusion').gate_hits,1)
})
test('硬门禁候选：只有普适类别累计 3 次才标记，口味类不标', () => {
  const mem=tmp(),F={key:'fidelity',say:'不要编数字。'}
  round(mem,1,[F,MINT]); round(mem,2,[F,MINT])
  assert.deepEqual(round(mem,3,[F,MINT]).hard_candidates,['fidelity'])
  assert.equal(item(mem,'accent').hard_candidate,false)
})
test('MEMORY_DIR 隔离：两个团队各用各的记忆，门禁结论不同', () => {
  const a=tmp(),b=tmp(); round(a,1,[MINT]); round(b,1,[BUTTER])
  const run=tmp(),p=path.join(run,'plan.json'); fs.writeFileSync(p,JSON.stringify(ok))
  assert.equal(spawnSync(process.execPath,[GATE,p],{env:env(a)}).status,0)
  assert.equal(spawnSync(process.execPath,[GATE,p],{env:env(b)}).status,1)
})
