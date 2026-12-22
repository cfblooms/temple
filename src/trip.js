// 虎爺去旅行（12-22 回訪新點子 N2 A＋B＋C）
//   傍晚 5 點後可以送虎爺出門（一天一次），挑一樣行李（B）。虎爺不在的這段時間，供桌下只剩一張小紙條。
//   明天你來的時候虎爺回來了，帶回一張明信片（A：海外參訪的城市場景＋虎爺自拍），還有一篇旅行日記（C）。
//   明信片收進「明信片冊」。
// 存檔：state.trip = { away: { day, city, bag } | null, cards: [{ day, city, bag }] }
import { wallet } from './wallet.js';
import { STATIONS } from './overseas.js';

const IMG = import.meta.glob('./assets/trip/*.webp', { eager: true, import: 'default' });
const OV = import.meta.glob('./assets/overseas/scene-*.webp', { eager: true, import: 'default' });
const img = (k) => IMG[`./assets/trip/${k}.webp`] || '';
const scene = (id) => OV[`./assets/overseas/scene-${id}.webp`] || '';

export const BAGS = [
  { id: 'snack', name: '小魚乾', diary: '肚子餓的時候拿出小魚乾，旁邊的小朋友也想吃，就分了一半給他。', fu: 15 },
  { id: 'umbrella', name: '小雨傘', diary: '下午突然下大雨，大家都在躲雨，只有我撐著小雨傘慢慢逛。', fu: 15 },
  { id: 'camera', name: '小相機', diary: '拍了好多照片，最喜歡的那張寄給你了。', fu: 15 },
];
const SEE = {
  singapore: '在海邊看到一隻會噴水的獅子，牠的尾巴是魚！', malaysia: '走在海上的木橋上，每一戶人家門口都有拜拜的小桌子。', thailand: '坐了一台三個輪子的車，司機開得好快，我的鬍鬚都飛起來了。',
  hoian: '晚上河上漂滿了小蓮花燈，我也放了一盞，替你許了願。', nagasaki: '過了一座像眼鏡的石橋，橋下的魚游來游去。', macau: '石子路一波一波的，像海浪，我跳著走了一整條街。',
  yokohama: '中華街的肉包好大一顆，比我的臉還大。', manila: '街上的車子都畫得好漂亮，叭叭叭的很熱鬧。', okinawa: '屋頂上的石獅爺跟我打招呼，我們算是遠房親戚吧。', sf: '坐了一台叮叮噹噹的纜車，上坡的時候我抓得好緊。',
};
const OUT_HOUR = 17;

