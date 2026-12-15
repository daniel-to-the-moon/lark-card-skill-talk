#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const root = fs.realpathSync.native(path.join(__dirname, '..'))
const boardFile = path.join('assets', 'board.json')
const slots = {
  tickets: '市场营销 · 第 3 章 · 目标市场 · 测验与统计学',
  marketing: '市场营销 · 纸艺扩音器',
  statistics: '统计学 · 折角统计图',
  progress: '课程进度环',
  quiz: '测验答题纸与铅笔'
}
const names = Object.keys(slots)
const check = (ok, message) => { if (!ok) throw Error(message) }

// Bind by image description so that a copied Skill can be rebound again.
function findImages(board) {
  const images = new Map()
  function visit(node) {
    if (!node || typeof node !== 'object') return
    if (node.tag === 'img' || Object.hasOwn(node, 'img_key')) {
      const name = names.find(key => slots[key] === node.alt?.content)
      check(node.tag === 'img' && name && !images.has(name) && typeof node.img_key === 'string',
        '看板图位未知、重复或缺少图片键，请核对 assets/board.json')
      images.set(name, node)
    }
    Object.values(node).forEach(visit)
  }
  visit(board)
  check(images.size === names.length, '看板缺少图位，请核对 assets/board.json')
  return images
}

function readMap(file) {
  check(fs.lstatSync(file).isFile(), '映射必须为普通 JSON 文件')
  let map
  try { map = JSON.parse(fs.readFileSync(file, 'utf8')) }
  catch { throw Error('请提供可读取的 UTF-8 JSON 映射') }
  check(map && Object.getPrototypeOf(map) === Object.prototype &&
    Object.keys(map).length === names.length && names.every(k => Object.hasOwn(map, k)),
    '映射需完整保留以下五个字段 ' + names.join(', '))
  for (const k of names) {
    check(typeof map[k] === 'string' && /^img_[\w-]{15,}$/.test(map[k]) &&
      !/placeholder|example|sample/i.test(map[k]), k + ' 需要目标应用的真实 img_key')
  }
  return map
}

// Inspect the packaged files before creating anything. Never follow source links.
function packageFiles() {
  const files = new Map()
  function visit(rel) {
    const src = path.join(root, rel)
    const stat = fs.lstatSync(src)
    if (stat.isDirectory()) {
      files.set(rel, null)
      for (const child of fs.readdirSync(src)) visit(path.join(rel, child))
    } else {
      check(stat.isFile(), '拒绝复制链接或特殊文件 ' + rel)
      files.set(rel, fs.readFileSync(src))
    }
  }
  for (const rel of ['SKILL.md', 'agents', 'assets', 'references', 'scripts']) visit(rel)
  return files
}

function destination(dir) {
  const requested = path.resolve(dir)
  const parent = fs.realpathSync.native(path.dirname(requested))
  const out = path.join(parent, path.basename(requested))
  for (const candidate of [requested, out]) {
    const rel = path.relative(root, candidate)
    check(rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel),
      '新目录必须位于原 Skill 之外')
  }
  // Check directory identity too, including case-insensitive filesystem aliases.
  const source = fs.statSync(root)
  for (let p = parent; ; p = path.dirname(p)) {
    const stat = fs.statSync(p)
    check(stat.dev !== source.dev || stat.ino !== source.ino, '拒绝嵌套复制原 Skill')
    if (p === path.dirname(p)) break
  }
  return out
}

function run(args) {
  const list = args.length === 1 && args[0] === '--list'
  check(list || (args.length === 2 && args.every(Boolean) && args[0] !== '--list'),
    '用法 node rebind-images.cjs --list 或 node rebind-images.cjs 图片映射.json 新技能目录')
  const files = packageFiles()
  const board = JSON.parse(files.get(boardFile).toString('utf8'))
  const images = findImages(board)
  const current = Object.fromEntries(names.map(k => [k, images.get(k).img_key]))
  if (list) return console.log(JSON.stringify(current, null, 2))

  const map = readMap(args[0])
  const out = destination(args[1])
  const changed = names.filter(k => map[k] !== current[k])
  for (const k of changed) images.get(k).img_key = map[k]
  files.set(boardFile, JSON.stringify(board, null, 2))

  // Reserve an unused name atomically. A failed mkdir must never trigger cleanup.
  fs.mkdirSync(out, {mode: 0o700})
  try {
    for (const [rel, data] of files) {
      const dest = path.join(out, rel)
      if (data === null) fs.mkdirSync(dest, {mode: 0o700})
      else fs.writeFileSync(dest, data, {flag: 'wx', mode: 0o600})
    }
  } catch (err) {
    fs.rmSync(out, {recursive: true, force: true})
    throw err
  }
  console.log(JSON.stringify({out, changed, uploaded: false, sent: false, authorizationVerified: false}))
}

try { run(process.argv.slice(2)) }
catch (err) { console.error(err.message); process.exitCode = 1 }
