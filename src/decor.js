// 廟宇擺飾：桌巾（地毯）、燈籠、盆栽、虎爺服裝。買了或升級拿到之後永久擺在殿裡。
// 存檔：state.decor = { own: [id...], on: { rug, lantern, plant, tiger, fg, frame } }
// support: true＝支持者款（月禮包、季節前景、籤詩卡邊框），只能用真錢買；綠界還沒接好前顯示「即將推出」，福氣幣買不到。
import { wallet } from './wallet.js';

const A = import.meta.glob('./assets/{decor,tiger,skin}/*.webp', { eager: true, import: 'default' });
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
  // 支持者款（doc 77：1 月臘梅、2 月新春、3 月櫻花禮包）
  { id: 'lantern-plum', slot: 'lantern', name: '臘梅燈籠', support: '1 月禮包', img: img('decor', 'lantern-plum') },
  { id: 'rug-plum', slot: 'rug', name: '臘梅桌巾', support: '1 月禮包', img: img('decor', 'rug-plum') },
  { id: 'tiger-knit', slot: 'tiger', name: '虎爺毛線帽', support: '1 月禮包', img: img('tiger', 'knit') },
  { id: 'lantern-ingot', slot: 'lantern', name: '元寶燈籠', support: '2 月禮包', img: img('decor', 'lantern-ingot') },
  { id: 'rug-firecracker', slot: 'rug', name: '鞭炮桌巾', support: '2 月禮包', img: img('decor', 'rug-firecracker') },
  { id: 'tiger-lion', slot: 'tiger', name: '虎爺舞獅頭', support: '2 月禮包', img: img('tiger', 'lion') },
  { id: 'lantern-sakura', slot: 'lantern', name: '櫻花燈籠', support: '3 月禮包', img: img('decor', 'lantern-sakura') },
  { id: 'rug-sakura', slot: 'rug', name: '櫻花桌巾', support: '3 月禮包', img: img('decor', 'rug-sakura') },
  { id: 'tiger-sakura', slot: 'tiger', name: '虎爺櫻花冠', support: '3 月禮包', img: img('tiger', 'sakura') },
  { id: 'fg-sakura', slot: 'fg', name: '櫻花廟', support: '季節前景', img: img('skin', 'fg-sakura') },
  { id: 'fg-snow', slot: 'fg', name: '雪夜廟', support: '季節前景', img: img('skin', 'fg-snow') },
  { id: 'fg-qixi', slot: 'fg', name: '七夕銀河', support: '季節前景', img: img('skin', 'fg-qixi') },
  { id: 'frame-dragon', slot: 'frame', name: '金龍框', support: '籤詩卡邊框', img: img('skin', 'frame-dragon') },
  { id: 'frame-cloud', slot: 'frame', name: '祥雲框', support: '籤詩卡邊框', img: img('skin', 'frame-cloud') },
  { id: 'frame-sakura', slot: 'frame', name: '櫻花框', support: '籤詩卡邊框', img: img('skin', 'frame-sakura') },
];
export const SLOT_NAME = { rug: '桌巾', lantern: '燈籠', plant: '盆栽', tiger: '虎爺服裝', fg: '季節前景（支持者款）', frame: '籤詩卡邊框（支持者款）' };
const byId = (id) => DECOR.find((d) => d.id === id);
// 升級、集滿籤冊送的擺飾，照這個順序發（先便宜的）
const GIFT_ORDER = ['plant-money', 'lantern-red', 'rug-peony', 'plant-kumquat', 'lantern-string', 'rug-cloud', 'plant-orchid', 'lantern-lotus', 'rug-lotus', 'plant-pine', 'lantern-gold', 'rug-dragon'];