export function createTrip({ state, save, dayKey, openSheet, closeSheet, esc, toast, sfx, burst, track, onChange }) {
  const t = () => state.trip || (state.trip = { away: null, cards: [] });
  const away = () => { const a = t().away; return a && a.day === dayKey() ? a : null; };
  const canSend = () => !t().away && new Date().getHours() >= OUT_HOUR && t().sent !== dayKey();
  const back = () => { const a = t().away; return a && a.day !== dayKey() ? a : null; };
  const line = () => (away() ? '虎爺出門旅行了，明天回來帶明信片' : back() ? '虎爺回來了，帶了明信片！' : new Date().getHours() >= OUT_HOUR ? (t().sent === dayKey() ? '今天已經出門過了，明天傍晚再去' : '傍晚了，可以送虎爺出門旅行') : `傍晚 ${OUT_HOUR} 點後可以送虎爺出門（已收 ${t().cards.length} 張明信片）`);
  const stationOf = (id) => STATIONS.find((s) => s.id === id) || STATIONS[0];

  function send() {
    const body = openSheet('虎爺去旅行', `
      <div class="tr-hero"><img src="${img('go')}" alt=""></div>
      <p class="hb-say">虎爺：「今晚想出去走走，明天回來給你帶明信片！幫我挑一樣行李好不好？」</p>
      <div class="tr-bags">${BAGS.map((b) => `<button type="button" class="hb-opt" data-bag="${b.id}">${esc(b.name)}</button>`).join('')}</div>
      <p class="hint">虎爺出門的時候，供桌下會空著；明天你一來，牠就回來了。</p>`);
    body.querySelectorAll('[data-bag]').forEach((b) => b.addEventListener('click', () => {
      const pool = STATIONS.filter((s) => (state.overseas?.visits || 0) >= s.unlock);
      const city = (pool[Math.floor(Math.random() * pool.length)] || STATIONS[0]).id;
      t().away = { day: dayKey(), city, bag: b.dataset.bag }; t().sent = dayKey(); save();
      sfx?.chime?.(); track?.('trip_send', { bag: b.dataset.bag });
      body.innerHTML = `<div class="tr-hero"><img src="${img('plane')}" alt=""></div><p class="hb-say">虎爺坐上飛機了！要去哪裡呢？明天就知道。</p><div class="row"><button type="button" class="btn gold" id="trOk">揮手再見</button></div>`;
      body.querySelector('#trOk').addEventListener('click', () => closeSheet());
      onChange?.();
    }));
  }

  function postcard(c, fresh) {
    const s = stationOf(c.city), bag = BAGS.find((b) => b.id === c.bag) || BAGS[0];
    const body = openSheet(fresh ? '虎爺回來了！' : `明信片・${s.city}`, `
      ${fresh ? `<div class="tr-hero small"><img src="${img('card')}" alt=""></div>` : ''}
      <div class="pc"><div class="pc-pic"><img src="${scene(c.city)}" alt="${esc(s.city)}"><img class="pc-me" src="${img('selfie')}" alt=""><span class="ov-tag"><b>${esc(s.city)}</b><small>${s.en}</small></span></div>
        <div class="pc-back"><p>給最喜歡的你：</p><p>${esc(SEE[c.city] || '')}${esc(bag.diary)}</p><p class="pc-sign">虎爺　${c.day.slice(5).replace('-', '/')}</p></div></div>
      <div class="row">${fresh ? '<button type="button" class="btn gold" id="trBook">收進明信片冊</button>' : '<button type="button" class="btn ghost" id="trBook">回明信片冊</button>'}</div>`);
    body.querySelector('#trBook').addEventListener('click', () => book());
  }

  // 回來：今天第一次打開時
  function boot() {
    const a = back(); if (!a) return;
    t().cards.unshift({ day: a.day, city: a.city, bag: a.bag }); if (t().cards.length > 60) t().cards.length = 60;
    t().away = null; save();
    const bag = BAGS.find((b) => b.id === a.bag) || BAGS[0];
    wallet.earn(bag.fu, '虎爺旅行回來');
    track?.('trip_back', { city: a.city });
    onChange?.();
    setTimeout(() => { burst?.('heart', 140, 430, 8); postcard(t().cards[0], true); }, 3200);
  }

  function book() {
    const cs = t().cards;
    const body = openSheet(`明信片冊（${cs.length} 張）`, cs.length
      ? `<div class="pc-book">${cs.map((c, i) => `<button type="button" class="pc-mini" data-i="${i}"><img src="${scene(c.city)}" alt=""><span>${esc(stationOf(c.city).city)}<small>${c.day.slice(5).replace('-', '/')}</small></span></button>`).join('')}</div>`
      : `<div class="tr-hero small"><img src="${img('bye')}" alt=""></div><p class="hint">還沒有明信片。傍晚 ${OUT_HOUR} 點後送虎爺出門，明天就會寄一張回來。</p>`);
    body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => postcard(cs[+b.dataset.i], false)));
  }
  function open() { if (canSend()) send(); else if (away()) { openSheet('虎爺去旅行', `<div class="tr-hero"><img src="${img('plane')}" alt=""></div><p class="hb-say">虎爺正在外地玩，去哪裡是秘密，明天你來的時候就知道了。</p>`); } else book(); }
  return { open, boot, line, away: () => !!away(), hot: () => canSend(), book, gift: img('gift') };
}
