// 廟口供品店：用福氣幣買供品，買來的放在「供品籃」(state.pantry = { id: 數量 })，到任何一殿都能擺上供桌。
// 其他功能（普渡桌、酬神戲台…）可以 import { ITEMS, pantry, favOf } from './shop.js'。
import { wallet } from './wallet.js';
import guiUrl from './assets/fest/tg-gui.webp';
import mianUrl from './assets/fest/tg-mian.webp';
import jiUrl from './assets/fest/tg-ji.webp';
import fishUrl from './assets/bz/fish.webp';
import guUrl from './assets/fest/tg-gu.webp';
import jinzhenUrl from './assets/fest/tg-jinzhen.webp';
import erhUrl from './assets/fest/tg-erh.webp';
import caneUrl from './assets/fest/tg-cane.webp';
import fruitUrl from './assets/bz/fruit.webp';
import wineUrl from './assets/ji/gourd.webp';
import yogurtUrl from './assets/san/yogurt.webp';
import candyJarUrl from './assets/san/candy.webp';
import ingotUrl from './assets/cai/ingot.webp';
import xiCandyUrl from './assets/yue/candy.webp';
import peachUrl from './assets/mu/peach.webp';
import kumquatUrl from './assets/ml/kumquat.webp';
import veggiesUrl from './assets/wen/veggies.webp';
import bunsUrl from './assets/wen/buns.webp';
import mochiUrl from './assets/tudi/mochi.webp';
import lotusUrl from './assets/gy/lotus.webp';
import { lang as curLang, t as tr } from './i18n.js';

// fav = 哪幾殿的神明最愛（殿的 id，main = 媽祖正殿）
// tags：pudu = 適合中元普渡；veg = 素供（天公、觀音、彌勒）；w = 擺上桌的寬度（場景單位）
export const ITEMS = [
  { id: 'mian', name: '麵線', price: 15, mean: '福壽綿長', img: mianUrl, fav: ['main'], tags: ['pudu', 'veg'], w: 30 },
  { id: 'peach', name: '壽桃', price: 30, mean: '祝壽添福', img: peachUrl, fav: ['mu', 'main'], tags: ['veg'], w: 24 },
  { id: 'ingot', name: '金元寶', price: 66, mean: '招財進寶', img: ingotUrl, fav: ['cai'], tags: [], w: 30 },
  { id: 'xicandy', name: '喜糖', price: 20, mean: '甜甜蜜蜜', img: xiCandyUrl, fav: ['yue'], tags: ['veg'], w: 32 },
  { id: 'mochi', name: '麻糬', price: 20, mean: '黏住好運', img: mochiUrl, fav: ['tudi'], tags: ['veg'], w: 30 },
  { id: 'veggies', name: '聰明菜', price: 20, mean: '聰明伶俐', img: veggiesUrl, fav: ['wen'], tags: ['veg'], w: 26 },
  { id: 'buns', name: '包子粽子', price: 25, mean: '包中', img: bunsUrl, fav: ['wen'], tags: ['pudu', 'meat'], w: 32 },
  { id: 'wine', name: '米酒', price: 30, mean: '敬一杯', img: wineUrl, fav: ['ji'], tags: ['pudu', 'wine'], w: 20 },
  { id: 'yogurt', name: '養樂多', price: 15, mean: '健康長大', img: yogurtUrl, fav: ['san'], tags: ['pudu'], w: 15 },
  { id: 'candyjar', name: '糖果罐', price: 20, mean: '童心歡喜', img: candyJarUrl, fav: ['san'], tags: ['pudu', 'veg'], w: 22 },
  { id: 'lotus', name: '蓮花燈', price: 30, mean: '心如蓮花', img: lotusUrl, fav: ['gy'], tags: ['veg'], w: 30 },
  { id: 'chicken', name: '全雞', price: 60, mean: '三牲・起家', img: jiUrl, fav: ['gg'], tags: ['pudu', 'meat'], w: 32 },
  { id: 'gui', name: '紅龜粿', price: 20, mean: '平安長壽', img: guiUrl, fav: ['zs'], tags: ['pudu', 'veg'], w: 28 },
  { id: 'fish', name: '全魚', price: 50, mean: '年年有餘', img: fishUrl, fav: ['ts'], tags: ['pudu', 'meat'], w: 34 },
  { id: 'cane', name: '甘蔗', price: 25, mean: '節節高升', img: caneUrl, fav: ['tg'], tags: ['veg'], w: 12, tall: true },
  { id: 'gu', name: '香菇', price: 20, mean: '素齋', img: guUrl, fav: ['tg'], tags: ['pudu', 'veg'], w: 28 },
  { id: 'jinzhen', name: '金針', price: 15, mean: '素齋', img: jinzhenUrl, fav: [], tags: ['pudu', 'veg'], w: 30 },
  { id: 'erh', name: '木耳', price: 15, mean: '素齋', img: erhUrl, fav: [], tags: ['pudu', 'veg'], w: 28 },
  { id: 'kumquat', name: '金桔', price: 15, mean: '大吉大利', img: kumquatUrl, fav: ['ml'], tags: ['veg'], w: 20 },
  { id: 'fruitplate', name: '水果盤', price: 30, mean: '四季平安', img: fruitUrl, fav: [], tags: ['pudu', 'veg'], w: 34 },
];
// 其他功能要加自己的商品（例如補財庫的庫錢）：在自己的模組裡呼叫 registerItems([{ id, name, price, mean, img, fav: [], tags: [], w }])
// 不用改這個檔案，id 重複的會被略過。tags 可以自訂（例如 'kuqian'），店裡照樣會列出來。
export function registerItems(list) { list.forEach((it) => { if (!ITEMS.some((x) => x.id === it.id)) ITEMS.push({ fav: [], tags: [], w: 28, ...it }); }); }
// 佛教的觀音、彌勒一般供素（不供肉、酒）；天公頂桌也供素，葷的放下桌給從神。各廟做法不同，這裡取最常見的說法
export const VEG_HALLS = { gy: '觀音菩薩', ml: '彌勒佛', tg: '天公' };
export const notForHall = (it, hallId) => !!VEG_HALLS[hallId] && (it.tags.includes('meat') || it.tags.includes('wine'));
// 供品送給祂最愛的神明時，神明的一句回應（商店卡片也會先寫出來，不用玩家猜）
export const RESP = {
  mian: '願你牽掛的人平安順利。', peach: '福壽雙全，慢慢來不急。', ingot: '財要取之有道，但今天先給你好兆頭。', xicandy: '甜在嘴裡，也甜在心裡。',
  mochi: '好運黏住了，別讓它跑掉。', veggies: '腦筋清楚，考場上穩穩的。', buns: '包中包中，放心去考。', wine: '哈哈，這杯我先乾了，煩惱別帶回家。',
  yogurt: '嘿嘿，好喝！風火輪都變快了。', candyjar: '糖果分給小朋友，大家都開心。', lotus: '心如蓮花，不被煩惱沾住。', chicken: '守信守義，說到做到。',
  gui: '平安長壽，家裡的小孩健康長大。', fish: '年年有餘，這一年慢慢補齊。', cane: '節節高升，一步一步來。', gu: '素齋清淨，心意到了。',
  kumquat: '大吉大利，笑一個吧。',
};
export const itemById = (id) => ITEMS.find((x) => x.id === id);
export const favOf = (hallId) => ITEMS.filter((x) => x.fav.includes(hallId));

