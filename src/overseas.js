// 海外參訪（12-22 改成搭飛機、10 站）：每天選一站「飛過去」留一句平安祝福，拿登機證、在護照蓋章。
//   每站第 5 次參訪送一件當地紀念品；10 站都蓋到，蓋「環遊完成」大印並送虎爺行李箱。
//   場景圖右上角有地名牌（中文＋英文），不認得景物的人也知道是哪裡。
//   這些都是虛構的參訪點，不是真實的合作廟宇。
// 存檔：state.overseas = { visits, stamps: [id], last: dayKey, station, per: { id: 次數 }, gifts: [id], world: dayKey }
import { wallet } from './wallet.js';

const IMG = import.meta.glob('./assets/overseas/*.webp', { eager: true, import: 'default' });
const img = (k) => IMG[`./assets/overseas/${k}.webp`] || '';

export const MAP_ICON = img('map-icon');
export const STATIONS = [
  { id: 'singapore', city: '新加坡', en: 'SINGAPORE', code: 'SIN', unlock: 0, hours: '4 小時半', title: '平安落地', story: '南洋老街的騎樓下，離家工作的人在節日時，仍會替家人點一盞燈。', line: '願想念的人，都平安落地。', gift: '花磚奶茶杯' },
  { id: 'malaysia', city: '檳城', en: 'PENANG', code: 'PEN', unlock: 2, hours: '4 小時半', title: '同桌吃飯', story: '海上的姓氏橋，一整排高腳木屋住著同一個姓的人家，橋頭的神壇香火一直沒斷過。', line: '人在遠方，心還是可以一起吃飯。', gift: '娘惹珠繡鞋' },
  { id: 'thailand', city: '曼谷', en: 'BANGKOK', code: 'BKK', unlock: 4, hours: '3 小時半', title: '遠行平安', story: '唐人街的燈一盞一盞亮起來，旅人把平安符掛在行李上，帶著家鄉的祝福去新的城市。', line: '走得再遠，也有一盞燈替你留著。', gift: '茉莉花環平安符' },
  { id: 'hoian', city: '會安', en: 'HOI AN', code: 'DAD', unlock: 7, hours: '3 小時', title: '燈河許願', story: '老城的河上漂滿紙蓮花燈，福建會館裡拜的也是天上聖母。', line: '把心願放進河裡，讓它慢慢漂到想去的地方。', gift: '絲綢小燈籠' },
  { id: 'nagasaki', city: '長崎', en: 'NAGASAKI', code: 'NGS', unlock: 10, hours: '2 小時', title: '燈會團圓', story: '幾百年前，福建人在港邊落腳，蓋了拜媽祖的天后堂。過年時，整座城掛滿燈籠。', line: '燈亮起來的地方，就是可以回去的地方。', gift: '白瓷小鈴鐺' },
  { id: 'macau', city: '澳門', en: 'MACAU', code: 'MFM', unlock: 14, hours: '1 小時半', title: '媽閣平安', story: '這座城的名字，聽說就是從海邊的媽祖廟來的。波浪石子路一路通到廟口。', line: '名字裡有媽祖的地方，走到哪都有人保佑。', gift: '杏仁餅' },
  { id: 'yokohama', city: '橫濱', en: 'YOKOHAMA', code: 'HND', unlock: 18, hours: '3 小時', title: '中華街燈火', story: '中華街的燈籠下，有媽祖廟也有關帝廟。肉包的蒸氣和香煙一起往上飄。', line: '在別人的城市，也能找到熟悉的香味。', gift: '肉包小蒸籠' },
  { id: 'manila', city: '馬尼拉', en: 'MANILA', code: 'MNL', unlock: 23, hours: '2 小時', title: '老街相守', story: '全世界最老的中華街，石頭拱廊旁邊就是紅燈籠，彩繪吉普尼叭叭地開過去。', line: '不一樣的人住在同一條街，也能互相照應。', gift: '吉普尼小車' },
  { id: 'okinawa', city: '沖繩', en: 'OKINAWA', code: 'OKA', unlock: 28, hours: '1 小時半', title: '石獅守家', story: '紅瓦屋頂上蹲著石獅爺，替每一戶人家顧門。很久以前，福建人也在這裡蓋了天妃宮。', line: '願每一個家，都有人替你守著。', gift: '石獅爺擺飾' },
  { id: 'sf', city: '舊金山', en: 'SAN FRANCISCO', code: 'SFO', unlock: 34, hours: '12 小時', title: '越洋祝福', story: '坡道上的唐人街，有一間一百多年前就開的天后廟。叮叮噹噹的纜車從門口經過。', line: '隔著一整個太平洋，祝福也送得到。', gift: '幸運餅乾' },
];
const GIFT_AT = 5, VISIT_FU = 8, GIFT_FU = 30, WORLD_FU = 300;
// 護照內頁每頁 3 格（左右兩頁共 6 格）：圓心位置（佔內頁寬高的比例）
const SLOTS = [[.159, .397], [.365, .397], [.262, .685], [.631, .397], [.839, .397], [.738, .685]];

