// 廟宇擺飾：桌巾（地毯）、燈籠、盆栽、虎爺服裝。買了或升級拿到之後永久擺在殿裡。
// 存檔：state.decor = { own: [id...], on: { rug, lantern, plant, tiger } }
import { wallet } from './wallet.js';

const A = import.meta.glob('./assets/{decor,tiger}/*.webp', { eager: true, import: 'default' });
const img = (dir, n) => A[`./assets/${dir}/${n}.webp`];

export const DECOR = [
  { id: 'rug-peony', slot: 'rug', name: '牡丹桌巾', price: 400, img: img('decor', 'rug-peony') },
  { id: 'rug-cloud', slot: 'rug', name: '祥雲桌巾', price: 500, img: img('decor', 'rug-cloud') },
  { id: 'rug-lotus', slot: 'rug', name: '蓮花桌巾', price: 600, img: img('decor', 'rug-lotus') },
  { id: 'rug-dragon', slot: 'rug', name: '雲龍桌巾', price: 900, img: img('decor', 'rug-dragon') },
  { id: 'lantern-red', slot: 'lantern', name: '紅燈籠', price: 200, img: img('decor', 'lantern-red') },
  { id: 'lantern-string', slot: 'lantern', name: '燈籠串', price: 350, img: img('decor', 'lantern-string') },
  { id: 'lantern-lotus', slot: 'lantern', name: '蓮花燈', price: 500, img: img('decor', 'lantern-lotus') },
  { id: 'lantern-gold', slot: 'lantern', name: '金燈籠', price: 800, img: img('decor', 'lantern-gold') },
  { id: 'plant-money', slot: 'plant', name: '發財樹', price: 300, img: img('decor', 'plant-money') },
  { id: 'plant-kumquat', slot: 'plant', name: '金橘盆栽', price: 350, img: img('decor', 'plant-kumquat') },
  { id: 'plant-orchid', slot: 'plant', name: '蘭花', price: 500, img: img('decor', 'plant-orchid') },
  { id: 'plant-pine', slot: 'plant', name: '迎客松', price: 700, img: img('decor', 'plant-pine') },
  { id: 'tiger-hat', slot: 'tiger', name: '虎爺小帽', price: 700, img: img('tiger', 'hat') },
  { id: 'tiger-flower', slot: 'tiger', name: '虎爺花環', price: 1000, img: img('tiger', 'flower') },
  { id: 'tiger-cape', slot: 'tiger', name: '虎爺披風', price: 1200, img: img('tiger', 'cape') },
  { id: 'tiger-robe', slot: 'tiger', name: '虎爺長袍', price: 1500, img: img('tiger', 'robe') },
];
export const SLOT_NAME = { rug: '桌巾', lantern: '燈籠', plant: '盆栽', tiger: '虎爺服裝' };
const byId = (id) => DECOR.find((d) => d.id === id);
// 升級、集滿籤冊送的擺飾，照這個順序發（先便宜的）
const GIFT_ORDER = ['plant-money', 'lantern-red', 'rug-peony', 'plant-kumquat', 'lantern-string', 'rug-cloud', 'plant-orchid', 'lantern-lotus', 'rug-lotus', 'plant-pine', 'lantern-gold', 'rug-dragon'];

