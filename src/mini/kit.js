// 無聊玩法改法：共用積木。每個玩法都是 (st, o, next) => void，st 是節慶舞台（fest/core.js makeStage），
// next(text) 表示玩完。殿裡的玩法由 mini/index.js 開一個舞台來跑，節慶的玩法直接用節慶舞台。
// 新圖放 src/assets/mini/<key>.webp（一張一樣、透明背景），有圖自動換掉程式畫的替身。
import { clamp, rand, pick, place, art } from '../fest/core.js';
import { lang as curLang, t as tr } from '../i18n.js';
export { clamp, rand, pick, place };

const MINI = import.meta.glob('../assets/mini/*.webp', { eager: true, import: 'default' });
const OTHER = import.meta.glob(['../assets/{offer,yue,tudi,wen,ji,san,zs,ts,mu,gods,tg,gg,jg,fest,pl}/*.webp', '../assets/chars/*-head.webp'], { eager: true, import: 'default' });
const JX = import.meta.glob('../assets/jx/brush.webp', { eager: true, import: 'default' });
/** 毛筆（靜心閣那支 Q 版毛筆圖）：筆尖在原點、筆桿往右上；沒有圖才用簡單的色塊 */
export const BRUSH_SVG = JX['../assets/jx/brush.webp']
  ? `<image href="${JX['../assets/jx/brush.webp']}" x="-3" y="-58" width="48" height="58.5"/>`
  : `<path d="M0 0 l-8 40 h16z" fill="#2A1810"/><rect x="-5" y="40" width="10" height="60" fill="#B58A5A" stroke="#6B3A18" stroke-width="2"/>`;
export const miniUrl = (k) => MINI[`../assets/mini/${k}.webp`];
// 其他資料夾的圖：assetUrl('offer/tea')
export const assetUrl = (p) => OTHER[`../assets/${p}.webp`] || MINI[`../assets/${p}.webp`];

