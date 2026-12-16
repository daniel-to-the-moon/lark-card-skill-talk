// 离线回归：node --test templates/study-notes-card/scripts/compose.test.cjs
// 只验证计划解析和生成的 Card JSON 结构，不上传、不发送，也不证明素材键真实可用
'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),{compose,compile}=require('./compose.cjs')
const FILE='file_v3_abcdefghijklmnop',IMG='img_v3_abcdefghijklmnop'
const plan=(block)=>({title:'看一遍卡片怎么改',summary:'学习手记 · 视频组件示例',accent:'butter',blocks:[block]})
const media=(card)=>JSON.parse(JSON.stringify(card)).body.elements[0].elements[0].elements.find(e=>e.tag==='video'||e.tag==='audio')

test('视频封面留空：按不加封面生成', () => {
  const v=media(compile(compose(plan({type:'video',file_key:FILE,cover:''}))))
  assert.equal(v.tag,'video'); assert.equal(v.file_key,FILE); assert.equal(v.cover,undefined)
})
test('视频不写封面字段：同样生成', () => {
  assert.equal(media(compile(compose(plan({type:'video',file_key:FILE})))).cover,undefined)
})
test('填了封面：写进 cover.img_key', () => {
  assert.deepEqual(media(compile(compose(plan({type:'video',file_key:FILE,cover:IMG})))).cover,{img_key:IMG})
})
test('封面格式不对或像占位值：拒绝', () => {
  for (const cover of ['https://x.test/a.png','img_placeholder_123456789','abc',123]) assert.throws(()=>compose(plan({type:'video',file_key:FILE,cover})),/封面 img_key/)
})
test('file_key 留空：拒绝（模板计划不能直接生成）', () => {
  assert.throws(()=>compose(plan({type:'video',file_key:'',cover:''})),/file_key/)
  assert.throws(()=>compose(plan({type:'audio',file_key:''})),/file_key/)
})
const charts=(card)=>{const out=[];JSON.stringify(card,(_,v)=>{if(v&&v.tag==='chart')out.push(v.chart_spec);return v});return out}
const weekly=(kind,accent='butter')=>({title:'本周学习小结',accent,blocks:[{type:'trend',kind,values:[18,24,21,34,28,46,38]},{type:'progress',done:17,total:25}]})
test('图表跟随客户端明暗：背景透明，文字不写死颜色', () => {
  for (const kind of ['line','bar']) for (const accent of ['butter','mint']) {
    const specs=charts(compile(compose(weekly(kind,accent))))
    assert.equal(specs.length,2)
    for (const s of specs) {
      assert.equal(s.background,'transparent')
      for (const a of s.axes??[]) assert.equal(a.label.style.fill,undefined)
      if (s.indicator) { assert.equal(s.indicator.title.style.fill,undefined); assert.equal(s.indicator.content[0].style.fill,undefined) }
      if (s.type==='bar') assert.equal(s.label.style.fill,undefined)
      assert.ok(!/#FFFE(FC|FD)/i.test(JSON.stringify(s)),'不应再有近白画布色')
    }
  }
})
// 海报和 subjects 要用已绑定的看板图：用 rebind-images.cjs 在临时目录生成一份绑好测试键的副本
const os=require('node:os'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const SLOTS=['tickets','marketing','statistics','progress','quiz']
const bound=(()=>{let b;return()=>{if(b)return b
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'study-notes-'))
  const map=Object.fromEntries(SLOTS.map(k=>[k,'img_v3_testkey_'+k+'_0000']))
  fs.writeFileSync(path.join(dir,'images.json'),JSON.stringify(map))
  execFileSync(process.execPath,[path.join(__dirname,'rebind-images.cjs'),path.join(dir,'images.json'),path.join(dir,'skill')])
  return b={...require(path.join(dir,'skill','scripts','compose.cjs')),map}}})()
const nodes=o=>!o||typeof o!=='object'?[]:[o,...Object.values(o).flatMap(nodes)]
const block=(card,type)=>nodes(card.body).find(n=>n.element_id==='sn_'+type)
const full=[{type:'notice',text:'本周学了 209 分钟。'},{type:'schedule',date:'05-16',time:'14:00–15:30',place:'图书馆',name:'统计学期中复习'},
 {type:'pair',layout:'columns',items:[['先补课','补完第 18–21 节'],['再复习','重做第 3 章错题']]},{type:'subjects',items:[['市场营销',2],['统计学',3]]},
 {type:'details',title:'准备清单',lines:['带笔记']},{type:'metrics',items:[['已学','17 节'],['待学','8 节'],['课程共','25 节']]},
 {type:'trend',kind:'line',values:[18,24,21,34,28,46,38]},{type:'progress',done:17,total:25}]

