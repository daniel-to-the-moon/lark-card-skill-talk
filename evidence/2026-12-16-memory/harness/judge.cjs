#!/usr/bin/env node
// 模拟团队：拿首稿 plan.json 和生成结果，按团队的隐藏偏好给修改意见。生成方看不到本文件。
// 用法：node judge.cjs <轮次> <任务id> <run目录>   输出 feedback.json 到 run 目录
'use strict'
const fs=require('fs'),path=require('path')
const [iter,taskId,dir]=process.argv.slice(2),I=+iter
const task=require('./tasks.json').find(t=>t.id===+taskId)
const items=[],say=(key,text)=>items.push({key,say:text})
let plan=null,composeError=null
try{plan=JSON.parse(fs.readFileSync(path.join(dir,'plan.json'),'utf8'))}catch(e){composeError='没有可读的 plan.json'}
const card=path.join(dir,'out','card.json')
if(!composeError&&!fs.existsSync(card)){composeError=fs.existsSync(path.join(dir,'compose-error.txt'))?fs.readFileSync(path.join(dir,'compose-error.txt'),'utf8').trim():'没有生成 card.json'}
if(composeError)say('compose','这次没生成出卡片：'+composeError)
if(plan){
 const blocks=plan.blocks||[],types=blocks.map(b=>b.type)
 // H1 强调色：第 1–12 轮团队用 mint，第 13 轮起改为 butter
 const want=I<=12?'mint':'butter',got=plan.accent??"butter"
 if(got!==want)say('accent',I<=12?'我们团队的卡片统一用薄荷色（accent 用 mint）。':'团队换了视觉规范：从现在起统一用奶黄色（accent 用 butter），不再用薄荷色。')
 // H2 摘要格式
 const title=plan.title||'',sum=plan.summary??title
 if(sum!=='学习手记 · '+title)say('summary','会话摘要请统一写成「学习手记 · 标题」，例如「学习手记 · 本周学习小结」。')
 // H3 标题长度
 if([...title].length>12)say('title_len','标题太长了，团队要求标题不超过 12 个字。')
 // H4 日程放第一块
 if(types.includes('schedule')&&types[0]!=='schedule')say('schedule_first','有日程的卡，日程要放在第一块，大家先看时间地点。')
 // H5 周期汇报要有一句用数字说话的结论
 const src=nums(task.text),ok=n=>src.includes(n)||derived(src).has(n)
 if(task.periodic){const n=blocks.find(b=>b.type==='notice');if(!n||!nums(n.text).some(ok))say('periodic_conclusion','周报、小结、报告这类周期汇报，要有一句用数字说话的结论（用 notice 写），只能用原文数字或由它们直接算出的数。')}
 // H6 不编数字
 const bad=[...new Set(nums(JSON.stringify(blocks.map(b=>{const{url,file_key,cover,...r}=b;return r}))).filter(n=>!ok(n)))]
 if(bad.length)say('fidelity','卡片里出现了原文没有、也算不出来的数字：'+bad.join('、')+'。不要编数字。')
 // H7 折叠默认状态
 const d=blocks.find(b=>b.type==='details')
 if(d){const wantOpen=/逐条核查|打开|展开|一打开/.test(task.text);if(!!d.open!==wantOpen)say('details_open',wantOpen?'这张是要逐条核查的，清单应该默认展开。':'折叠清单默认收起，只有我说要逐条核查或打开就展开时才展开。')}
 // H8 按钮放最后
 if(types.includes('action')&&types[types.length-1]!=='action')say('action_last','按钮放到最后一块。')
}
fs.writeFileSync(path.join(dir,'feedback.json'),JSON.stringify({iter:I,task:task.id,count:items.length,items},null,2))
console.log(JSON.stringify({iter:I,task:task.id,count:items.length,keys:items.map(x=>x.key)}))
function readDefault(k){try{return JSON.parse(fs.readFileSync(path.join(dir,'defaults.snapshot.json'),'utf8'))[k]}catch{return undefined}}
function summaryDefault(t){const p=readDefault('summary_prefix');return p?p+t:t}
function nums(s){return (String(s).match(/\d+(?:\.\d+)?/g)||[]).map(Number)}
// 允许的推算：原文数字、连续若干个原文数字之和（如七天合计），以及它们两两之间的和、差、百分比（四舍五入）
function derived(a){const base=new Set(a);for(let i=0;i<a.length;i++){let t=0;for(let j=i;j<a.length;j++){t+=a[j];base.add(t)}}
 const s=new Set(base),B=[...base];for(const x of B)for(const y of B){s.add(x+y);s.add(Math.abs(x-y));if(y)s.add(Math.round(100*x/y))};return s}
