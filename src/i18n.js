// 多語言層（繁體中文 / 简体中文 / English）
//
// 設計：遊戲裡的中文都寫死在程式裡，不逐句改寫。改成「畫面層翻譯」：
//   1. 偵測語言（手動選過的優先，否則看瀏覽器語言）。
//   2. 繁體＝什麼都不做（零成本）；其他語言才載入對應翻譯，並監看畫面：
//      新出現或被改掉的文字節點、alt/title/aria-label，以及 canvas 的 fillText，都會自動換成該語言。
//   3. 程式邏輯看到的字串不變（比對、存檔都還是繁體中文），所以不會弄壞存檔或判斷。
// 翻譯字典：src/i18n/<lang>.js（動態載入，只有該語言的玩家會下載）。
// 新增文案後跑 `node scripts/i18n-extract.mjs`，會把新句子補進字典等翻譯。
import './i18n.css';
const KEY = 'temple-lang';
// 英文還在分批翻譯中：翻完前，非中文瀏覽器的玩家仍先看到繁體（不會一半英文一半中文）；想看英文要到設定手動選。
// 英文全部翻完、抽查過後把 EN_AUTO 改成 true，英文瀏覽器就會自動用英文。
export const EN_AUTO = false;
export const LANGS = [
  { id: 'zh-Hant', label: '繁體中文' },
  { id: 'zh-Hans', label: '简体中文' },
  { id: 'en', label: 'English (beta)' },
];
const IDS = LANGS.map((l) => l.id);
const CJK = /[\u3400-\u9fff]/;

// 瀏覽器語言 → 支援的語言。zh-TW/HK/MO 或 Hant → 繁；其他 zh（含單純 zh、zh-CN/SG/MY）→ 簡；其他一律英文。
export function detectLang(langs = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || []) {
  for (const raw of langs) {
    const l = String(raw || '').toLowerCase();
    if (!l) continue;
    if (l.startsWith('zh')) return /hant|-tw|-hk|-mo/.test(l) ? 'zh-Hant' : 'zh-Hans';
    if (l.startsWith('en')) return EN_AUTO ? 'en' : 'zh-Hant';
  }
  return langs.length && EN_AUTO ? 'en' : 'zh-Hant';
}
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const savedLang = () => { const v = read(); return IDS.includes(v) ? v : null; };
// 英文分享連結 /?lang=en：沒手動選過語言時，照連結的語言開（只認支援的語言）
const urlLang = () => { try { const v = new URLSearchParams(location.search).get('lang'); return IDS.includes(v) ? v : null; } catch { return null; } };
export const getLang = () => savedLang() || urlLang() || detectLang();
// 手動切換：記起來並重新載入（整個畫面一次換乾淨，比一個一個改穩）
export function setLang(id) {
  if (!IDS.includes(id)) return;
  try { localStorage.setItem(KEY, id); } catch { /* 無痕模式存不了：這次還是會換，只是下次重新偵測 */ }
  location.reload();
}

export const BI = '\u0001'; // 字典值開頭有這個符號＝雙語（中文原文留著，英文放下面一行）
const LANG = getLang();
export const lang = LANG;
export const isZhHant = LANG === 'zh-Hant';

// ---- 翻譯器：字串 → 字串。載入前是 null（畫面先維持原文）。
let tr = null;
const cache = new Map();
const miss = new Set(); // 英文模式還沒翻到的中文，?i18n=debug 時可在 console 看 window.__i18nMiss
export const missing = miss;

// 中文數字（一、十二、二十三、廿五、一百）→ 阿拉伯數字；不是純數字就回傳 null。
const DIG = { 零: 0, 〇: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
export function zhNum(s) {
  if (!/^[零〇一二兩三四五六七八九十廿卅百]+$/.test(s)) return null;
  if ([...s].every((c) => c in DIG)) return [...s].reduce((n, c) => n * 10 + DIG[c], 0); // 二〇二六
  let total = 0, cur = 0;
  for (const c of s) {
    if (c in DIG) cur = DIG[c];
    else if (c === '十') { total += (cur || 1) * 10; cur = 0; }
    else if (c === '廿') { total += 20; cur = 0; }
    else if (c === '卅') { total += 30; cur = 0; }
    else if (c === '百') { total += (cur || 1) * 100; cur = 0; }
  }
  return total + cur;
}

// 字典：{ '中文': 'English' }，值裡可有 {0}{1} 對應原文 ${} 位置（字典鍵也用 {0}）。空值＝還沒翻。
export function makeDictTranslator(dict, { fallback } = {}) {
  const exact = new Map(), pats = [];
  for (const [k, v] of Object.entries(dict)) {
    if (!v) continue;
    if (/\{\d+\}/.test(k)) {
      const order = [];
      const src = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\d+)\}/g, (_, n) => { order.push(+n); return '(.*?)'; });
      pats.push({ re: new RegExp('^' + src + '$'), order, v, len: k.replace(/\{\d+\}/g, '').length * 1000 + k.length }); // 固定字多的先比：{0}月{1} 這種短樣式不能搶走「向{0}稟報」
    } else exact.set(k, v);
  }
  pats.sort((a, b) => b.len - a.len); // 固定字多的先比，避免短樣式搶走
  const run = (core) => {
    const e = exact.get(core);
    if (e !== undefined) return e;
    for (const p of pats) {
      const m = core.match(p.re);
      if (!m) continue;
      const caps = []; p.order.forEach((n, i) => { caps[n] = m[i + 1]; });
      return p.v.replace(/\{(\d+)\}/g, (_, n) => { const c = caps[+n] ?? ''; return CJK.test(c) ? one(c) : c; });
    }
    return null;
  };
  const one = (s) => {
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); // 前後空白保留
    let out = m[2] ? run(m[2]) : null;
    if (out == null && m[2]) { const n = zhNum(m[2]); if (n != null) out = String(n); }
    if (out == null) return fallback ? fallback(s) : s;
    return m[1] + out + m[3];
  };
  return one;
}
export function setTranslator(fn) { tr = fn; cache.clear(); }

