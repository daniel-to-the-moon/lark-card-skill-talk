#!/usr/bin/env node
// Explicit dark copy for a dark presentation. Regular charts follow the client theme; this copy pins surfaces, chart canvas and chart text to dark.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {compose,compile}=require('./compose.cjs')
const lookup={
 '#FFFEFC':'#2B292C','#FFFEFD':'#2B292C','#F8F5F3':'#383539','#E8E2DE':'#595457',
 '#7E9437':'#B3CA70','#DC6C58':'#F69788','#F4DC6D':'#F5D765','#7E952F':'#B3CA70',
 '#348368':'#95D6B0','#E7E3DF':'#554F53','#1F1D1A':'#FFFCF6','#645E5C':'#D0C8C5',
 '#292628':'#F4EEDB','#F9DC66':'#F4D86D','#F5DAD5':'#EFA999','#E7A943':'#F5BE68'
}
function dark(plan) {
 const source=compose(plan)
 for(const value of Object.values(source.config.style.color))value.light_mode=value.dark_mode
 function apply(root){
  if(!root||typeof root!=='object')return
  if(root.chart_spec){
    const s=root.chart_spec=JSON.parse(JSON.stringify(root.chart_spec,(_,v)=>typeof v==='string'?(lookup[v]??v):v))
    // 常规版图表文字不写颜色、随客户端明暗取色；深色副本在浅色客户端里也是深底，所以文字要写死成浅色
    // 图表放在浅底（soft）色块里，画布取 soft 的深色值，和色块同色
    s.background='#383539'
    s.axes?.forEach(a=>{a.label.style.fill='#D0C8C5'})
    if(s.indicator){s.indicator.title.style.fill='#FFFCF6';s.indicator.content.forEach(c=>{c.style.fill='#D0C8C5'})}
    if(s.label?.visible)s.label.style.fill='#FFFCF6'
    if(s.markPoint)s.markPoint.itemContent.text.style.fill='#1F1D1A'
  }else Object.values(root).forEach(apply)
 }
 apply(source.body)
 return source
}
function main(){
 const [input,output]=process.argv.slice(2)
 if(!input||!output)throw Error('用法 node dark.cjs plan.json 新目录')
 const plan=JSON.parse(fs.readFileSync(input)),source=dark(plan),card=compile(source),data=JSON.stringify(card)
 let tags=0
 JSON.stringify(card.body,(_,v)=>{if(v?.tag)tags++;return v})
 if(tags>200||Buffer.byteLength(data)>=30000)throw Error('请拆成两张较短的卡片')
 const report={theme:'dark-fixed',sha256:crypto.createHash('sha256').update(data).digest('hex'),sent:false,uploaded:false}
 fs.mkdirSync(output,{recursive:true})
 if(fs.readdirSync(output).length)throw Error('请使用新目录')
 for(const [k,obj] of Object.entries({plan,source,card,report}))fs.writeFileSync(path.join(output,k+'.json'),JSON.stringify(obj,null,k==='card'?0:2),{mode:0o600,flag:'wx'})
 console.log(JSON.stringify(report))
}
if(require.main===module){try{main()}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={dark}
