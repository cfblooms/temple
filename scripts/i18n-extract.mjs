// 抽出遊戲裡所有要翻譯的中文句子，補進英文字典。
//   node scripts/i18n-extract.mjs          → 把新句子補進 src/i18n/en.json（空字串＝還沒翻），更新 i18n/strings-index.json
//   node scripts/i18n-extract.mjs --check  → 只檢查，字典缺句子就回傳非 0（不寫檔）
//   node scripts/i18n-extract.mjs --todo [檔名關鍵字]  → 列出還沒翻的句子（可依檔名過濾），方便分批
//
// 抽法跟畫面層翻譯對得上：字串／樣板字串裡的 HTML 標籤把句子切開，每一段含中文的文字就是一句；
// 樣板字串的 ${...} 換成 {0}{1}，字典鍵用同樣寫法，執行時會自動比對。
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'acorn';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DICT = join(ROOT, 'src/i18n/en.json');
const INDEX = join(ROOT, 'i18n/strings-index.json');
const CJK = /[\u3400-\u9fff]/;
const args = process.argv.slice(2);
const CHECK = args.includes('--check'), TODO = args.indexOf('--todo');

function* files(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === 'assets' || n === 'node_modules' || n === 'i18n') continue;
    const st = statSync(p);
    if (st.isDirectory()) yield* files(p);
    else if (/\.js$/.test(n)) yield p;
  }
}

const found = new Map(); // key → Set(files)
const poems = new Set(); // 籤詩的詩句：英文模式顯示「中文原詩＋英文意譯」
const add = (raw, file) => {
  // 以 HTML 標籤切段；{0} 之類的佔位符保留
  for (let seg of raw.split(/<[^>]*>|&[a-z#0-9]+;/gi)) {
    seg = seg.replace(/\s+/g, ' ').trim();
    if (!seg || !CJK.test(seg)) continue;
    // 只剩佔位符＋標點（沒有真的中文字）不用翻
    if (!CJK.test(seg.replace(/\{\d+\}/g, ''))) continue;
    if (!found.has(seg)) found.set(seg, new Set());
    found.get(seg).add(file);
  }
};
const lit = (n) => (n && n.type === 'Literal' && typeof n.value === 'string' ? n.value : null);
function visit(node, file) {
  if (!node || typeof node.type !== 'string') return;
  // 籤詩：`poem: [四句]`、或 qian-more.js 的 ['等級','題目','句／句／句／句','白話',…]
  if (node.type === 'Property' && !node.computed && (node.key.name === 'poem' || node.key.value === 'poem') && node.value.type === 'ArrayExpression')
    node.value.elements.forEach((e) => { const v = lit(e); if (v) poems.add(v.replace(/\s+/g, ' ').trim()); });
  if (node.type === 'ArrayExpression' && /qian-more/.test(file) && node.elements.length >= 5) {
    const v = lit(node.elements[2]);
    if (v && v.includes('／') && /^[上中下平吉凶大]/.test(lit(node.elements[0]) || '')) {
      for (const l of v.split('／')) { const t = l.trim(); if (t) { poems.add(t); add(t, file); } }
      node.elements.forEach((e, i) => { if (i !== 2) visit(e, file); });
      return;
    }
  }
  if (node.type === 'Literal' && typeof node.value === 'string') add(node.value, file);
  else if (node.type === 'TemplateLiteral') {
    // 整段（${} → {n}）＋其中每個 ${} 裡面再往下找
    let s = '';
    node.quasis.forEach((q, i) => { s += q.value.cooked ?? q.value.raw; if (i < node.expressions.length) s += `{${i}}`; });
    add(s, file);
    node.expressions.forEach((e) => visit(e, file));
    return;
  }
  for (const k in node) {
    if (k === 'type' || k === 'start' || k === 'end') continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => visit(c, file));
    else if (v && typeof v.type === 'string') visit(v, file);
  }
}

const bad = [];
for (const f of files(join(ROOT, 'src'))) {
  const rel = relative(ROOT, f);
  try { visit(parse(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' }), rel); }
  catch (e) { bad.push(`${rel}: ${e.message}`); }
}
// index.html 的靜態文字
{
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
  add(html, 'index.html');
  for (const m of html.matchAll(/\b(?:alt|title|aria-label|placeholder)="([^"]*)"/g)) add(m[1], 'index.html');
}
if (bad.length) console.warn('解析失敗的檔案（沒抽到）：\n  ' + bad.join('\n  '));

if (!CHECK) writeFileSync(join(ROOT, 'src/i18n/poems.json'), JSON.stringify([...poems].sort(), null, 1) + '\n');
const dict = existsSync(DICT) ? JSON.parse(readFileSync(DICT, 'utf8')) : {};
const keys = [...found.keys()].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
const fresh = keys.filter((k) => !(k in dict));
const todo = keys.filter((k) => !dict[k]);

if (TODO >= 0) {
  const kw = args[TODO + 1];
  for (const k of found.keys()) if (!dict[k] && (!kw || [...found.get(k)].some((f) => f.includes(kw)))) console.log(`${[...found.get(k)][0]}\t${k}`);
  process.exit(0);
}

const chars = keys.reduce((n, k) => n + (k.match(/[\u3400-\u9fff]/g) || []).length, 0);
console.log(`句子 ${keys.length}（約 ${chars} 字）｜已翻 ${keys.length - todo.length}｜待翻 ${todo.length}｜字典裡多餘 ${Object.keys(dict).filter((k) => !found.has(k)).length}`);
const byFile = new Map();
for (const k of todo) for (const f of found.get(k)) byFile.set(f, (byFile.get(f) || 0) + 1);
console.log('待翻最多的檔案：' + [...byFile].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, n]) => `${f}(${n})`).join('、'));

if (CHECK) { process.exit(fresh.length ? 1 : 0); }
const out = {};
for (const k of keys) out[k] = dict[k] ?? '';
for (const k of Object.keys(dict)) if (!(k in out) && dict[k]) out[k] = dict[k]; // 手動加的（程式裡用 t() 直接取的）保留
writeFileSync(DICT, JSON.stringify(out, null, 1) + '\n');
mkdirSync(dirname(INDEX), { recursive: true });
writeFileSync(INDEX, JSON.stringify(Object.fromEntries(keys.map((k) => [k, [...found.get(k)]])), null, 1) + '\n');
console.log(`新增 ${fresh.length} 句到 src/i18n/en.json`);