export function t(zh, ...vals) { // 程式裡需要直接取翻譯時用：t('獲得 {0} 福氣', n)
  const base = vals.length ? zh.replace(/\{(\d+)\}/g, (_, i) => vals[+i] ?? '') : zh;
  return tr && CJK.test(base) ? tx(vals.length ? zh : base, vals) : base;
}
function tx(s, vals) {
  let out = tr(s);
  if (vals?.length) out = out.replace(/\{(\d+)\}/g, (_, i) => vals[+i] ?? '');
  return out;
}
export function translate(s, bi) {
  if (!tr || !s || !CJK.test(s)) return s;
  let o = cache.get(s);
  if (o === undefined) {
    o = tr(s);
    if (cache.size > 6000) cache.clear();
    cache.set(s, o);
    if (o === s && LANG === 'en') miss.add(s.trim());
  }
  if (o.includes(BI)) return bi ? o : s; // 雙語句子：只有畫面文字節點會用到英文，canvas / 屬性維持原文
  return o;
}

// ---- 畫面層：文字節點、屬性、canvas
const ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];
const SKIP_TAG = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT']);
const skipped = (el) => !!(el && el.closest && el.closest('[data-no-i18n]'));
function fixText(n) {
  const v = n.nodeValue;
  if (!v || n.__tl === v || !CJK.test(v)) return;
  if (n.parentNode && (SKIP_TAG.has(n.parentNode.nodeName) || skipped(n.parentNode))) return;
  const o = translate(v, true);
  if (o.includes(BI)) { // 雙語句子：中文原文留著，英文另外放
    const m = o.match(/^(\s*)\u0001([\s\S]*?)(\s*)$/), en = m ? m[2] : o.replace(BI, '');
    const poem = n.parentNode && n.parentNode.closest && n.parentNode.closest('.poem');
    if (poem) { // 籤詩是直排：四句英文整理成一塊，放在整首詩下面
      let box = poem.nextElementSibling;
      if (!box || !box.classList.contains('poem-en')) {
        box = document.createElement('div'); box.className = 'poem-en'; box.setAttribute('data-no-i18n', '');
        poem.after(box);
      }
      const li = document.createElement('span'); li.textContent = en; box.append(li);
      n.__tl = v;
      return;
    }
    const w = document.createElement('span'); // 其他地方（橫排）：中文下面一行英文
    w.className = 'bi'; w.setAttribute('data-no-i18n', '');
    const a = document.createElement('span'); a.textContent = v.trim();
    const b = document.createElement('em'); b.className = 'bi-en'; b.textContent = en;
    w.append(a, b);
    n.parentNode?.replaceChild(w, n);
    return;
  }
  n.__tl = o;
  if (o !== v) n.nodeValue = o;
}
function fixAttrs(el) {
  for (const a of ATTRS) {
    const v = el.getAttribute?.(a);
    if (v && CJK.test(v) && !skipped(el)) { const o = translate(v); if (o !== v) el.setAttribute(a, o); }
  }
}
function walk(root) {
  if (root.nodeType === 3) { fixText(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) { if (SKIP_TAG.has(root.nodeName)) return; fixAttrs(root); }
  const w = document.createTreeWalker(root, 1 | 4); // 元素＋文字
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) fixText(n);
    else if (!SKIP_TAG.has(n.nodeName)) fixAttrs(n);
  }
}
let mo = null, pending = new Set(), raf = 0;
function flush() {
  raf = 0;
  const list = [...pending]; pending = new Set();
  for (const n of list) if (n.isConnected !== false) walk(n);
}
function queue(n) { pending.add(n); if (!raf) { raf = 1; queueMicrotask(flush); } }
function applyDom() {
  document.documentElement.lang = LANG;
  document.documentElement.classList.add('lang-' + LANG);
  walk(document);
  const t0 = document.title; if (CJK.test(t0)) document.title = translate(t0);
  if (mo) return;
  mo = new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'characterData') queue(r.target);
      else if (r.type === 'attributes') queue(r.target);
      else r.addedNodes.forEach(queue);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
function patchCanvas() {
  const P = typeof CanvasRenderingContext2D !== 'undefined' && CanvasRenderingContext2D.prototype;
  if (!P || P.__i18n) return;
  P.__i18n = true;
  for (const f of ['fillText', 'strokeText', 'measureText']) {
    const orig = P[f];
    P[f] = function (text, ...rest) { return orig.call(this, typeof text === 'string' ? translate(text) : text, ...rest); };
  }
}

// ---- 啟動：繁體直接跳過；其他語言載入翻譯後套用。載入期間先隱藏畫面避免閃一下中文（最多等 2.5 秒）。
export const ready = (async () => {
  if (isZhHant || typeof document === 'undefined') return;
  const de = document.documentElement;
  de.lang = LANG;
  de.classList.add('i18n-wait');
  const timer = setTimeout(() => de.classList.remove('i18n-wait'), 2500);
  try {
    const loader = LANG === 'zh-Hans' ? () => import('./i18n/hans.js') : () => import('./i18n/en.js');
    const mod = await loader();
    setTranslator(mod.default());
    patchCanvas();
    if (document.readyState === 'loading') await new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true }));
    applyDom();
    if (/[?&]i18n=debug/.test(location.search)) window.__i18nMiss = miss;
  } catch (e) {
    console.warn('[i18n] 翻譯載入失敗，維持繁體中文', e);
  } finally {
    clearTimeout(timer);
    de.classList.remove('i18n-wait');
  }
})();
