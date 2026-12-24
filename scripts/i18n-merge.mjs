// 把一批翻好的 { 中文: English } 併進 src/i18n/en.json。
//   node scripts/i18n-merge.mjs batch.json
// 檢查：中文鍵必須已在字典（先跑 i18n-extract）、{0}{1} 佔位符前後要一致、英文不能留中文字。
import { readFileSync, writeFileSync } from 'node:fs';
const DICT = new URL('../src/i18n/en.json', import.meta.url).pathname;
const dict = JSON.parse(readFileSync(DICT, 'utf8'));
// 兩種輸入：batch.json（{中文: English}），或 --lines keys.txt trans.txt（keys 一行一句；trans 每行「行號<Tab或空白>英文」，省去重打中文）
let batch;
if (process.argv[2] === '--lines') {
  const keys = readFileSync(process.argv[3], 'utf8').split('\n');
  batch = {};
  for (const line of readFileSync(process.argv[4], 'utf8').split('\n')) {
    const m = line.match(/^(\d+)[\t ]+(.+)$/);
    if (!m) continue;
    const k = keys[+m[1] - 1];
    if (k === undefined) { console.log('行號超出：' + line); continue; }
    batch[k] = m[2].trim();
  }
} else batch = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const ph = (s) => (s.match(/\{\d+\}/g) || []).sort().join();
let ok = 0; const bad = [];
for (const [k, v] of Object.entries(batch)) {
  if (!(k in dict)) { bad.push(['不在字典', k]); continue; }
  if (typeof v !== 'string' || !v.trim()) { bad.push(['空白', k]); continue; }
  if (ph(k) !== ph(v)) { bad.push(['佔位符不符', k, v]); continue; }
  if (/[\u3400-\u9fff]/.test(v)) { bad.push(['英文裡有中文', k, v]); continue; }
  dict[k] = v; ok++;
}
writeFileSync(DICT, JSON.stringify(dict, null, 1) + '\n');
console.log(`併入 ${ok} 句，退回 ${bad.length} 句`);
for (const b of bad.slice(0, 30)) console.log(b.join(' | '));
