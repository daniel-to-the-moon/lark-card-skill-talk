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
test('含媒体组件时关闭转发', () => {
  assert.equal(compose(plan({type:'audio',file_key:FILE})).config.enable_forward,false)
})
