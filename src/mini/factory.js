// 「普通」玩法的加碼：共用的小遊戲工廠。每個工廠回傳 (st, o, next) => void，
// 每次玩從清單裡隨機抽一題／一組參數（不重複上一次），玩完把「結果文字」交給 next。
// 圖一律先用 emoji／色塊當替身（kit 的 emo / blob），之後有圖放 src/assets/mini/<key>.webp 再換。
import { BRUSH_SVG, rand, pick, sample, shuffle, book, bubble, lines, esc, scene, STAR, assetUrl, img, sayShort } from './kit.js';
import { wallet } from '../wallet.js';
import { circle, holdMeter, trace, catcher, tapRush, choose, sorter, snap, tapSeq, shake, wobbleTap, guard, order } from './recipes.js';

// emoji → 已經生好的圖（mini/ 或 fest/ 資料夾）。有圖就畫圖，沒有才畫 emoji。值是 key 或 (大小)=>key
const EMO_ART = {
  '🚶': 'mini/ic-walker', '↗️': 'mini/ic-arrow-ne', '↘️': 'mini/ic-arrow-se', '↖️': 'mini/ic-arrow-nw', '↙️': 'mini/ic-arrow-sw',
  '💪': 'mini/ic-arm', '🐈': 'mini/ic-cat', '👣': 'mini/ic-footprints', '💬': 'mini/ic-bubble', '📝': 'mini/ic-notepad', '🖌️': 'mini/ic-brush', '⛩️': 'mini/ic-torii', '🌳': 'mini/ic-tree', '🍽️': 'mini/ic-plate', '🙈': 'mini/ic-monkey', '👶': 'mini/ic-baby', '🏃': 'mini/ic-runner', '💑': 'mini/ic-couple', '👨‍🍳': 'mini/ic-chef', '👨‍👩‍👧': 'mini/ic-family', '🧑‍🤝‍🧑': 'mini/ic-friends', '🙋': 'mini/ic-handup', '🤸': 'mini/ic-cartwheel',
  '❤️': 'mini/ic-heart', '❤': 'mini/ic-heart', '⭐': 'mini/ic-star', '🌟': 'mini/ic-star', '✨': 'mini/ic-sparkle', '✔️': 'mini/ic-check', '✅': 'mini/ic-check', '✖️': 'mini/ic-cross', '❌': 'mini/ic-cross', '❓': 'mini/ic-qmark', '⬅️': 'mini/ic-arrow-l', '➡️': 'mini/ic-arrow-r', '⬆️': 'mini/ic-arrow-u', '⬇️': 'mini/ic-arrow-d', '🍀': 'mini/ic-clover', '🚫': 'mini/ic-nosign', '😄': 'mini/ic-face-smile', '😆': 'mini/ic-face-laugh', '😐': 'mini/ic-face-neutral', '😊': 'mini/ic-face-blush', '😈': 'mini/ic-face-devil', '😴': 'mini/ic-face-sleep',
  '🍬': 'mini/ic-candy', '🥜': 'mini/ic-peanut', '🍕': 'mini/ic-pizza', '🌯': 'mini/ic-popiah', '🥓': 'mini/ic-pork', '🥫': 'mini/ic-can', '🥣': 'mini/ic-bowl', '⚪': 'mini/ic-tangyuan', '🍻': 'mini/ic-beer', '🎂': 'mini/ic-bdcake', '🎤': 'mini/ic-mic', '🎲': 'mini/ic-dice', '🧣': 'mini/ic-scarf', '☂️': 'mini/ic-umbrella', '👞': 'mini/ic-shoe', '💼': 'mini/ic-briefcase', '💄': 'mini/ic-lipstick', '💐': 'mini/ic-bouquet', '🏺': 'mini/ic-urn', '🌓': 'mini/ic-jiao', '🪢': 'mini/ic-knot', '🛞': 'mini/ic-fwheel', '🚩': 'mini/ic-flag', '🦯': 'mini/ic-cane', '🏠': 'mini/ic-house', '🪟': 'mini/ic-window', '🚪': 'mini/ic-door', '🛌': 'mini/ic-bed', '🧹': 'mini/ic-broom', '📚': 'mini/ic-books', '🦴': 'mini/ic-bone', '👻': 'mini/ic-ghost', '⛈️': 'mini/ic-storm', '💦': 'mini/ic-drops', '🍃': 'mini/ic-leaf', '🕳️': 'mini/ic-hole', '🎮': 'mini/ic-gamepad', '📵': 'mini/ic-nophone', '🔆': 'mini/ic-nightlight', '🖤': 'mini/ic-wick', '⚫': 'mini/ic-wick', '🌾': 'mini/ic-wheat', '💥': 'mini/ic-burst',
  '🔥': (s) => (s >= 70 ? 'mini/flame-m' : 'mini/flame-s'), '🚣': 'fest/dw-boat', '🐲': 'fest/dw-boat',
  '🐍': 'fest/dw-pest-snake', '🦂': 'fest/dw-pest-scorpion', '🕷️': 'fest/dw-pest-gecko', '🐸': 'fest/dw-pest-toad', '🐛': 'fest/dw-pest-centipede',
  '🧵': 'mini/spool', '🪡': 'mini/needle', '🫨': 'mini/qg-shake', '😰': 'mini/qg-shake', '🧍': 'mini/qg-steady', '🪨': 'mini/qg-stone',
  '🫧': 'mini/zao-bubble', '💭': 'mini/zao-bubble', '🧔': 'mini/zao-closed', '👄': 'mini/zao-open',
  '🏮': (s) => (s >= 70 ? 'fest/yx-skylantern' : 'mini/ic-lantern'), '🪁': 'fest/cy-kite', '👒': 'fest/zq-hat', '🥮': 'fest/zq-mooncake-cut', '🛕': 'fest/mz-sedan',
  '📜': 'fest/cx-couplet', '🛏': 'fest/cj-quilt', '🛏️': 'fest/cj-quilt', '🧾': 'fest/cj-bill-100', '🗑️': 'fest/cj-bin-general', '🧙': 'fest/cj-poorghost',
  '🙏': 'mini/ic-pray', '💰': 'mini/ic-ingot', '🧧': 'mini/ic-hongbao', '👝': 'mini/ic-pouch', '📖': 'mini/ic-book', '🪷': 'mini/ic-lotus', '🌸': 'mini/ic-lotus',
  '🧿': 'mini/ic-amulet', '🍑': 'mini/ic-peach', '🐱': 'mini/ic-cat', '🐕': 'mini/ic-dog', '🐶': 'mini/ic-dog', '🕊️': 'mini/ic-dove', '🐢': 'mini/ic-turtle', '🐟': 'mini/ic-koi',
    '🍊': 'mini/ic-orange', '🍎': 'mini/ic-apple', '🍍': 'mini/ic-pineapple', '🍏': 'mini/ic-apple-green', '🍌': 'mini/ic-banana', '🍋': 'mini/ic-lemon', '🍰': 'mini/ic-cake', '🧁': 'mini/ic-cake',
  '🍪': 'mini/ic-cookie', '🍞': 'mini/ic-toast', '🥟': 'mini/ic-dumpling', '🌶️': 'mini/ic-chili', '🍚': 'mini/ic-rice', '🍢': 'mini/ic-skewer',
  '🥩': 'mini/ic-meat', '🍖': 'mini/ic-meat', '🍗': 'mini/ic-drumstick', '🍲': 'mini/ic-hotpot', '🥬': 'mini/ic-bokchoy', '🥕': 'mini/ic-carrot', '🍄': 'mini/ic-mushroom',
  '🍵': 'mini/ic-teacup', '🥤': 'mini/ic-soda', '☕': 'mini/ic-coffee', '📰': 'mini/ic-newspaper', '🥢': 'mini/ic-chopsticks', '🕯️': 'mini/ic-candle', '🕯': 'mini/ic-candle',
  '🪙': 'mini/ic-coin', '🧺': 'mini/ic-basket', '🎒': 'mini/ic-backpack', '👜': 'mini/ic-handbag', '🛍️': 'mini/ic-shopbag', '🧩': 'mini/ic-puzzle',
  '🔔': 'mini/ic-bell', '📿': 'mini/ic-beads', '🪘': 'mini/ic-muyu', '🥁': 'mini/ic-drum', '🎺': 'mini/ic-trumpet', '🧸': 'mini/ic-teddy',
  '📺': 'mini/ic-tv', '💡': 'mini/ic-bulb', '🔖': 'mini/ic-bookmark', '✉️': 'mini/ic-envelope', '🪜': 'mini/ic-ladder', '🧶': 'mini/ic-yarn',
  '🤰': 'mini/ic-belly', '👂': 'mini/ic-ear', '🦶': 'mini/ic-foot', '🚗': 'mini/ic-car', '🚙': 'mini/ic-car', '🚑': 'mini/ic-ambulance', '🪲': 'mini/ic-ladybug',
  '🌱': 'mini/ic-sprout', '🌿': 'mini/ic-sprout', '⛰️': 'mini/ic-mountain', '🌊': 'mini/ic-wave', '🎐': 'mini/ic-windchime', '🎏': 'mini/ic-koi-flag',
  '🐖': 'mini/ic-pig', '🐷': 'mini/ic-pig', '🐯': 'mini/ic-tiger', '🦘': 'mini/ic-kangaroo', '🐦': 'mini/ic-bird', '🦢': 'mini/ic-swan', '👑': 'mini/ic-crown',
  '👵': 'chars/ama-head', '👴': 'chars/agong-head', '👨': 'chars/dad-head', '👩': 'chars/mama-head', '🧒': 'chars/kid-head', '👧': 'chars/student-head', '🧑': 'chars/shorthair-head',
  '☀️': 'mini/ic-sun', '🌙': 'mini/ic-moon', '🌧️': 'mini/ic-rain', '☁️': 'mini/ic-overcast', '🌫️': 'mini/ic-mist', '💨': 'mini/ic-wind',
};
/** 暫時的替身（正式圖見 生圖清單/72）。香：細細一支（紅棕色香身、底端紅色香腳、頂端一點橘紅火光、淡淡的煙）。'香' = 一支，'三香' = 三炷 */
const incenseSvg = (n, s) => {
  const h = s * 2.3, k = h / 100, xs = n === 3 ? [-9, 0, 9] : [0];
  const one = (dx) => `<path d="M${dx * 1.6} 50 L${dx * 0.3} -50" stroke="#7A3A24" stroke-width="5" stroke-linecap="round"/><path d="M${dx * 1.6} 50 L${dx * 1.25} 26" stroke="#E0302A" stroke-width="5" stroke-linecap="round"/><circle cx="${dx * 0.3}" cy="-50" r="4.6" fill="#FF8A3A"/><circle cx="${dx * 0.3}" cy="-50" r="2" fill="#FFE2A0"/><path d="M${dx * 0.3} -54 q-4 -9 0 -16 t0 -16" stroke="#E8E0D8" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>`;
  return `<g transform="scale(${k.toFixed(3)})">${xs.map(one).join('')}</g>`;
};
export const emo = (ch, s = 34) => {
  if (ch === '香' || ch === '三香') { // 有圖（mini/xiang-1、mini/xiang-3）就用圖；沒有才用程式畫的簡單替身
    const u = assetUrl(ch === '香' ? 'mini/xiang-1' : 'mini/xiang-3');
    if (u) return img(u, Math.round(s * 1.5), Math.round(s * 3));
    return incenseSvg(ch === '香' ? 1 : 3, s);
  }
  if (ch.startsWith('art:')) { const u = assetUrl(ch.slice(4)); if (u) { const z = Math.round(s * 1.5); return img(u, z, z); } return ''; }
  const k = EMO_ART[ch], key = typeof k === 'function' ? k(s) : k, u = key && assetUrl(key);
  if (u) { const z = Math.round(s * 1.25); return img(u, z, z); }
  return `<text text-anchor="middle" y="${Math.round(s * .36)}" font-size="${s}">${ch}</text>`;
};
/** 殿裡背景：有那殿的背景圖就用，沒有就畫漸層＋桌面 */
export const hallBg = (hall, tb = 470) => (st) => st.set(scene(hall, { table: tb + 20, dim: .12 }));
const say2 = (st, t, who = 'god') => sayShort(st, t, who);
export const tell = say2;