let st = null, persist = () => {};
export const pantry = {
  count: (id) => (st && st.pantry ? st.pantry[id] || 0 : 0),
  add(id, n = 1) { if (!st) return; st.pantry = st.pantry || {}; st.pantry[id] = (st.pantry[id] || 0) + n; persist(); },
  take(id) {
    if (!pantry.count(id)) return false;
    st.pantry[id] -= 1; if (!st.pantry[id]) delete st.pantry[id]; persist();
    return true;
  },
  list: () => ITEMS.filter((x) => pantry.count(x.id) > 0),
  total: () => (st && st.pantry ? Object.values(st.pantry).reduce((a, b) => a + b, 0) : 0),
};

// ctx: { state, save, openSheet, closeSheet, say, sfx, esc, hall: () => 目前殿 id, godName: (id) => 神明名, onChange }
export function initShop(ctx) {
  st = ctx.state; persist = ctx.save;
  const { openSheet, say, sfx } = ctx;
  st.offeringBook ||= [];
  const OFFER_GOALS = [5, 10, 20];
  const offeringGoal = () => OFFER_GOALS.find((n) => st.offeringBook.length < n) || ITEMS.length;
  const offeringHint = () => st.offeringBook.length >= ITEMS.length
    ? '供品圖鑑已集滿，這間廟的心意你都認得了。'
    : `供品圖鑑 ${st.offeringBook.length}/${ITEMS.length}・再收集 ${offeringGoal() - st.offeringBook.length} 種可領收藏福氣`;

  function openShop(opts = {}) {
    dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'shop_open' } }));
    sfx.knock();
    const here = ctx.hall();
    let showAll = false;
    // 第一次只推薦 3 件：這殿神明最愛的、最便宜的入門款、特別款（最貴的那一件）；其他收進「全部供品」
    const picks = () => {
      const out = [], add = (it, why) => { if (it && !out.some((x) => x.it === it)) out.push({ it, why }); };
      const fav = ITEMS.find((x) => x.fav.includes(here)) || ITEMS.find((x) => x.id === 'mian');
      add(fav, '這殿神明最愛');
      add([...ITEMS].sort((a, b) => a.price - b.price).find((x) => !out.some((o) => o.it === x)), '便宜入門');
      add([...ITEMS].sort((a, b) => b.price - a.price).find((x) => !out.some((o) => o.it === x)), '特別款');
      return out;
    };
    const card = (it, why) => {
      const favs = it.fav.map((h) => ctx.godName(h)).filter(Boolean);
      const own = pantry.count(it.id), poor = wallet.balance() < it.price;
      return `<div class="shop-item${it.fav.includes(here) ? ' here' : ''}">
        ${why ? `<span class="shop-fav">${why}</span>` : favs.length ? `<span class="shop-fav">${favs.join('・')}最愛</span>` : ''}
        <img src="${it.img}" alt="" loading="lazy"><b>${it.name}</b><small>${favs.length ? (curLang === 'en' ? `Give to ${favs.map((g) => tr(g)).join(', ')} · ` : `送給${favs.join('、')}・`) : ''}<span>${it.mean}</span></small>
        ${RESP[it.id] && favs.length ? `<small class="shop-resp">回應：「${RESP[it.id]}」</small>` : ''}
        <button type="button" class="shop-buy" data-buy="${it.id}" ${poor ? 'disabled' : ''} aria-label="用 ${it.price} 福氣幣買${it.name}"><i class="fu-coin" aria-hidden="true">福</i>${it.price}</button>
        ${own ? `<span class="shop-own">有 ${own}</span>` : ''}</div>`;
    };
    const draw = () => {
      const rec = picks();
      // 這殿神明最愛的排最前面
      const rest = [...ITEMS].filter((x) => !rec.some((r) => r.it === x)).sort((a, b) => (b.fav.includes(here) ? 1 : 0) - (a.fav.includes(here) ? 1 : 0));
      return `<div class="shop-head"><span class="shop-bal"><i class="fu-coin" aria-hidden="true">福</i><b>${wallet.balance()}</b> 福氣幣<button type="button" class="shop-log-btn" id="shopLog">明細</button></span><span class="shop-bag">供品籃 ${pantry.total()} 樣</span></div>
        <p class="shop-tip"><b>供品圖鑑</b><span>・</span><span>${offeringHint()}</span></p>
        <p class="shop-tip">買好的供品放在供品籃，進殿點<b>供品</b>擺上桌，擺給祂最愛的，神明會回禮。</p>
        <h4 class="shop-sec">今天推薦</h4>
        <div class="shop-grid">${rec.map((r) => card(r.it, r.why)).join('')}</div>
        <button type="button" class="btn shop-all-btn" id="shopAll" aria-expanded="${showAll}">${showAll ? '收起全部供品' : `看全部供品（${rest.length} 種）`}</button>
        ${showAll ? `<div class="shop-grid">${rest.map((it) => card(it)).join('')}</div>` : ''}
        ${opts.back ? '<button type="button" class="btn" id="shopBack">買好了，去擺供品</button>' : ''}`;
    };
    const body = openSheet('廟口供品店', `<div class="shop">${draw()}</div>`);
    const root = body.querySelector('.shop');
    root.addEventListener('click', (e) => {
      if (e.target.closest('#shopLog')) { const h = wallet.history(), t = (ts) => { const d = new Date(ts); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
        root.innerHTML = `<p class="shop-tip"><b>福氣幣明細</b>（最近 ${h.length} 筆）</p>${h.length ? `<ul class="shop-log">${h.map(([ts, d, why]) => `<li><span>${t(ts)}　${String(why).replace(/[<>&]/g, '')}</span><b class="${d < 0 ? 'neg' : ''}">${d > 0 ? '+' : '−'}${Math.abs(d)}</b></li>`).join('')}</ul>` : '<p class="hint">還沒有紀錄，之後每一筆增減都會記在這裡。</p>'}<button type="button" class="btn" id="shopLogBack">回供品店</button>`; return; }
      if (e.target.closest('#shopLogBack')) { root.innerHTML = draw(); return; }
      if (e.target.closest('#shopAll')) { showAll = !showAll; root.innerHTML = draw(); return; }
      if (e.target.closest('#shopBack')) { ctx.closeSheet(); opts.back(); return; }
      const b = e.target.closest('[data-buy]'); if (!b) return;
      const it = itemById(b.dataset.buy);
      if (!wallet.spend(it.price, `買${it.name}`)) return;
      dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'shop_buy', data: { id: it.id } } }));
      const firstOffering = !st.offeringBook.includes(it.id);
      if (firstOffering) st.offeringBook.push(it.id);
      pantry.add(it.id); sfx.pop(); sfx.buzz(10);
      if (firstOffering && OFFER_GOALS.includes(st.offeringBook.length)) {
        const reward = st.offeringBook.length === 5 ? 50 : st.offeringBook.length === 10 ? 100 : 200;
        wallet.earn(reward, `供品圖鑑 ${st.offeringBook.length} 種`);
        say(`供品圖鑑收錄${it.name}！已集滿 ${st.offeringBook.length} 種，收藏福氣 +${reward}。`, 'temple');
      }
      ctx.save();
      const top = body.scrollTop; root.innerHTML = draw(); body.scrollTop = top;
      if (!firstOffering || !OFFER_GOALS.includes(st.offeringBook.length)) say(`買了一份${it.name}（${it.mean}），放進供品籃了。${it.fav.length ? `${it.fav.map((h) => ctx.godName(h)).join('、')}最愛這個。` : ''}`, 'temple');
      ctx.onChange && ctx.onChange();
    });
    say(opts.line || '廟口供品店開門囉！老闆娘說：「要拜哪位神明？挑祂愛吃的，心意最到。」', 'temple');
  }
  return { openShop };
}