/** 以中心為原點的圖；沒有圖就畫 fb（字串或函式） */
export function img(url, w, h, fb = '') {
  if (url) return `<image href="${url}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  return typeof fb === 'function' ? fb(w, h) : fb;
}
export const mi = (key, w, h, fb) => img(miniUrl(key), w, h, fb);
export const ai = (path, w, h, fb) => img(assetUrl(path), w, h, fb);
export const faceOf = (o, id) => { const c = o.chars?.byId?.(id); return c?.face || c?.head; };
/** 圓框大頭 */
export const head = (url, r = 30) => url ? `<circle r="${r + 3}" fill="#FFF4D8" stroke="#8A5A2B" stroke-width="2"/><clipPath id="hc${r}"><circle r="${r}"/></clipPath><image href="${url}" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" clip-path="url(#hc${r})" preserveAspectRatio="xMidYMin slice"/>` : `<circle r="${r}" fill="#FFE0B8" stroke="#8A5A2B" stroke-width="2"/>`;

/** 程式畫的替身：色塊＋一個字 */
export const blob = (c, label, rx = 1) => (w, h) => `<ellipse rx="${w * .44 * rx}" ry="${h * .4}" fill="${c}" stroke="rgb(60 20 10 / .55)" stroke-width="2.5"/><ellipse cx="${-w * .12}" cy="${-h * .14}" rx="${w * .12}" ry="${h * .08}" fill="#fff" opacity=".4"/>${label ? `<text y="${h * .14}" text-anchor="middle" font-size="${Math.round(h * .38)}" font-weight="900" fill="#fff" stroke="rgb(60 20 10 / .6)" stroke-width="3" paint-order="stroke">${label}</text>` : ''}`;

/* ---------- 每個玩法 B/C 隨機，不跟上次一樣 ---------- */
export function pickBC(id) {
  const key = `mini-last-${id}`; let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const v = last === 'B' ? 'C' : last === 'C' ? 'B' : (Math.random() < .5 ? 'B' : 'C');
  try { localStorage.setItem(key, v); } catch { /* 無痕模式 */ }
  return v;
}
// 清單裡隨機抽 n 個，並記住上次抽過的第一個，下次盡量不重複
export function sample(list, n, key) {
  let last = ''; if (key) try { last = localStorage.getItem(`mini-s-${key}`) || ''; } catch { /* 無痕模式 */ }
  let a = [...list].sort(() => Math.random() - .5);
  if (key && a.length > n && JSON.stringify(a[0]) === last) a = a.slice(1).concat(a[0]);
  a = a.slice(0, n);
  if (key) try { localStorage.setItem(`mini-s-${key}`, JSON.stringify(a[0])); } catch { /* 無痕模式 */ }
  return a;
}
export const shuffle = (l) => [...l].sort(() => Math.random() - .5);

/* ---------- 圖鑑（神明最愛、收集）：state.mini[id] = { 名字: 次數 } ---------- */
export function book(o, id, name) {
  const m = ((o.state.mini ||= {})[id] ||= {}); m[name] = (m[name] || 0) + 1; o.save?.();
  return Object.keys(m).length;
}

/* ---------- 畫面元素 ---------- */
export const STAR = '#FFE29A';
export const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export const lines = (t, x, y, { cls = 'fest-tip', fill, anchor = 'middle', lh = 18 } = {}) => String(t).split('\n').map((l, i) => `<text x="${x}" y="${y + i * lh}" text-anchor="${anchor}" class="${cls}"${fill ? ` fill="${fill}"` : ''}>${esc(l)}</text>`).join('');
/** 對話泡泡（SVG）：中心 x，頂 y；回傳字串 */
export function bubble(x, y, text, { w = 200, tail = 0, id = '' } = {}) {
  // 英文：先翻整句再依單字換行（中文是每 cap 個字硬切，切在句子中間就翻不到）
  const en = curLang === 'en', cap = Math.max(4, Math.floor((w - 18) / (en ? 7.6 : 14.5)));
  const wrapEn = (l) => { const o = []; let cur = ''; for (const wd of l.split(' ')) { if (cur && (cur + ' ' + wd).length > cap) { o.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; } o.push(cur); return o; };
  const ls = (en ? tr(String(text)) : String(text)).split('\n').flatMap((l) => { if (en) return wrapEn(l); const o = []; for (let i = 0; i < l.length; i += cap) o.push(l.slice(i, i + cap)); return o.length ? o : ['']; }), h = 14 + ls.length * 18;
  return `<g${id ? ` id="${id}"` : ''} pointer-events="none"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="14" fill="#FFF8E8" stroke="#8A5A2B" stroke-width="2.5"/>${tail ? `<path d="M${x + tail - 8} ${y + h - 1} l8 11 l8 -11z" fill="#FFF8E8" stroke="#8A5A2B" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x + tail - 6} ${y + h - 2.5} h12" stroke="#FFF8E8" stroke-width="4"/>` : ''}${ls.map((l, i) => `<text x="${x}" y="${y + 24 + i * 18}" text-anchor="middle" font-size="14" font-weight="700" fill="#4A2A14">${esc(l)}</text>`).join('')}</g>`;
}
// 背景圖裡有空白的紅菱形／紅牌（原遊戲會自己疊字或招牌），小玩法這裡補上，不然一塊空紅色很怪
export const BG_FILL = {
  'chunjie-home': '<text x="180" y="118" text-anchor="middle" font-size="58" font-weight="900" fill="#F2CF6A" stroke="#8A2A10" stroke-width="1.5" paint-order="stroke" pointer-events="none">春</text>',
  'chunjie-kaigong': `<g transform="translate(99 168)" pointer-events="none">${art('cj-kaigong-sign', 118, 158, '')}</g>`,
};

/** 場景背景：有 hallKey 就用那殿的背景圖，上面再壓一塊桌面讓下面好操作 */
const BG = { ...import.meta.glob('../assets/*/*-bg.webp', { eager: true, import: 'default' }), ...import.meta.glob('../assets/*/bg.webp', { eager: true, import: 'default' }), ...import.meta.glob('../assets/hall-bg.webp', { eager: true, import: 'default' }) };
// 地點代號 → 背景圖（正殿、山門、攤位的背景放在不同資料夾）
const BG_ALIAS = { mazu: 'hall-bg', sm: 'pl/sm-bg', zx: 'pl/zx-bg', xd: 'pl/xd-bg', rj: 'pl/rj-bg', wa: 'pl/wa-bg', fs: 'fs/bg', fh: 'fh/bg', jx: 'jx/bg', bz: 'bz/bg' };
export function scene(hall, { table = 470, tint = '#2A1810', dim = .0, night = false } = {}) {
  const hu = hall && (BG[`../assets/${hall}/${hall}-bg.webp`] || (BG_ALIAS[hall] && BG[`../assets/${BG_ALIAS[hall]}.webp`]));
  const u = hu || miniUrl(night ? 'bg-night' : 'bg-day');
  const dimRect = dim ? `<rect width="360" height="645" fill="${tint}" opacity="${dim}"/>` : '';
  if (!hu && u) { // 通用房間：圖裡就有大片木地板，放大一點讓地板從畫面約 43% 開始，不另外畫桌面
    return `<image href="${u}" x="0" y="0" width="360" height="645" preserveAspectRatio="xMidYMid slice" transform="translate(180 645) scale(1.3) translate(-180 -645)"/>${dimRect}`;
  }
  const wall = u ? `<image href="${u}" x="0" y="0" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : `<defs><linearGradient id="mw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8E1C4"/><stop offset="1" stop-color="#EFC9A2"/></linearGradient></defs><rect width="360" height="645" fill="url(#mw)"/>`;
  return `${wall}${dimRect}<rect y="${table}" width="360" height="${645 - table}" fill="#8A5A33" opacity=".82"/><rect y="${table}" width="360" height="6" fill="#E8B07A" opacity=".85"/>`;
}

/** 在舞台上放一個可以拖的東西。item={id,x,y,svg}。onDrop(item,x,y) 回傳 true = 收下（東西消失或由你處理），其他 = 彈回去。 */
export function draggable(st, item, { onDrop, onStart, onMove, lift = true } = {}) {
  const g = st.add(`<g class="fest-hit" data-nograb filter="url(#fToy)" transform="translate(${item.x} ${item.y})"><circle r="${item.hit || 44}" fill="#fff" opacity=".001"/>${item.svg}</g>`);
  let pos = [item.x, item.y];
  st.hold(g, {
    onStart() { onStart?.(item); },
    onMove(x, y) { pos = [x, y]; place(g, x, y, 1.08); onMove?.(item, x, y); },
    onUp() {
      const [x, y] = pos;
      if (onDrop?.(item, x, y, g) === true) return;
      const from = pos; st.tween(260, (k, e) => place(g, from[0] + (item.x - from[0]) * e, from[1] + (item.y - from[1]) * e, 1 + .08 * (1 - e)));
    },
  });
  g._item = item; return g;
}

/** 玩完：顯示神明的話，按鈕結束 */
export function finish(st, next, text, { delay = 700, burst = true } = {}) {
  st.buttons([]);
  if (burst) st.burst('star', 180, 300, 26);
  st.sfx.chime?.();
  st.later(delay, () => next(text));
}
/** 提示字（會在按住時淡掉） */
export const tipText = (t, y = 612) => `<g id="tipG">${lines(t, 180, y)}</g>`;
export const setTip = (st, t) => { const g = st.$('#tipG'); if (g) g.innerHTML = lines(t, 180, 612); };
/** 標題字（左上計數） */
export const sign = (id, t, y = 120) => `<text id="${id}" x="180" y="${y}" text-anchor="middle" class="fest-sign" fill="${STAR}" stroke="#3A1A08" stroke-width="4" paint-order="stroke">${esc(t)}</text>`;
export const setText = (st, id, t) => { const e = st.$(`#${id}`); if (e) e.textContent = t; };
/** 方向計：手指離開舞台才算 */
export const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** 說明泡泡只留第一句（要做什麼），其餘用畫面和底下的小提示說明。老玩家（同一個玩法玩過 3 次）不再出泡泡。 */
export function sayShort(st, text, who = 'god') {
  if (st.veteran) return;
  const parts = String(text || '').split(/(?<=[。！？!?])/).filter(Boolean), len = (t) => t.replace(/<[^>]+>/g, '').length;
  let out = parts[0] || '';
  if (len(out) < 9 && parts[1]) out += parts[1]; // 第一句太短就多留一句
  st.say?.(out || text, who);
}
/** 玩過幾次（每個玩法各自算；存在這台裝置）。回傳這次是第幾次。 */
export function countPlay(id) {
  const key = `mini-n-${id}`; let n = 0; try { n = +(localStorage.getItem(key) || 0); localStorage.setItem(key, String(n + 1)); } catch { /* 無痕模式 */ }
  return n + 1;
}