// 一個小提示字（左下）
const tipSvg = (t) => lines(t, 180, 612);

/** 抽一個項目，記住上次抽到哪個，下次不要一樣（localStorage） */
export function pickNew(list, key) {
  if (list.length < 2) return list[0];
  let last = -1; try { last = +(localStorage.getItem(`mini-p-${key}`) ?? -1); } catch { /* 無痕 */ }
  let i = Math.floor(Math.random() * list.length); if (i === last) i = (i + 1) % list.length;
  try { localStorage.setItem(`mini-p-${key}`, String(i)); } catch { /* 無痕 */ }
  return list[i];
}

/** 選擇題。list = [{ q, opts:[[icon,label,res?]], ok:index|'any', say, miss }]；
 *  ok = 'any' 表示每個選項都可以（選哪個就看到哪個結果 res）。 */
export const quiz = (list, key = '') => (st, o, next) => {
  const t = pickNew(list, `quiz-${key || list[0].q}`);
  const opts = shuffle(t.opts.map((x, i) => ({ x, i })));
  if (t.say0) say2(st, t.say0, 'god');
  choose(st, o, {
    q: t.q, qy: t.qy ?? 190, y: t.y ?? 540,
    opts: opts.map(({ x, i }) => ({ k: x[1], label: x[1], svg: emo(x[0], 30), res: x[2], ok: t.ok === 'any' || i === t.ok, hint: t.miss || '再想一想' })),
  }, (r) => {
    // 選了要看得到：選到的東西放大出現在畫面上，神明再回應
    const picked = t.opts.find((x) => x[1] === r.op.label);
    if (picked) { const g = st.add(`<g transform="translate(180 330) scale(.2)" opacity="0">${emo(picked[0], 90)}</g>`); st.burst('star', 180, 330, 14); st.tween(380, (k, e) => { g.setAttribute('transform', `translate(180 ${330 - 10 * e}) scale(${(.2 + 1.1 * e).toFixed(2)})`); g.setAttribute('opacity', String(Math.min(1, k * 2))); }); st.later(1500, () => g.remove()); }
    const nextS = (x) => st.later(picked ? 1200 : 0, () => next(x));
    const txt = r.op.res || (typeof t.say === 'function' ? t.say(r.op.label) : t.say);
    // 「選哪個都行」的題：每個回答是一款收集，看自己收集到幾款（不再只是看一句話）
    if (t.ok === 'any' && o?.state) {
      const id = `quiz-${key || list[0].q}`, all = new Set(list.flatMap((x) => x.opts.map((y) => y[1])));
      const before = Object.keys(o.state.mini?.[id] || {}).length;
      book(o, id, r.op.label); const got = Object.keys(o.state.mini[id] || {}).length;
      if (got > before) { wallet.earn(got >= all.size ? 10 : 2, 'quiz-new'); st.floatText(got >= all.size ? '全收集！福氣 +10' : '新收集！福氣 +2', 180, 250, '#FFE29A'); }
      nextS(`${txt || ''}<br>（這組回答收集了 ${got} / ${all.size} 款${got >= all.size ? '，全收集！' : ''}）`);
    } else nextS(txt);
  });
};

