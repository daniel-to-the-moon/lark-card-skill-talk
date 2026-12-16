#!/usr/bin/env node
// 交稿前门禁：按 memory/rubric.json 检查一份 plan.json。
// 用法：node gate.cjs plan.json [--applies 条目id,…] [--fixed 条目id,…]
// 自查条目：这次适用的用 --applies 报上（用于休眠计数）；自查时发现问题并改了计划，用 --fixed 报上，这次算门禁拦下。
// 能用脚本判断的条目直接判；需要判断力的条目列出来，由模型逐条自查。
// 每次运行在 plan.json 同目录追加 gate-log.jsonl，供 remember.cjs 统计门禁拦截。
'use strict'
const fs=require('fs'),path=require('path')
const argv=process.argv.slice(2)
const flag=(n)=>{const i=argv.indexOf(n);return i>=0?(argv.splice(i,2)[1]||'').split(',').filter(Boolean):[]}
const fixed=flag('--fixed'),applies=flag('--applies')
const file=argv[0]
if(!file){console.error('用法 node gate.cjs plan.json [--applies 条目id,…] [--fixed 条目id,…]');process.exit(2)}
const plan=JSON.parse(fs.readFileSync(file,'utf8'))
let rubric={items:[]};try{rubric=JSON.parse(fs.readFileSync(path.join(process.env.MEMORY_DIR||path.join(__dirname,'../memory'),'rubric.json'),'utf8'))}catch{}
const types=(plan.blocks||[]).map(b=>b.type)
const checks={
 field:(c)=>(plan[c.path]??c.default)===c.equals,
 summary_prefix:(c)=>(plan.summary??plan.title)===c.prefix+plan.title,
 max_len:(c)=>[...(plan[c.path]||'')].length<=c.max,
 first_if_present:(c)=>!types.includes(c.type)||types[0]===c.type,
 last_if_present:(c)=>!types.includes(c.type)||types[types.length-1]===c.type
}
// 脚本条目是否适用：放第一块 / 最后一块只在计划里有那种模块时适用，其余总是适用
const applicable=(c)=>!['first_if_present','last_if_present'].includes(c.kind)||types.includes(c.type)
const failed=[],review=[],appl=new Set([...applies,...fixed])
for(const it of rubric.items){
 if(it.check&&checks[it.check.kind]){if(applicable(it.check))appl.add(it.id);if(!checks[it.check.kind](it.check))failed.push(it)}
 else review.push(it)
}
fs.appendFileSync(path.join(path.dirname(file),'gate-log.jsonl'),JSON.stringify({at:Date.now(),failed:failed.map(i=>i.id),applicable:[...appl],...(fixed.length?{fixed}:{})})+'\n')
if(failed.length){console.log('门禁未通过：');for(const i of failed)console.log(`- [${i.id}] ${i.rule}`)}
else console.log('脚本可判断的条目全部通过。')
if(review.length){console.log('\n请逐条自查（脚本判断不了；适用的条目再跑时用 --applies 报上，改了计划的用 --fixed 报上）：');for(const i of review)console.log(`- [${i.id}] ${i.rule}`)}
process.exitCode=failed.length?1:0