export function createDecor({ state, save, openSheet, say, sfx, esc, svg, getBase, getHall, hideOutfit, leftOnly }) {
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
    if (on.plant && owns(on.plant)) {
      // 盆栽站在地上：正殿地上有籤筒、磬，往後（上）挪一點站在柱腳前，其他殿維持原位；腳下加一圈接地影子，不再像飄著
      const mainHall = getHall?.() === 'main', py = mainHall ? 406 : 438, pdy = mainHall ? 0 : dy;
      const one = (flip) => { const y = py + pdy - (flip ? 2 : 0), x = flip ? 4 : 4; return `<ellipse cx="${x + 33}" cy="${y + 78}" rx="22" ry="5" fill="#000" opacity=".28"/>` + R(on.plant, x, y, 66, 80); };
      h += one(false) + (leftOnly?.() ? '' : `<g transform="translate(360 0) scale(-1 1)">${one(true)}</g>`);
    }
    if (on.lantern && owns(on.lantern)) h += R(on.lantern, 10, 96, 44, 62) + `<g transform="translate(360 0) scale(-1 1)">${R(on.lantern, 10, 96, 44, 62)}</g>`;
    if (on.fg && owns(on.fg)) h += `<image href="${byId(on.fg).img}" x="0" y="0" width="360" height="640" preserveAspectRatio="xMidYMid slice" opacity=".95"/>`; // 季節前景：中間是空的，只框四周
    g.innerHTML = h;
    // 籤詩卡邊框：所有 .slip 換成這個框（CSS body.slip-framed）
    const fr = on.frame && owns(on.frame) ? byId(on.frame) : null;
    document.body.classList.toggle('slip-framed', !!fr);
    if (fr) document.body.style.setProperty('--slip-frame', `url("${fr.img}")`); else document.body.style.removeProperty('--slip-frame');
    // 虎爺服裝：換成穿衣服的整隻虎爺
    const o = svg().querySelector('#catOutfit'), eyes = ['#catEyesOpen', '#catEyesClosed'].map((s) => svg().querySelector(s));
    if (!o) return;
    const t = on.tiger && owns(on.tiger) && !hideOutfit?.() ? byId(on.tiger) : null; // 大虎爺預設不穿服裝（照顧虎爺面板可以切換）
    if (t) { o.setAttribute('href', t.img); o.style.display = ''; eyes.forEach((e) => (e.style.visibility = 'hidden')); }
    else { o.style.display = 'none'; eyes.forEach((e) => (e.style.visibility = '')); }
  }
  function open() {
    dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'decor_open' } }));
    const body = openSheet('廟宇擺飾', '');
    const draw = () => {
      body.innerHTML = `<p class="hint">買了的擺飾會永遠擺在每一座殿裡。香火升級、集滿籤詩冊也會送擺飾。每一種位置同時擺一件。標「支持者款」的是添香油支持廟方的人專屬，福氣幣買不到，即將推出。</p>
        <div class="shop-head"><span class="shop-bal"><i class="fu-coin" aria-hidden="true">福</i><b>${wallet.balance()}</b> 福氣幣</span></div>
        ${Object.entries(SLOT_NAME).map(([slot, nm]) => `<h3 class="quest-h">${nm}</h3><div class="shop-grid dc-grid">${DECOR.filter((x) => x.slot === slot).map((x) => {
          const own = owns(x.id), on = d().on[slot] === x.id;
          return `<div class="shop-item${on ? ' here' : ''}"><img src="${x.img}" alt="" loading="lazy"><b>${esc(x.name)}</b>
            ${x.support ? `<small class="dc-sup">${esc(x.support)}</small>` : ''}
            ${own ? `<button type="button" class="shop-buy dc-btn" data-put="${x.id}">${on ? '收起' : '擺上'}</button>` : x.support ? '<button type="button" class="shop-buy" disabled>即將推出</button>' : `<button type="button" class="shop-buy" data-buy="${x.id}" ${wallet.balance() < x.price ? 'disabled' : ''}><i class="fu-coin" aria-hidden="true">福</i>${x.price}</button>`}</div>`;
        }).join('')}</div>`).join('')}`;
    };
    draw();
    body.addEventListener('click', (e) => {
      const buy = e.target.closest('[data-buy]'), put = e.target.closest('[data-put]');
      const top = body.scrollTop;
      if (buy) { const x = byId(buy.dataset.buy); if (x.support) return; if (!wallet.spend(x.price, `買${x.name}`)) return; dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'decor_buy', data: { id: x.id } } })); grant(x.id); d().on[x.slot] = x.id; save(); sfx.chime(); say(`${x.name}擺好了，每一座殿都看得到。`, 'temple'); }
      else if (put) { const x = byId(put.dataset.put); d().on[x.slot] = d().on[x.slot] === x.id ? '' : x.id; save(); sfx.pop(); }
      else return;
      paint(); draw(); body.scrollTop = top;
    });
  }
  // 分享圖用：目前擺著的桌巾、燈籠、盆栽圖片
  const shareList = () => Object.fromEntries(['rug', 'plant', 'lantern'].map((k) => [k, d().on[k] && owns(d().on[k]) ? byId(d().on[k]).img : '']).filter(([, v]) => v));
  return { open, paint, gift, owns, grant, shareList };
}