/** 點點樂。cfg 可以是物件或 (o)=>物件 */
export const rush = (cfg) => (st, o, next) => {
  const c = typeof cfg === 'function' ? cfg(o) : cfg;
  if (c.say0) say2(st, c.say0, 'god');
  tapRush(st, o, { n: c.n ?? 9, need: c.need ?? 6, life: c.life ?? 1500, gap: c.gap ?? 650, area: c.area || [50, 220, 310, 470], label: c.label,
    svg: () => emo(pick([].concat(c.good)), c.size ?? 38), decoy: () => !!c.bad && Math.random() < (c.dec ?? .28), decoySvg: emo(pick([].concat(c.bad || '✖')), c.size ?? 38), decoyMsg: c.badMsg },
  (r) => next(`${r.hit >= (c.need ?? 6) ? c.ok : c.fail}（點對 ${r.hit} 個${r.missed ? `，漏掉 ${r.missed} 個` : ''}${r.bad ? `，點錯 ${r.bad} 個（點錯會扣一個）` : ''}）`));
};

/** 按住放手，綠區位置每次不同 */
export const hold = (c) => (st, o, next) => {
  const a = rand(.3, .65), z = c.zone || [a, a + (c.zw ?? .2)];
  if (c.say0) say2(st, c.say0, 'god');
  holdMeter(st, o, { zone: z, speed: c.speed ?? .5, pingpong: c.pp, x: 60, y: c.y ?? 520, w: 240, svg: c.svg, ox: c.ox, oy: c.oy, label: c.label, maxTry: c.maxTry ?? 4 },
    (r) => next(r.ok ? c.ok : c.fail));
};

