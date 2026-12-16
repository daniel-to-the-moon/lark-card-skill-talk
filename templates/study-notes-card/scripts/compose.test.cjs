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
test('海报：真实 img_key 写进 77∶29 图片，占位值拒绝', () => {
  const card=compile(compose({title:'本周学习小结',blocks:[{type:'poster',img_key:IMG},{type:'notice',text:'本周学了 209 分钟。'}]}))
  const img=JSON.parse(JSON.stringify(card)).body.elements[0].elements[0].elements[2]
  assert.equal(img.tag,'img'); assert.equal(img.img_key,IMG); assert.equal(img.size,'77:29'); assert.equal(img.element_id,'sn_poster')
  for (const k of ['img_BIND_REQUIRED_tickets_000000000000','https://x.test/a.png','']) assert.throws(()=>compose({title:'t',blocks:[{type:'poster',img_key:k}]}),/海报 img_key/)
})
test('普通卡用默认宽度，不铺满', () => {
  assert.equal(compile(compose(weekly('line'))).config.width_mode,undefined)
})
test('深色副本：图表底色和文字写死成深底浅字', () => {
  const {dark}=require('./dark.cjs')
  for (const kind of ['line','bar']) for (const s of charts(dark(weekly(kind)))) {
    assert.equal(s.background,'#2B292C')
    for (const a of s.axes??[]) assert.equal(a.label.style.fill,'#D0C8C5')
    if (s.indicator) assert.equal(s.indicator.title.style.fill,'#FFFCF6')
    if (s.markPoint) assert.equal(s.markPoint.itemContent.text.style.fill,'#1F1D1A')
  }
})
test('含媒体组件时关闭转发', () => {
  assert.equal(compose(plan({type:'audio',file_key:FILE})).config.enable_forward,false)
})