export function createDecor({ state, save, openSheet, say, sfx, esc, svg, getBase }) {
  const d = () => (state.decor ||= { own: [], on: {} });
  const owns = (id) => d().own.includes(id);
  const grant = (id) => { if (!owns(id)) { d().own.push(id); if (!d().on[byId(id).slot]) d().on[byId(id).slot] = id; save(); } };
  // 送一件還沒有的擺飾，沒得送就給福氣幣；回傳送出的東西名稱
  function gift(why) {
    const id = GIFT_ORDER.find((x) => !owns(x));
    if (id) { grant(id); paint(); return byId(id).name; }
    wallet.earn(150, why); return '福氣幣 150';
  }
  const R = (id, x, y, w, h, extra = '') => `<image href="${byId(id).img}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" ${extra}/>`;
  function paint() {
    const g = svg().querySelector('#decorG'); if (!g) return;
    const on = d().on, dy = getBase() - 536;
    let h = '';
    if (on.rug && owns(on.rug)) h += `<image href="${byId(on.rug).img}" x="72" y="${512 + dy}" width="220" height="70" preserveAspectRatio="none" opacity=".96"/>`;
    if (on.plant && owns(on.plant)) h += R(on.plant, 4, 438 + dy, 66, 80) + `<g transform="translate(360 0) scale(-1 1)">${R(on.plant, 4, 436 + dy, 66, 80)}</g>`;
    if (on.lantern && owns(on.lantern)) h += R(on.lantern, 10, 96, 44, 62) + `<g transform="translate(360 0) scale(-1 1)">${R(on.lantern, 10, 96, 44, 62)}</g>`;
    g.innerHTML = h;
    // 虎爺服裝：換成穿衣服的整隻虎爺
    const o = svg().querySelector('#catOutfit'), eyes = ['#catEyesOpen', '#catEyesClosed'].map((s) => svg().querySelector(s));
    if (!o) return;
    const t = on.tiger && owns(on.tiger) ? byId(on.tiger) : null;
    if (t) { o.setAttribute('href', t.img); o.style.display = ''; eyes.forEach((e) => (e.style.visibility = 'hidden')); }
    else { o.style.display = 'none'; eyes.forEach((e) => (e.style.visibility = '')); }
  }
  function open() {
    dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'decor_open' } }));
    const body = openSheet('廟宇擺飾', '');
    const draw = () => {
      body.innerHTML = `<p class="hint">買了的擺飾會永遠擺在每一座殿裡。香火升級、集滿籤詩冊也會送擺飾。每一種位置同時擺一件。</p>
        <div class="shop-head"><span class="shop-bal"><i class="fu-coin" aria-hidden="true">福</i><b>${wallet.balance()}</b> 福氣幣</span></div>
        ${Object.entries(SLOT_NAME).map(([slot, nm]) => `<h3 class="quest-h">${nm}</h3><div class="shop-grid dc-grid">${DECOR.filter((x) => x.slot === slot).map((x) => {
          const own = owns(x.id), on = d().on[slot] === x.id;
          return `<div class="shop-item${on ? ' here' : ''}"><img src="${x.img}" alt="" loading="lazy"><b>${esc(x.name)}</b>
            ${own ? `<button type="button" class="shop-buy dc-btn" data-put="${x.id}">${on ? '收起' : '擺上'}</button>` : `<button type="button" class="shop-buy" data-buy="${x.id}" ${wallet.balance() < x.price ? 'disabled' : ''}><i class="fu-coin" aria-hidden="true">福</i>${x.price}</button>`}</div>`;
        }).join('')}</div>`).join('')}`;
    };
    draw();
    body.addEventListener('click', (e) => {
      const buy = e.target.closest('[data-buy]'), put = e.target.closest('[data-put]');
      const top = body.scrollTop;
      if (buy) { const x = byId(buy.dataset.buy); if (!wallet.spend(x.price, `買${x.name}`)) return; dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'decor_buy', data: { id: x.id } } })); grant(x.id); d().on[x.slot] = x.id; save(); sfx.chime(); say(`${x.name}擺好了，每一座殿都看得到。`, 'temple'); }
      else if (put) { const x = byId(put.dataset.put); d().on[x.slot] = d().on[x.slot] === x.id ? '' : x.id; save(); sfx.pop(); }
      else return;
      paint(); draw(); body.scrollTop = top;
    });
  }
  // 分享圖用：目前擺著的桌巾、燈籠、盆栽圖片
  const shareList = () => Object.fromEntries(['rug', 'plant', 'lantern'].map((k) => [k, d().on[k] && owns(d().on[k]) ? byId(d().on[k]).img : '']).filter(([, v]) => v));
  return { open, paint, gift, owns, grant, shareList };
}