/** 手指繞圈 */
export const spin = (c) => (st, o, next) => { if (c.say0) say2(st, c.say0, 'god'); circle(st, o, { cx: 180, cy: c.cy ?? 380, turns: c.turns ?? 3, hint: c.hint ?? 70, svg: c.svg, grow: c.grow ?? .05, rot: c.rot ?? 0 }, () => next(c.ok)); };
/** 左右快滑 */
export const shk = (c) => (st, o, next) => { if (c.say0) say2(st, c.say0, 'god'); shake(st, o, { need: c.need ?? 8, x: 180, y: c.y ?? 380, svg: c.svg, label: c.label }, () => next(c.ok)); };
/** 擺動的目標，對準點一下 */
export const wob = (c) => (st, o, next) => { if (c.say0) say2(st, c.say0, 'god'); wobbleTap(st, o, { svg: `<g transform="translate(0 ${c.y ?? 400})">${c.svg}</g>`, rounds: c.rounds ?? 2, speed: c.speed ?? 1, amp: c.amp ?? 90, label: c.label, top: c.top, bottom: c.bottom }, (r) => next(r.avg > .68 ? c.ok : r.avg > .4 ? (c.mid || c.ok) : c.fail)); };
/** 沿線描 */
export const line = (c) => (st, o, next) => { if (c.say0) say2(st, c.say0, 'god'); trace(st, o, { pts: c.pts, brushSvg: c.brush || BRUSH_SVG, tol: c.tol ?? 26, color: c.color, width: c.width }, () => next(c.ok)); };
/** 照順序點 */
export const seq = (c) => (st, o, next) => { if (c.say0) say2(st, c.say0, 'god'); tapSeq(st, o, { items: c.items.map(([ic, label]) => ({ svg: emo(ic, 30), label })), label: c.label, hint: c.hint }, () => next(c.ok)); };
/** 拖到各自的虛線框 */
export const put = (c) => (st, o, next) => {
  if (c.say0) say2(st, c.say0, 'god');
  const L = snap(st, o, { items: c.items.map(([ic, from, to, r]) => ({ svg: emo(ic, 40), from, to, r: r ?? 36 })), label: c.label }, () => next(c.ok));
  if (c.deco && L) L.insertAdjacentHTML('afterbegin', c.deco); // 放在最底下的背景擺飾（例如桌上的法船）
};
/** 左右分類 */
export const sort = (c) => (st, o, next) => {
  const cards = sample(c.cards, c.n ?? 4, `sort-${c.key || c.left}`).map(([ic, label, dir, hint]) => ({ svg: emo(ic, 56), label, dir, hint }));
  if (c.say0) say2(st, c.say0, 'god');
  sorter(st, o, { cards, left: c.left, right: c.right }, (r) => next(r.miss ? `${c.fail}（判斷錯 ${r.miss} 次）` : c.ok));
};
/** 擋風／手指放在旁邊的框 */
export const shield = (c) => (st, o, next) => { if (c.say0) say2(st, c.say0, 'god'); guard(st, o, { x: c.x ?? 150, y: c.y ?? 380, svg: c.svg, gusts: c.gusts ?? 3, dur: c.dur ?? 1900, label: c.label }, (r) => next(r.hurt < .6 ? c.ok : c.fail)); };
/** 接東西 */
export const grab = (c) => (st, o, next) => {
  if (c.say0) say2(st, c.say0, 'god');
  catcher(st, o, { n: c.n ?? 9, gap: c.gap ?? .75, speed: c.speed ?? 150, items: [].concat(c.good).map((x) => emo(x, 34)), bad: () => !!c.bad && Math.random() < .25, badSvg: c.bad ? emo(c.bad, 34) : '', badMsg: c.badMsg, basketSvg: emo(c.basket || '🧺', 52), label: c.label },
    (r) => next(`${r.caught >= (c.need ?? 5) ? c.ok : c.fail}（接到 ${r.caught} 個）`));
};
/** 點單 → 拖給對的人（供桌任務） */
export const serve = (c) => (st, o, next) => {
  if (c.say0) say2(st, c.say0, 'god');
  const asks = sample(c.asks, c.n ?? 3, `serve-${c.key}`);
  const tg = c.targets.map(([ic, x, y], i) => ({ id: i, x, y, r: 62, svg: emo(ic, 44) }));
  const pool = shuffle(c.pool).map(([ic, k]) => ({ k, svg: emo(ic, 40), w: 64 }));
  order(st, o, { targets: tg, asks: asks.map(([t, text, ok], i) => ({ t, text, ok: [ok], bx: tg[t].x, by: tg[t].y - 100, w: 120, thanks: '好！' })), pool, trayY: 570, wrong: () => c.wrong || '這個不對喔' }, (r) => next(r.misses ? `${c.ok}（拿錯 ${r.misses} 次）` : c.ok));
};

/** 把「收集」記進圖鑑，回傳字串（第 N 種） */
export const note = (o, id, name) => `（收集到第 ${book(o, id, name)} 種）`;
/** B / C 兩種玩法，包成一個項目 */
export const item = (id, scene, B, C) => ({ id, scene, B, C });
export { say2 as sayGod, tipSvg, STAR, esc, bubble };