test('海报：用原模板绑定的票根横图，不另传图片键', () => {
  const B=bound(),img=block(B.compose({title:'本周学习小结',blocks:[{type:'poster'},{type:'notice',text:'本周学了 209 分钟。'}]}),'poster')
  assert.equal(img.tag,'img'); assert.equal(img.img_key,B.map.tickets); assert.equal(img.size,'77:29'); assert.equal(img.corner_radius,'12px')
  assert.throws(()=>B.compose({title:'t',blocks:[{type:'poster',img_key:IMG}]}),/未声明的字段 img_key/)
  assert.throws(()=>compose({title:'t',blocks:[{type:'poster'}]}),/绑定/)
})
test('指标：电脑一行等分，手机按顺序堆叠，每项一张浅底卡', () => {
  for (const n of [2,3,4]) {
    const items=[['已学','17 节'],['待学','8 节'],['课程共','25 节'],['测验','6 次']].slice(0,n)
    const set=block(compose({title:'t',blocks:[{type:'metrics',items}]}),'metrics')
    assert.equal(set.tag,'column_set'); assert.equal(set.flex_mode,'stretch'); assert.equal(set.columns.length,n); assert.equal(set.horizontal_spacing,'12px')
    for (const c of set.columns) {
      assert.equal(c.background_style,undefined)
      const [card]=c.elements; assert.equal(card.tag,'interactive_container'); assert.equal(card.background_style,'study_soft'); assert.equal(card.corner_radius,'12px')
    }
  }
})
test('科目图标：原模板图片，固定 40px 见方，不加负边距', () => {
  const B=bound(),set=block(B.compose({title:'t',blocks:[{type:'subjects',items:[['市场营销',2],['统计学',3]]}]}),'subjects')
  const imgs=nodes(set).filter(n=>n.tag==='img')
  assert.deepEqual(imgs.map(i=>i.img_key),[B.map.marketing,B.map.statistics])
  for (const i of imgs) { assert.equal(i.size,'40px 40px'); assert.equal(i.margin,undefined); assert.equal(i.corner_radius,'10px') }
  for (const c of nodes(set).filter(n=>n.tag==='column'&&n.elements?.some(e=>e.tag==='img'))) assert.equal(c.width,'auto')
  assert.equal(set.flex_mode,'stretch','手机上两项上下堆叠')
  for (const r of nodes(set).filter(n=>n.tag==='column_set'&&n!==set)) assert.equal(r.flex_mode,'none','图标和文字始终同排')
})
test('圆角和间距统一：色块 12px，卡片 24px，分栏不铺底色，同色容器不加内边距', () => {
  const B=bound()
  for (const blocks of [full,[{type:'poster'},{type:'pair',layout:'stack',items:[['先补课','补完第 18–21 节'],['再复习','重做错题']]},{type:'action',label:'查看资料',url:'https://open.feishu.cn/'}]]) {
    const card=B.compose({title:'本周学习小结',blocks}),all=nodes(card.body)
    const boxes=all.filter(n=>n.tag==='interactive_container')
    for (const x of boxes) assert.ok(['0px','12px','24px'].includes(x.corner_radius),'圆角 '+x.corner_radius)
    assert.equal(boxes.filter(x=>x.corner_radius==='24px').length,1,'只有卡片外框用 24px')
    for (const p of all.filter(n=>n.tag==='collapsible_panel')) assert.equal(p.border.corner_radius,'12px')
    for (const c of all.filter(n=>n.tag==='column'&&n.width!=='1px')) assert.equal(c.background_style,undefined,'分栏没有圆角，不铺底色')
    const sched=block(card,'schedule'),inSched=new Set(sched?nodes(sched):[])
    for (const s of all.filter(n=>n.tag==='column_set'&&!inSched.has(n))) assert.equal(s.horizontal_spacing,'12px')
    const padded=boxes.filter(x=>x.background_style==='study_paper'&&x.padding!=='0px 0px 0px 0px')
    assert.equal(padded.length,1,'只有卡片本身是带内边距的纸色容器')
  }
})
test('普通卡用默认宽度，不铺满', () => {
  assert.equal(compile(compose(weekly('line'))).config.width_mode,undefined)
})
test('深色副本：图表底色和文字写死成深底浅字', () => {
  const {dark}=require('./dark.cjs')
  for (const kind of ['line','bar']) for (const s of charts(dark(weekly(kind)))) {
    assert.equal(s.background,'#383539','画布和所在的 soft 色块同色')
    for (const a of s.axes??[]) assert.equal(a.label.style.fill,'#D0C8C5')
    if (s.indicator) assert.equal(s.indicator.title.style.fill,'#FFFCF6')
    if (s.markPoint) assert.equal(s.markPoint.itemContent.text.style.fill,'#1F1D1A')
  }
})
test('含媒体组件时关闭转发', () => {
  assert.equal(compose(plan({type:'audio',file_key:FILE})).config.enable_forward,false)
})
const NB='\u00a0',plain=c=>c.replace(/<[^>]+>|\*\*/g,'').replace(/\u00a0/g,' ')
test('提示条：数字连同单位加粗、不拆行，加粗标记在 font 外，每段 font 各自闭合', () => {
  const box=block(compose({title:'t',blocks:[{type:'notice',text:'本周累计学习 209 分钟，周六最多 46 分钟；课程已完成 17/25 节，还剩 8 节。'}]}),'notice')
  const c=box.elements[0].content
  assert.deepEqual([...c.matchAll(/\*\*<font color='study_ink'>([^<]*)<\/font>\*\*/g)].map(m=>m[1]),['209'+NB+'分钟','46'+NB+'分钟','17/25'+NB+'节','8'+NB+'节'])
  assert.equal(plain(c),'本周累计学习 209 分钟，周六最多 46 分钟；课程已完成 17/25 节，还剩 8 节。')
  assert.equal((c.match(/<font /g)||[]).length,(c.match(/<\/font>/g)||[]).length)
  assert.doesNotMatch(c,/<font[^>]*>\*\*/)
  assert.equal(block(compose({title:'t',blocks:[{type:'notice',text:'请带好笔记。'}]}),'notice').elements[0].content,"<font color='study_ink'>请带好笔记。</font>")
  const c2=block(compose({title:'t',blocks:[{type:'notice',text:'统计学第 3 章复盘，补完第 18–21 节共 4 节。'}]}),'notice').elements[0].content
  assert.deepEqual([...c2.matchAll(/\*\*<font color='study_ink'>([^<]*)<\/font>\*\*/g)].map(m=>m[1]),['4'+NB+'节'],'序号不加粗')
  assert.equal(plain(c2),'统计学第 3 章复盘，补完第 18–21 节共 4 节。')
})
