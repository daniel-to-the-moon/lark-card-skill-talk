#!/usr/bin/env node
// 按包内 SOURCE-MANIFEST.json 逐个核对文件的 SHA-256 和字节数。
// 用法：node tools/verify_manifest.mjs <包根目录>
// 输出一行 JSON；全部一致时退出码 0，否则 1。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.argv[2];
if (!root) {
  console.error("用法：node tools/verify_manifest.mjs <包根目录>");
  process.exit(2);
}
const manifestPath = path.join(root, "SOURCE-MANIFEST.json");
if (!fs.existsSync(manifestPath)) {
  console.log(JSON.stringify({ ok: null, reason: "no SOURCE-MANIFEST.json" }));
  process.exit(0);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const problems = [];
for (const f of manifest.files ?? []) {
  const p = path.join(root, f.path);
  if (!fs.existsSync(p)) { problems.push({ path: f.path, problem: "missing" }); continue; }
  const buf = fs.readFileSync(p);
  const sha = crypto.createHash("sha256").update(buf).digest("hex");
  if (sha !== f.sha256) problems.push({ path: f.path, problem: "sha256 mismatch" });
  else if (typeof f.bytes === "number" && buf.length !== f.bytes) problems.push({ path: f.path, problem: "size mismatch" });
}
console.log(JSON.stringify({
  ok: problems.length === 0,
  treeSHA256: manifest.treeSHA256 ?? null,
  checked: (manifest.files ?? []).length,
  problems: problems.slice(0, 20),
}));
process.exit(problems.length === 0 ? 0 : 1);
