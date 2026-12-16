#!/usr/bin/env node
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const asset=n=>read(path.join(__dirname,'../assets',n+'.json'))
const board=asset('board')
const copy=structuredClone
const all=o=>!o||typeof o!=='object'?[]:[o,...Object.values(o).flatMap(all)]
const find=id=>copy(all(board).find(e=>e.element_id===id))
function ok(b,why){if(!b)throw Error(why)}
function shape(o,keys){ok(o&&Object.getPrototypeOf(o)===Object.prototype,'需要 JSON 对象')
 for(const k of Object.keys(o))ok(keys.split(' ').includes(k),'未声明的字段 '+k)}
function txt(x,max=100){ok(typeof x==='string'&&x.trim().length&&[...x].length<=max&&!/[<>*\x00-\x1f\[\]`]/.test(x)&&!/(?:https?:\/\/|study_\w+|file_v3_|img_v3_)/i.test(x),'需要纯文字，不能有标记或超过 '+max+' 字');return x.trim()}
function integer(i,max=99999){ok(Number.isSafeInteger(i)&&i>=0&&i<=max,'需要 0 到 '+max+' 的整数');return i}
function requireBoundBoardImages(){
 const keys=all(board).filter(e=>e.tag==='img').map(e=>e.img_key)
 ok(keys.length===5&&keys.every(k=>typeof k==='string'&&/^img_[\w-]{15,}$/.test(k)&&!/bind|required|placeholder|example|sample/i.test(k)),'请先按 references/images.md 为看板绑定目标应用的五个真实 img_key')
}
const pad=(v,h=v)=>[v,h,v,h].map(n=>n+'px').join(' ')
const md=(v,size='normal',bold=false,c='ink',a='left')=>({tag:'markdown',text_size:size,text_align:a,content:(bold?'**':'')+"<font color='study_"+c+"'>"+v+"</font>"+(bold?'**':'')})
const heading=v=>md(v,'cus-13',true)
const muted=v=>md(v,'notation',false,'muted')
const box=(els,c='paper',p=12,gap=8,r=16)=>({tag:'interactive_container',behaviors:[],width:'fill',direction:'vertical',padding:pad(p),vertical_spacing:gap+'px',background_style:'study_'+c,corner_radius:r+'px',elements:els})
const row=(columns,flex='stretch')=>({tag:'column_set',columns,horizontal_spacing:'8px',flex_mode:flex})
const col=(elements,c)=>({tag:'column',width:'weighted',weight:1,vertical_spacing:'4px',padding:pad(c?12:0),...(c?{background_style:'study_'+c}:{}),elements})
const id=(x,i)=>({...x,element_id:i})
function pairs(arr,min=2,max=2){ok(Array.isArray(arr)&&arr.length>=min&&arr.length<=max&&arr.every(a=>Array.isArray(a)&&a.length===2),'项目数量或两列字段有误')}
function block(b,accent){
 switch(b.type){
 case 'notice':shape(b,'type text');return box([md(txt(b.text))],'butter')
 case 'schedule':{
  shape(b,'type date time place name')
  ok(/^\d\d-\d\d$/.test(b.date)&&Number.isFinite(Date.parse('2024-'+b.date))&&new Date('2024-'+b.date).toISOString().slice(5,10)===b.date,'日程日期请用 MM-DD')
  const [m,d]=b.date.split('-').map(Number)
  const time=txt(b.time,20).replace(/\s*[-–—至]\s*/,'–')
  ok(/^(?:[01]\d|2[0-3]):[0-5]\d–(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)&&time.slice(0,5)<time.slice(6),'请核对起止时间')
  const cal=find('calendar'),[date,info]=cal.elements[0].columns
  const [month,day]=date.elements[0].columns[0].elements
  month.content=md(m+' 月','notation',false,'muted','center').content
  day.content=md(d+'','heading-1',true,'ink','center').content
  const [title,detail]=info.elements[0].columns[0].elements
  title.content=md(txt(b.name,20),'normal',true).content
  detail.content=muted(time.replace('–',' – ')+'  '+txt(b.place,16)).content
  return cal}
 case 'pair':{
  shape(b,'type layout items');pairs(b.items)
  const els=b.items.map(([a,c])=>[md(txt(a,12),'normal',true),md(txt(c,36),'normal',false,'muted')])
  const colors=['yellow','note']
  ok(['columns','stack'].includes(b.layout),'请选择 columns 或 stack')
  return b.layout==='columns'?row(els.map((x,i)=>col(x,colors[i]))):box(els.map((x,i)=>box(x,colors[i],12,4)),'paper',0)}
 case 'subjects':{
  shape(b,'type items');pairs(b.items);requireBoundBoardImages()
  const pair=find('notes').elements[2]
  b.items.forEach(([title,n],i)=>{
    const [a,t]=pair.columns[i].elements[0].columns[1].elements
    a.content=md(txt(title,4),'notation',true).content
    t.content=muted(integer(n,99)+' 篇笔记').content
   })
  return pair}
 case 'details':{
  shape(b,'type title lines open');const f=find('answers')
  ok(b.open===undefined||typeof b.open==='boolean','open 需为布尔值')
  ok(Array.isArray(b.lines)&&b.lines.length>=1&&b.lines.length<=6,'请给出 1–6 行详情')
  f.expanded=b.open??false;f.header.title=f.header.expanded_title=md(txt(b.title,16),'normal',true)
  f.header.background_color='study_butter'
  f.elements=b.lines.map(v=>md(txt(v,64)))
  return f}
 case 'metrics':{
  shape(b,'type items');pairs(b.items,2,4)
  const cells=b.items.map(([name,val])=>col([muted(txt(name,8)),md(txt(val,10),'cus-13',true)]))
  return cells.length===2?row(cells,'none'):row([col([row(cells.slice(0,2),'none')]),col([row(cells.slice(2),'none')])])}
 case 'trend':{
  shape(b,'type values kind')
  ok(Array.isArray(b.values)&&b.values.length===7,'请提供周一至周日七个值，不用零补齐')
  const v=b.values.map(x=>integer(x,1440)),top=Math.max(...v),ix=v.indexOf(top),sum=v.reduce((a,b)=>a+b,0)
  ok(['line','bar'].includes(b.kind),'趋势支持 line 或 bar')
  const chart=asset(b.kind),s=chart.chart_spec,days=[...'一二三四五六日']
  // 背景透明、文字不写颜色，交给飞书按明暗主题取色；线和柱用强调色，明暗底上都可读
  const tint=accent==='mint'?'#348368':'#7E952F'
  s.color[0]=tint
  if(s.line){s.line.style.stroke=tint;s.point.style.fill=s.point.style.stroke=tint}
  if(s.bar)s.bar.style.fill=tint
  s.data.values=v.map((n,i)=>({day:days[i],v:n}))
  s.axes[1].max=Math.max(5,Math.ceil(top*1.2/5)*5)
  const hits=days.filter((_,i)=>v[i]===top).map(d=>'周'+d)
  if(s.markPoint){
   s.markPoint.coordinate=s.data.values[ix]
   s.markPoint.itemContent.text.text=String(top)
   s.markPoint.itemContent.offsetX=ix<3?38:-38
   s.markPoint.itemContent.text.style.textAlign=ix<3?'left':'right'
   if(hits.length===7)delete s.markPoint
  }
  const desc=hits.length===7?'每天均为 '+top+' 分钟':hits.join('、')+(hits.length>1?' 并列最高':' 最高')+' · '+top+' 分钟'
  return box([md('本周学习 '+sum+' 分钟','cus-12',true),muted(desc),chart,muted('周一至周日  ·  单位为分钟')],'paper',12,8)}
 case 'progress':{
  shape(b,'type done total');const d=integer(b.done),n=integer(b.total)
  ok(n>0&&d<=n,'完成数必须在 0 到总数之间，总数应为正')
  const chart=asset('ring'),s=chart.chart_spec
  s.data.values=[{item:'已学',n:d},{item:'待学',n:n-d}]
  s.indicator.title.style.text=Math.round(100*d/n)+'%'
  s.color[0]=accent==='mint'?'#348368':'#7E952F'
  return box([heading('课程完成度'),chart,md('已学 '+d+' 节  ·  还剩 '+(n-d)+' 节','normal',false,'muted','center')],'paper',12,8)}
 case 'action':{
  shape(b,'type label url')
  ok(typeof b.url==='string'&&/^https:\/\/[^\s<>]+$/i.test(b.url),'只接受已提供的 HTTPS 目标')
  const u=new URL(b.url)
  ok(!u.username&&!u.password&&!/(^|\.)(example\.(org|com|net)|localhost|invalid)$/.test(u.hostname)&&!/(token=|secret=)/i.test(b.url),'需要真实且可分享的地址')
  return {...box([md(txt(b.label,16),'normal',true,'white','center')],'black',12,0,12),horizontal_align:'center',vertical_align:'center',behaviors:[{type:'open_url',default_url:b.url}]}}
 case 'poster':{
  // 顶部海报：沿用总览海报的 77∶29 比例和圆角，图片必须是当前应用上传得到的真实 img_key
  shape(b,'type img_key alt')
  ok(typeof b.img_key==='string'&&/^img_[\w-]{15,}$/.test(b.img_key)&&!/bind|required|placeholder|example|sample/i.test(b.img_key),'请取得当前应用真实海报 img_key')
  const img=find('study_poster');delete img.element_id
  img.img_key=b.img_key;img.alt.content=b.alt===undefined?'学习手记海报':txt(b.alt,40)
  return img}
 case 'audio':
 case 'video':{
  const audio=b.type==='audio'
  shape(b,audio?'type file_key':'type file_key cover')
  ok(typeof b.file_key==='string'&&/^file_[\w-]{15,}$/.test(b.file_key)&&!/placeholder|example|sample/i.test(b.file_key),'请取得当前应用真实 file_key')
  if(b.cover!==undefined&&b.cover!=='')ok(typeof b.cover==='string'&&/^img_[\w-]{15,}$/.test(b.cover)&&!/placeholder|example|sample/i.test(b.cover),'请取得当前应用真实封面 img_key')   // 封面可选：留空和省略一样，不加封面
  return audio?{tag:'audio',file_key:b.file_key,width:'fill',style:'normal',show_progress_bar:true,show_time:true,time_display:'both',background_style:'study_butter',fill_color:'study_yellow',border:{color:'study_yellow',corner_radius:'12px'}}:{tag:'video',file_key:b.file_key,show_time:true,enable_download:false,...(b.cover?{cover:{img_key:b.cover}}:{})}}
 default:throw Error('模板未定义组件 '+b.type)
 }}
function compose(p){
 if(p.preset==='board'){shape(p,'preset');requireBoundBoardImages();return copy(board)}
 shape(p,'title accent blocks summary')
 const title=txt(p.title,22),accent=p.accent??'butter'
 ok(['butter','mint'].includes(accent),'未知主题强调色')
 ok(Array.isArray(p.blocks)&&p.blocks.length>0&&p.blocks.length<=8,'请选择 1 到 8 个模块')
 const types=p.blocks.map(b=>b.type)
 ok(new Set(types).size===types.length,'同种模块不能重复')
 const blocks=p.blocks.map(b=>id(block(b,accent),'sn_'+b.type))
 const config=copy(board.config),colors=config.style.color
 delete config.width_mode // 总览是三列宽版才铺满；按模块拼的普通卡用默认宽度（最宽 600px）
 config.summary.content=txt(p.summary??title,100)
 if(types.some(t=>['audio','video'].includes(t)))config.enable_forward=false
 if(accent==='mint')for(const [k,light_mode,dark_mode] of [['yellow','#CFEDDD','#234537'],['note','#E0F3E9','#26453D'],['butter','#E4F6EB','#1D392F']])colors['study_'+k]={light_mode,dark_mode}
 const inner=box([md('学习手记   /   Study notes','notation',false,'muted'),md(title,'cus-12',true),...blocks],'paper',12,12,24)
 const body={direction:'vertical',padding:pad(0),vertical_spacing:'0px',elements:[box([inner],'canvas',12,0,0)]}
 return {schema:'2.0',config,body}
}
function compile(source){
 const colors=source.config.style.color,dict=Object.fromEntries(Object.keys(colors).map((key,i)=>[key,'cus-'+i]))
 const c=copy(source)
 c.config.style.color=Object.fromEntries(Object.entries(colors).map(([k,v])=>[dict[k],v]))
 for(const obj of all(c.body))for(const k of Object.keys(obj)){
  if(['background_style','color','fill_color','background_color','border_color'].includes(k)&&Object.hasOwn(dict,obj[k]))obj[k]=dict[obj[k]]
  if(k==='content'&&typeof obj[k]==='string')obj[k]=obj[k].replace(/<font color='(study_\w+)'>/g,(_,key)=>"<font color='"+dict[key]+"'>")
 }
 ok(!JSON.stringify(c.body).match(/"study_(?:paper|ink|soft|canvas|yellow|butter|note|edge|black|white|green|red|muted)"|color='study_/),'有未编译的主题色')
 return c
}
function edit(plan,changes){
 const p=copy(plan)
 ok(Array.isArray(changes)&&changes.length,'请提供修改数组')
 for(const e of changes){
  shape(e,'path value');ok(typeof e.path==='string'&&/^\/(?:accent|title|summary|blocks\/\d+\/[a-z_]+)(?:\/\d+)*$/.test(e.path)&&!e.path.endsWith('/type')&&Object.hasOwn(e,'value'),'只允许指定原字段')
  const keys=e.path.slice(1).split('/'),last=keys.pop()
  let ref=p;for(const k of keys){ok(ref&&Object.hasOwn(ref,k),'字段不存在');ref=ref[k]}
  ok(ref&&Object.hasOwn(ref,last),'字段不存在，请复制计划再添加')
  ref[last]=e.value
 }
 return p
}
function run(){
 const [input,dest,changes]=process.argv.slice(2)
 ok(input&&dest,'用法 node compose.cjs plan.json 新目录 [edits.json]')
 const plan=changes?edit(read(input),read(changes)):read(input)
 const src=compose(plan),card=compile(src),body=JSON.stringify(card),els=all(card.body).filter(e=>e.tag)
 ok(els.length<=200&&Buffer.byteLength(body)<30000,'请拆成两张较短的卡片')
 const ids=els.map(n=>n.element_id).filter(Boolean)
 ok(new Set(ids).size===ids.length,'重复的组件 ID')
 const report={modules:plan.blocks?.map(b=>b.type)??['board'],bytes:Buffer.byteLength(body),nodes:els.length,sha256:crypto.createHash('sha256').update(body).digest('hex'),uploaded:false,sent:false}
 fs.mkdirSync(dest,{recursive:true})
 ok(fs.readdirSync(dest).length===0,'请使用新目录，以保留上次结果')
 for(const [name,obj] of Object.entries({plan,source:src,card,report}))fs.writeFileSync(path.join(dest,name+'.json'),JSON.stringify(obj,null,name==='card'?0:2),{flag:'wx',mode:0o600})
 console.log(JSON.stringify(report))
}
if(require.main===module){try{run()}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={compose,compile,edit}
