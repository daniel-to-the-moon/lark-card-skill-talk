// 实验用：把 board-themes-30 某套主题的颜色映射到「学习手记」的 study_* 色位，生成一个临时技能副本。不改仓库模板。
// 用法：node bridge.cjs <学习手记目录> <themes.json> <主题id> <输出技能目录>
'use strict'
const fs=require('fs'),path=require('path')
const [src,themesFile,id,out]=process.argv.slice(2)
fs.cpSync(src,out,{recursive:true})
const th=JSON.parse(fs.readFileSync(themesFile,'utf8')).themes.find(t=>t.id===id)
if(!th)throw Error('没有主题 '+id)
const T=th.tokens
const MAP={canvas:'c0',paper:'c1',soft:'c2',muted:'c3',ink:'c4',yellow:'c5',note:'c6',butter:'c7',black:'c4',white:'c1',green:'c10',red:'c11',edge:'c12'}
const bf=path.join(out,'assets/board.json'),b=JSON.parse(fs.readFileSync(bf,'utf8'))
for(const [k,tok] of Object.entries(MAP))b.config.style.color['study_'+k]={light_mode:T[tok],dark_mode:T[tok]}
fs.writeFileSync(bf,JSON.stringify(b))
// 图表强调色：原脚本写死 #7E952F（butter）/#348368（mint），换成主题的图表主色 s
const cf=path.join(out,'scripts/compose.cjs');let c=fs.readFileSync(cf,'utf8')
const n=(c.match(/'#7E952F'/g)||[]).length
c=c.split("'#7E952F'").join(JSON.stringify(T.s))
const r0=c.includes('GAP=12,RADIUS=12');c=c.replace('GAP=12,RADIUS=12','GAP=12,RADIUS='+th.radius.item)
fs.writeFileSync(cf,c)
console.log(JSON.stringify({theme:id,chart_tint_replaced:n,radius_item_applied:r0?th.radius.item:null}))