export function createOverseas({ state, save, dayKey, openSheet, esc, sfx, say, toast, track, decor }) {
  const o = () => {
    const x = state.overseas || (state.overseas = { visits: 0, stamps: [], last: '', station: 'singapore' });
    x.per ||= {}; x.gifts ||= [];
    return x;
  };
  const canVisit = (s) => o().visits >= s.unlock;
  const stationOf = (id) => STATIONS.find((s) => s.id === id) || STATIONS[0];
  const pass = (s, n) => {
    const d = new Date(), seat = `${(n * 7) % 40 + 3}${'ABCDEFGHJK'[n % 10]}`;
    return `<div class="bp"><div class="bp-main"><small>登機證 BOARDING PASS</small>
      <div class="bp-route"><b>TPE</b><span>台北</span><i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M2 13l3-1 4 2 4-9 3-1-2 10 5 3 1 2-6-2-4 5-2 0 1-5-5-2z" fill="currentColor"/></svg></i><b>${s.code}</b><span>${esc(s.city)}</span></div>
      <div class="bp-row"><span>旅客<b>${esc(state.name || '香客')}</b></span><span>日期<b>${d.getMonth() + 1}/${d.getDate()}</b></span><span>座位<b>${seat}</b></span><span>飛行<b>${s.hours}</b></span></div></div>
      <div class="bp-stub"><small>第</small><b>${n}</b><small>次參訪</small></div></div>`;
  };

  function open(fresh) {
    const x = o(), s = stationOf(x.station), today = dayKey(), done = x.last === today;
    const body = openSheet('海外參訪', `
      <div class="ov-scene"><img src="${img('scene-' + s.id)}" alt="${esc(s.city)}的香火驛站"><span class="ov-tag"><b>${esc(s.city)}</b><small>${s.en}</small></span>${x.stamps.includes(s.id) ? `<img class="ov-stamp${fresh ? ' slam' : ''}" src="${img('stamp-' + s.id)}" alt="">` : ''}</div>
      <p class="ov-story">${esc(s.story)}</p>
      ${fresh ? pass(s, x.visits) : ''}
      <div class="ov-chips">${STATIONS.map((t) => `<button type="button" class="chip${t.id === s.id ? ' on' : ''}${x.stamps.includes(t.id) ? ' got' : ''}" data-st="${t.id}" ${canVisit(t) ? '' : 'disabled'}>${canVisit(t) ? esc(t.city) : `${esc(t.city)}・參訪 ${t.unlock} 次開航`}</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn gold" id="ovFly" ${done ? 'disabled' : ''}>${done ? '今天已經飛過了，明天再出發' : `搭飛機去${esc(s.city)}留一句平安`}</button><button type="button" class="btn ghost" id="ovPass">參訪護照（${x.stamps.length}／${STATIONS.length}）</button></div>
      <p class="hint">在${esc(s.city)}參訪 ${GIFT_AT} 次送一件「${esc(s.gift)}」（已來 ${x.per[s.id] || 0} 次）。累計參訪 ${x.visits} 次。這些都是虛構的參訪點，不是真實的合作廟宇，也不代表已經替你完成真實點燈或捐款。</p>`);
    body.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { x.station = b.dataset.st; save(); sfx?.knock?.(); open(); }));
    body.querySelector('#ovPass').addEventListener('click', () => passport());
    body.querySelector('#ovFly').addEventListener('click', () => fly(s));
  }

  function fly(s) {
    const x = o(); if (x.last === dayKey()) return;
    x.last = dayKey(); x.visits++; x.per[s.id] = (x.per[s.id] || 0) + 1;
    const first = !x.stamps.includes(s.id); if (first) x.stamps.push(s.id);
    wallet.earn(VISIT_FU, '海外參訪平安祝福', 180, 300); sfx?.chime?.(); try { navigator.vibrate?.(18); } catch { /* 沒震動也沒關係 */ }
    const msgs = [];
    if (x.per[s.id] === GIFT_AT && !x.gifts.includes(s.id)) { x.gifts.push(s.id); wallet.earn(GIFT_FU, `${s.city}紀念品`); msgs.push(`在${s.city}參訪滿 ${GIFT_AT} 次，帶回一件「${s.gift}」，福氣幣 +${GIFT_FU}`); }
    if (x.stamps.length === STATIONS.length && !x.world) {
      x.world = dayKey(); wallet.earn(WORLD_FU, '環遊完成');
      if (!x.gifts.includes('suitcase')) x.gifts.push('suitcase');
      msgs.push(`10 站都蓋到了！護照蓋上「環遊完成」大印，送你虎爺行李箱，福氣幣 +${WORLD_FU}`);
    }
    const next = STATIONS.find((t) => t.unlock === x.visits);
    if (next) msgs.push(`新航線開航：${next.city}`);
    save(); track?.('overseas_visit', { s: s.id, n: x.visits });
    say(`你搭飛機到${s.city}，替遠方的人留下一句平安。${first ? `「${s.title}」印章蓋進護照了。` : ''}${s.line}`, 'temple');
    open(true);
    if (msgs.length) setTimeout(() => toast?.(msgs.map((m) => esc(m)).join('<br>')), 1400);
  }

  function passport(page = -1) {
    const x = o();
    if (page < 0) {
      const body = openSheet('參訪護照', `<button type="button" class="pp-cover" id="ppOpen" aria-label="打開護照"><img src="${img('cover')}" alt=""><span class="pp-t1">海外參訪護照</span><span class="pp-t2">${esc(state.name || '香客')}・${x.stamps.length}／${STATIONS.length}</span></button><p class="hint">點護照打開。</p>`);
      body.querySelector('#ppOpen').addEventListener('click', () => { sfx?.knock?.(); passport(0); });
      return;
    }
    const all = [...STATIONS.map((s) => s.id), 'world'], spreads = Math.ceil(all.length / 6), ids = all.slice(page * 6, page * 6 + 6);
    const got = (id) => (id === 'world' ? !!x.world : x.stamps.includes(id));
    const name = (id) => (id === 'world' ? '環遊完成' : stationOf(id).city);
    const gifts = [...STATIONS.filter((s) => x.gifts.includes(s.id)).map((s) => [s.id, s.gift]), ...(x.gifts.includes('suitcase') ? [['suitcase', '虎爺行李箱']] : [])];
    const body = openSheet(`參訪護照・第 ${page + 1}／${spreads} 頁`, `
      <div class="pp-page"><img src="${img('page')}" alt="">${ids.map((id, i) => `<div class="pp-slot${got(id) ? ' on' : ''}${id === 'world' ? ' big' : ''}" style="left:${SLOTS[i][0] * 100}%;top:${SLOTS[i][1] * 100}%">${got(id) ? `<img src="${img('stamp-' + id)}" alt="">` : ''}<small>${esc(name(id))}</small></div>`).join('')}</div>
      <div class="row">${page > 0 ? '<button type="button" class="btn ghost" data-pg="-1">上一頁</button>' : ''}${page < spreads - 1 ? '<button type="button" class="btn ghost" data-pg="1">下一頁</button>' : ''}</div>
      <h3 class="quest-h">帶回來的紀念品（${gifts.length}／${STATIONS.length + 1}）</h3>
      ${gifts.length ? `<div class="pp-gifts">${gifts.map(([id, n]) => `<figure>${img('gift-' + id) ? `<img src="${img('gift-' + id)}" alt="">` : `<img class="ph" src="${img('stamp-' + id) || img('stamp-world')}" alt="">`}<figcaption>${esc(n)}</figcaption></figure>`).join('')}</div>` : `<p class="hint">同一站參訪 ${GIFT_AT} 次，就會帶回當地的紀念品。</p>`}`);
    body.querySelectorAll('[data-pg]').forEach((b) => b.addEventListener('click', () => { sfx?.knock?.(); passport(page + +b.dataset.pg); }));
  }
  return { open, passport, icon: img('map-icon') };
}
