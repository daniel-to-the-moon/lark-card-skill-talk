#!/usr/bin/env node
// 记一次使用，并把反馈沉淀进 rubric。
// 用法：node remember.cjs <轮次> <run目录>
// run 目录里要有 feedback.json（用户对交付稿的修改意见），可选 gate-log.jsonl（门禁记录，含 --fixed 报上的自查修正）。
// 实验复现时还可放 draft-feedback.json（对首稿的同样评判），首稿有、交付稿没有的类别也算门禁拦下。
// 记忆位置：环境变量 MEMORY_DIR，缺省为本技能的 memory/ 目录。
// 规则：
//  1. 每条反馈按类别归入一个 rubric 条目；同类再次出现时计数加一，文字以最新一条为准（偏好变了就覆盖，旧文字进 history）。
//  2. 能用脚本判断的类别配上检查方式（CHECKS）；其余由模型自查。真实使用时由 AI 归类并写检查方式，这里用固定映射代替。
//  3. 休眠（第二版，2026-12-16 实验后修订）：
//     - 配了脚本检查的团队约定（颜色、摘要格式、模块顺序）不休眠：模型推不出约定，拿掉提醒就会犯，而一行提醒几乎不占地方。
//     - 需要判断力的条目，连续 DORMANT 个「适用且没出问题」的轮次后转休眠：移出生成前必读，门禁仍列入自查；被拦下或被用户再提就恢复。
//     - 不适用的轮次（比如周期结论遇到通知卡）不计数。适用与否来自门禁记录：脚本条目由门禁判断，自查条目由模型用 --applies 报上。
//  4. 硬门禁候选：普适、可客观判断的类别（UNIVERSAL）累计出现 HARD 次，标 hard_candidate=true，交人审后经 PR 写进校验脚本；不自动改硬门禁。
//     硬门禁（compose.cjs 校验）拦下的报错也记入日志，反复出现时说明文档或模板该改。
'use strict'
const fs=require('fs'),path=require('path')
const [iterArg,dir]=process.argv.slice(2),iter=+iterArg
const MEM=process.env.MEMORY_DIR||path.join(__dirname,'../memory'),RUB=path.join(MEM,'rubric.json'),LOG=path.join(MEM,'log.jsonl')
const DORMANT=6,HARD=3,UNIVERSAL=new Set(['fidelity','periodic_conclusion','compose'])
const CHECKS={
 accent:(say)=>{const m=say.match(/accent 用 (mint|butter)/);return m&&{kind:'field',path:'accent',equals:m[1],default:'butter'}},
 summary:()=>({kind:'summary_prefix',prefix:'学习手记 · '}),
 title_len:(say)=>{const m=say.match(/不超过 (\d+) 个字/);return m&&{kind:'max_len',path:'title',max:+m[1]}},
 schedule_first:()=>({kind:'first_if_present',type:'schedule'}),
 action_last:()=>({kind:'last_if_present',type:'action'})
}
const fb=JSON.parse(fs.readFileSync(path.join(dir,'feedback.json'),'utf8'))
let gate=[];try{gate=fs.readFileSync(path.join(dir,'gate-log.jsonl'),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse)}catch{}
let rub={items:[]};try{rub=JSON.parse(fs.readFileSync(RUB,'utf8'))}catch{}
const byId=Object.fromEntries(rub.items.map(i=>[i.id,i]))
const gateHits=new Set(gate.flatMap(g=>[...(g.failed||[]),...(g.fixed||[])]))
const applied=new Set(gate.flatMap(g=>g.applicable||[]))
try{const d=JSON.parse(fs.readFileSync(path.join(dir,'draft-feedback.json'),'utf8')),fin=new Set(fb.items.map(i=>i.key));for(const i of d.items)if(!fin.has(i.key))gateHits.add(i.key)}catch{}
for(const id of gateHits)if(byId[id]){byId[id].last_hit=iter;byId[id].gate_hits=(byId[id].gate_hits||0)+1}
for(const f of fb.items){
 if(f.key==='compose'){rub.hard_gate_errors=(rub.hard_gate_errors||[]);rub.hard_gate_errors.push({iter,say:f.say});continue}
 let it=byId[f.key]
 if(!it){it=byId[f.key]={id:f.key,rule:f.say,count:0,first:iter,history:[]};rub.items.push(it)}
 else if(it.rule!==f.say){it.history.push({until:iter,rule:it.rule});it.rule=f.say}
 it.count++;it.last_hit=iter;it.last_user=iter
 const mk=CHECKS[f.key];it.check=mk?mk(f.say)||it.check||null:null
}
const userHits=new Set(fb.items.map(i=>i.key))
for(const it of rub.items){
 it.hard_candidate=UNIVERSAL.has(it.id)&&it.count>=HARD
 if(gateHits.has(it.id)||userHits.has(it.id))it.clean=0
 else if(applied.has(it.id))it.clean=(it.clean||0)+1
 it.status=!it.check&&(it.clean||0)>=DORMANT?'dormant':'active'
}
rub.updated=iter
fs.mkdirSync(MEM,{recursive:true})
fs.writeFileSync(RUB,JSON.stringify(rub,null,2))
fs.appendFileSync(LOG,JSON.stringify({iter,task:fb.task,feedback:fb.items.map(i=>i.key),gate_runs:gate.length,gate_hits:[...gateHits]})+'\n')
// 生成前必读：只放活跃条目
const notes=['# 生成前必读（由 remember.cjs 生成，勿手改）','','以下是这个团队用过程中反复提出的要求。写计划前逐条照做；交稿前运行 `node scripts/gate.cjs <plan.json>`。','',...rub.items.filter(i=>i.status==='active').map(i=>`- [${i.id}] ${i.rule}（提过 ${i.count} 次，最近第 ${i.last_hit} 轮）`)]
fs.writeFileSync(path.join(MEM,'notes.md'),notes.join('\n')+'\n')
console.log(JSON.stringify({iter,hard_candidates:rub.items.filter(i=>i.hard_candidate).map(i=>i.id),active:rub.items.filter(i=>i.status==='active').map(i=>i.id),dormant:rub.items.filter(i=>i.status==='dormant').map(i=>i.id)}))
