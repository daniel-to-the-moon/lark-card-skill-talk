#!/usr/bin/env node
// 交稿前门禁：按 memory/rubric.json 检查一份 plan.json。
// 用法：node gate.cjs plan.json [--fixed 条目id,条目id]
// 自查时发现问题并改了计划，再跑门禁时用 --fixed 报上条目 id，这次也算门禁拦下（用于休眠判断）。
// 能用脚本判断的条目直接判；需要判断力的条目列出来，由模型逐条自查。
// 每次运行在 plan.json 同目录追加 gate-log.jsonl，供 remember.cjs 统计门禁拦截。
'use strict'
const fs=require('fs'),path=require('path')
const argv=process.argv.slice(2),fi=argv.indexOf('--fixed'),fixed=fi>=0?(argv.splice(fi,2)[1]||'').split(',').filter(Boolean):[]
const file=argv[0]
if(!file){console.error('用法 node gate.cjs plan.json [--fixed 条目id,条目id]');process.exit(2)}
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
const failed=[],review=[]
for(const it of rubric.items){
 if(it.check&&checks[it.check.kind]){if(!checks[it.check.kind](it.check))failed.push(it)}
 else review.push(it)
}
fs.appendFileSync(path.join(path.dirname(file),'gate-log.jsonl'),JSON.stringify({at:Date.now(),failed:failed.map(i=>i.id),...(fixed.length?{fixed}:{})})+'\n')
if(failed.length){console.log('门禁未通过：');for(const i of failed)console.log(`- [${i.id}] ${i.rule}`)}
else console.log('脚本可判断的条目全部通过。')
if(review.length){console.log('\n请逐条自查（脚本判断不了）：');for(const i of review)console.log(`- [${i.id}] ${i.rule}`)}
process.exitCode=failed.length?1:0
