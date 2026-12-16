// 廟口流水席辦桌：拜拜完的平安宴。一張紅圓桌坐五個人（你＋四位香客，每位只露出一顆大頭），總舖師從出菜口一道一道出菜，
// 你把菜端上桌（每道都有好彩頭），冷盤先上、甜湯最後；吃完舉杯「乾杯」，再把剩菜打包回家（菜尾），
// 隔天回來就多一道「菜尾湯」。每天一桌，十二道菜慢慢收集成菜單。
// 場景 360 × 645；SVG 裡的 id 都加 bz 前綴。
import { maybeMini } from './mini/index.js';
import { makeCarrier } from './carry.js';
import { wallet } from './wallet.js';
import { reduce, sleep, tween, pick, daily, yesterdayKey, onSwipe } from './stall.js';
import bgUrl from './assets/bz/bg.webp';
import tableUrl from './assets/bz/table.webp';
import chefUrl from './assets/bz/chef.webp';
import bagUrl from './assets/bz/bag.webp';
import cupUrl from './assets/bz/cup.webp';
const DISH_IMG = import.meta.glob('./assets/bz/*.webp', { eager: true, import: 'default' });
const DISH_AR = {cold: 0.561, geng: 0.75, crab: 0.558, fotiao: 0.742, chicken: 0.586, fish: 0.497, kong: 0.547, bihun: 0.564, roll: 0.572, mianxian: 0.672, tangyuan: 0.5, fruit: 0.567, caiwei: 0.697}; // 高 / 寬

// kind 決定暫代美術怎麼畫；c 是主色
export const DISHES = [
  { id: 'cold', name: '五福拼盤', luck: '五福臨門', kind: 'cold', first: true },
  { id: 'geng', name: '海鮮羹', luck: '料多福也多', kind: 'soup', c: '#C98A4A' },
  { id: 'crab', name: '紅蟳米糕', luck: '鴻運當頭', kind: 'crab' },
  { id: 'fotiao', name: '佛跳牆', luck: '福氣滿堂', kind: 'jar' },
  { id: 'chicken', name: '白斬雞', luck: '吃雞起家', kind: 'chicken' },
  { id: 'fish', name: '清蒸魚', luck: '年年有餘', kind: 'fish', note: '魚不能翻面，要從上面一層吃完再挑骨頭。' },
  { id: 'kong', name: '筍絲焢肉', luck: '節節高升', kind: 'pork' },
  { id: 'bihun', name: '炒米粉', luck: '長長久久', kind: 'noodle', c: '#E8C88A' },
  { id: 'roll', name: '炸蝦捲', luck: '金條滿桌', kind: 'roll' },
  { id: 'mianxian', name: '豬腳麵線', luck: '去霉添壽', kind: 'noodle', c: '#F3E2C0', pork: true },
  { id: 'tangyuan', name: '花生粉炸湯圓', luck: '圓圓滿滿', kind: 'fried', last: true },
  { id: 'fruit', name: '水果拼盤', luck: '甜甜蜜蜜', kind: 'fruit', last: true },
];
const CAIWEI = { id: 'caiwei', name: '菜尾湯', luck: '惜福，隔天更入味', kind: 'soup', c: '#B8783A', bonus: true };
const MAINS = DISHES.filter((d) => !d.first && !d.last);
const CHEER = ['好彩頭！', '讚啦！', '來來來，呷！', '總舖師好手藝！', '香喔～'];
// 五個座位排在圓桌後緣（你坐正中間）：每位是一顆「正面」大頭，下巴以下被桌面擋住＝坐在桌子後面。
// [x, y]：y 是「頭頂往下 40」，說話泡泡、搶菜按鈕都以這點為準。
const RIM = (x) => 372 + 14 * ((x - 180) / 140) ** 2; // 桌面後緣的 y（量自 table.webp 的透明邊；新圓桌是平視，桌面很扁）
const HEAD_D = 62; // 一顆頭的直徑（正面頭像圓框；有去背大頭圖時是圖的寬）
const TUCK = 2; // 頭像下緣塞到桌緣後面多少
const SEATS = [56, 118, 180, 242, 304].map((x) => [x, Math.round(RIM(x) + TUCK - HEAD_D + 40)]);
const DRAW_ORDER = [0, 4, 1, 3, 2]; // 兩邊先畫、中間（你）最後畫，重疊時中間在最上面
const ME_SEAT = 2;
// 同桌香客：上菜時會聊天，還會跟你搶第一口
const CHAT = ['這道我小時候最愛吃！', '阿嬤以前也會煮這個', '總舖師今天手氣很好喔', '先幫我留一塊啦', '吃完這攤再去上香', '這個要配白飯才對味', '我等這道等好久了', '拍照拍照，先不要動！', '今年拜拜大家都平安', '吃飽才有力氣拜拜'];
const GRAB = ['這道我要先夾！', '第一塊是我的！', '筷子準備好！', '讓我來讓我來～'];
const LOSE = ['嘿嘿，我先夾到了！', '手快有，手慢無～', '不好意思我先開動囉'];
const WIN = ['哇你手好快！', '好啦讓你先', '年輕人手腳就是快'];
const SLOTS = [[180, 405], [106, 403], [254, 403], [142, 426], [218, 426], [54, 419], [306, 419], [180, 389]]; // 桌面是 x≈20～340、y≈376～424 的扁橢圓：兩排錯開、每道菜（縮 0.85 後寬 48）彼此分開
const DISH_SC = 0.8;
const TRAY = [306, 610], BAG = [52, 612], CUP = [244, 616];

// 依日期固定的亂數（同一天進來看到同一桌人、同一份菜單）
function seeded(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
function shuffle(a, rnd) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// 菜：有 Gemini 圖就用圖（寬 56，底部對齊盤子底 y=12），沒有就畫向量
const DW = 56;
function dishArt(d) {
  const url = DISH_IMG[`./assets/bz/${d.id}.webp`];
  if (url && DISH_AR[d.id]) { const h = DW * DISH_AR[d.id]; return `<ellipse cx="0" cy="10" rx="26" ry="5" fill="#2A0E06" opacity=".25"/><image href="${url}" x="${-DW / 2}" y="${(12 - h).toFixed(1)}" width="${DW}" height="${h.toFixed(1)}"/>`; }
  const plate = '<ellipse cx="0" cy="2" rx="27" ry="10" fill="#F7F4EE" stroke="#7FA6D8" stroke-width="1.6"/><ellipse cx="0" cy="1" rx="20" ry="6.5" fill="#FFFFFF"/>';
  const bowl = (fill) => `<path d="M-22 -6c0 12 10 18 22 18s22-6 22-18z" fill="#F7F4EE" stroke="#7FA6D8" stroke-width="1.6"/><ellipse cx="0" cy="-6" rx="22" ry="6" fill="${fill}"/>`;
  switch (d.kind) {
    case 'cold': return plate + ['#E8402A', '#F2C14A', '#6BAE5A', '#F7E6DA', '#C8783E'].map((c, i) => { const a = i / 5 * Math.PI * 2; return `<ellipse cx="${(Math.cos(a) * 11).toFixed(1)}" cy="${(Math.sin(a) * 3.6 - 2).toFixed(1)}" rx="7" ry="3.4" fill="${c}"/>`; }).join('') + '<circle cx="0" cy="-3" r="3" fill="#FFF" stroke="#E8402A"/>';
    case 'soup': return bowl(d.c) + '<circle cx="-6" cy="-7" r="2" fill="#F7E6DA"/><circle cx="5" cy="-5" r="2.4" fill="#E88E5A"/><path d="M-10 -6h4M8 -8h5" stroke="#6BAE5A" stroke-width="1.4"/>';
    case 'crab': return plate + '<ellipse cx="0" cy="-2" rx="18" ry="6" fill="#B07A4A"/><ellipse cx="0" cy="-6" rx="11" ry="5" fill="#E2402A"/><path d="M-11 -6l-7 -4M11 -6l7 -4M-9 -3l-8 1M9 -3l8 1" stroke="#E2402A" stroke-width="2" stroke-linecap="round"/><circle cx="-3" cy="-9" r="1" fill="#222"/><circle cx="3" cy="-9" r="1" fill="#222"/>';
    case 'jar': return '<ellipse cx="0" cy="4" rx="20" ry="5" fill="#7A4A2A" opacity=".3"/><path d="M-16 2c-4-10-2-20 4-24h24c6 4 8 14 4 24z" fill="#8A4A2A" stroke="#5A2A1A" stroke-width="1.4"/><ellipse cx="0" cy="-22" rx="13" ry="4" fill="#C8783E"/><path d="M-14 -12h28" stroke="#E8B84A" stroke-width="2"/><text x="0" y="-4" text-anchor="middle" style="font-size:8px;fill:#FFE08A;font-weight:900">福</text>';
    case 'chicken': return plate + '<path d="M-16 -2c0-8 6-10 10-10l4 4 6-6c6 0 12 4 12 10z" fill="#F7D98A" stroke="#D8A84A"/><path d="M-6 -6h14M-10 -2h20" stroke="#E8B860" stroke-width="1"/><path d="M14 -6l6 -8" stroke="#E8402A" stroke-width="2.4" stroke-linecap="round"/>';
    case 'fish': return '<ellipse cx="0" cy="2" rx="30" ry="10" fill="#F7F4EE" stroke="#7FA6D8" stroke-width="1.6"/><ellipse cx="-2" cy="-1" rx="18" ry="6" fill="#D8D0C0"/><path d="M16 -1l9 -6v12z" fill="#D8D0C0"/><circle cx="-14" cy="-2" r="1.4" fill="#222"/><path d="M-8 -5h18" stroke="#6BAE5A" stroke-width="1.6"/><path d="M-6 -3h14" stroke="#E8402A" stroke-width="1"/>';
    case 'pork': return plate + '<rect x="-16" y="-9" width="14" height="10" rx="2" fill="#8A4A2A"/><rect x="2" y="-9" width="14" height="10" rx="2" fill="#9A5A32"/><path d="M-16 -7h14M2 -7h14" stroke="#F7E6DA" stroke-width="2"/><path d="M-18 0q18 -6 36 0" stroke="#D8B86A" stroke-width="3" fill="none"/>';
    case 'noodle': return plate + `<path d="M-16 -2c4-6 8 2 12-4s8 2 12-4 6 4 8 2" stroke="${d.c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-12 -6c4-4 8 2 12-2s8 2 10-2" stroke="${d.c}" stroke-width="3" fill="none" stroke-linecap="round"/>` + (d.pork ? '<ellipse cx="8" cy="-8" rx="7" ry="5" fill="#8A4A2A"/>' : '<path d="M-6 -4h4M6 -6h4" stroke="#6BAE5A" stroke-width="2"/>');
    case 'roll': return plate + [-12, 0, 12].map((x) => `<rect x="${x - 5}" y="-12" width="10" height="12" rx="4" fill="#E8A83A" stroke="#B8782A"/>`).join('') + '<path d="M-20 0h40" stroke="#6BAE5A" stroke-width="2"/>';
    case 'fried': return plate + [[-10, -4], [0, -7], [10, -4], [-5, -1], [5, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E8A83A" stroke="#B8782A"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.4" fill="#FFE08A"/>`).join('') + Array.from({ length: 14 }, (_, i) => `<circle cx="${-14 + (i * 7) % 28}" cy="${-8 + (i * 5) % 9}" r=".9" fill="#D8B888"/>`).join('') + '<ellipse cx="0" cy="1" rx="17" ry="3" fill="#E0C49A" opacity=".8"/>';
    case 'balls': return bowl('#E8C8A0') + '<circle cx="-7" cy="-7" r="3.4" fill="#FFF"/><circle cx="2" cy="-6" r="3.4" fill="#F7B8C8"/><circle cx="9" cy="-8" r="3" fill="#FFF"/>';
    case 'fruit': return plate + '<circle cx="-10" cy="-4" r="5" fill="#F28A1E"/><circle cx="0" cy="-6" r="5" fill="#E8402A"/><circle cx="10" cy="-4" r="5" fill="#8AC85A"/><path d="M-4 0l8 0" stroke="#F7E06A" stroke-width="4" stroke-linecap="round"/>';
  }
  return plate;
}

const svgOf = () => `
<svg viewBox="0 0 360 645" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="廟口流水席辦桌" class="stall-svg bz-svg">
  <defs>
    <radialGradient id="bzShadow"><stop offset="0" stop-color="#2A0E06" stop-opacity=".45"/><stop offset="1" stop-color="#2A0E06" stop-opacity="0"/></radialGradient>
  </defs>
  <image href="${bgUrl}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>
  <!-- 五個座位（桌子後緣一排大頭，你在正中間） -->
  <g id="bzGuests"></g>
  <!-- 紅圓桌 -->
  <ellipse cx="180" cy="548" rx="165" ry="12" fill="url(#bzShadow)"/>
  <image href="${tableUrl}" x="10" y="372" width="340" height="178.5"/>
  <!-- 出菜口 -->
  <g transform="translate(${TRAY[0]} ${TRAY[1]})">
    <ellipse cx="0" cy="6" rx="40" ry="7" fill="url(#bzShadow)"/>
    <!-- 不鏽鋼出菜台：上亮下暗的金屬漸層＋邊緣反光，不要平面灰條 -->
    <defs><linearGradient id="bzTrayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F4F8"/><stop offset=".45" stop-color="#C9CAD2"/><stop offset="1" stop-color="#8E909A"/></linearGradient></defs>
    <rect x="-38" y="-6" width="76" height="12" rx="4" fill="url(#bzTrayG)" stroke="#6E7079" stroke-width=".8"/>
    <path d="M-34 -3.6h68" stroke="#FFF" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
  </g>
  <image href="${chefUrl}" x="${TRAY[0] - 34}" y="${TRAY[1] - 150}" width="68" height="137"/>
  <text x="${TRAY[0]}" y="${TRAY[1] - 154}" text-anchor="middle" class="bz-tag">總舖師出菜</text>
  <circle id="bzSlotRing" cx="180" cy="400" r="26" fill="none" stroke="#FFE08A" stroke-width="2" stroke-dasharray="4 3" opacity="0"/>
  <g id="bzTable"></g>
  <!-- 搶菜：發光的「夾」按鈕，跟香客比快 -->
  <g id="bzGrab" class="bz-grab" data-bz="grab" role="button" tabindex="0" aria-label="快夾第一口" style="display:none">
    <circle r="24" fill="#FFE08A" opacity=".35"/><circle r="17" fill="#C8302A" stroke="#FFE08A" stroke-width="2.5"/>
    <text y="6" text-anchor="middle" font-size="16" font-weight="700" fill="#FFF4E0">夾！</text>
  </g>
  <g id="bzSay" pointer-events="none"></g>
  <!-- 你 -->
  <!-- 打包袋 -->
  <g id="bzBag" transform="translate(${BAG[0]} ${BAG[1]})" style="display:none">
    <ellipse cx="0" cy="2" rx="26" ry="5" fill="url(#bzShadow)"/>
    <image href="${bagUrl}" x="-26" y="-60" width="52" height="62"/>
  </g>
  <circle id="bzBagRing" cx="${BAG[0]}" cy="${BAG[1] - 28}" r="30" fill="none" stroke="#FFE08A" stroke-width="2" stroke-dasharray="4 3" opacity="0"/>
  <!-- 今天的菜（出菜口上） -->
  <g id="bzDish" class="stall-prop" data-bz="dish" role="button" tabindex="0" aria-label="這道菜，端上桌" style="display:none"><g id="bzDishArt"></g></g>
  <text id="bzDishName" x="${TRAY[0]}" y="${TRAY[1] + 26}" text-anchor="middle" class="bz-tag"></text>
  <!-- 剩菜（菜尾） -->
  <g id="bzLeft" class="stall-prop" data-bz="left" role="button" tabindex="0" aria-label="剩菜，打包帶回家" style="display:none"><g transform="scale(1.3)">${dishArt(CAIWEI)}</g></g>
  <!-- 酒杯 -->
  <g id="bzCup" class="stall-prop" data-bz="cup" role="button" tabindex="0" aria-label="酒杯，往上滑乾杯" transform="translate(${CUP[0]} ${CUP[1]})" style="display:none">
    <ellipse cx="0" cy="2" rx="14" ry="3.5" fill="url(#bzShadow)"/>
    <image href="${cupUrl}" x="-14" y="-38" width="28" height="40"/>
  </g>
  <path id="bzCupHint" d="M${CUP[0] + 26} ${CUP[1] - 12}v-30l-6 6M${CUP[0] + 26} ${CUP[1] - 42}l6 6" stroke="#FFE08A" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0"/>
</svg>`;

export function initBanquet(api) {
  const { $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam, addFish, me, chars } = api;
  const host = $('#bzHost');
  host.innerHTML = svgOf();
  const svg = host.querySelector('svg');
  const S = (id) => svg.querySelector('#' + id);
  const bz = state.bz || (state.bz = { last: '', streak: 0, total: 0, seen: [], pack: '', day: null });
  let phase = 'idle', menu = [], idx = 0, run = 0, guests = [], grabs = 0;
  // 香客冒一句話（頭上的對話框）
  function guestSay(i, text, ms = 1800) {
    const [x, y] = SEATS[i], w = Math.min(160, 16 + text.length * 11), bx = Math.max(4, Math.min(356 - w, x - w / 2)), by = y - 66; // 泡泡在頭像圓框上面，不蓋到臉
    const g = S('bzSay');
    g.innerHTML = `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${w}" height="22" rx="11" fill="#FFF8EC" stroke="#C89A5A"/><path d="M${(x - 5).toFixed(1)} ${by + 21} l5 7 l5 -7z" fill="#FFF8EC"/><text x="${(bx + w / 2).toFixed(1)}" y="${by + 15}" text-anchor="middle" font-size="11" fill="#5A3A1A">${esc(text)}</text>`;
    clearTimeout(guestSay.t); guestSay.t = setTimeout(() => { g.innerHTML = ''; }, ms);
  }
  const otherSeat = () => { let i; do i = Math.floor(Math.random() * SEATS.length); while (i === ME_SEAT); return i; };
  // 搶菜：香客喊要先夾，你在時間內點「夾！」就搶到第一口
  function grabRound(next) {
    const r = run, who = otherSeat(), [x, y] = SLOTS[Math.max(0, Math.min(idx - 1, SLOTS.length - 1))];
    if (Math.random() < .35) { guestSay(who, pick(CHAT), 1600); setTimeout(() => { if (r === run) next(); }, 1200); return; }
    guestSay(who, pick(GRAB), 1500);
    const btn = S('bzGrab'); btn.setAttribute("transform", `translate(${x + 46} ${y - 2})`); btn.style.display = '';
    btn.classList.remove('pop'); void btn.getBoundingClientRect(); btn.classList.add('pop');
    sfx.pop();
    let over = false;
    const end = (won) => {
      if (over) return; over = true; btn.style.display = 'none'; btn.onclick = btn.onkeydown = null;
      if (r !== run) return;
      if (won) { grabs++; sfx.chime(); burst('spark', x, y - 10, reduce ? 3 : 10); emit('text', x, y - 46, { text: '第一口！', color: '#FFE08A', size: 15, life: 1.4 }); wallet.earn(2, '辦桌搶到第一口', x, y - 60); guestSay(who, pick(WIN), 1400); }
      else { sfx.knock(); guestSay(who, pick(LOSE), 1400); const g = S('bzG' + who), [gx, gy] = SEATS[who]; if (g) tween(300, (e, raw) => g.setAttribute('transform', `translate(${gx.toFixed(1)} ${(gy - Math.sin(raw * Math.PI) * 8).toFixed(1)})`), (q) => q); }
      setTimeout(() => { if (r === run) next(); }, 1100);
    };
    btn.onclick = (e) => { e.stopPropagation(); end(true); };
    btn.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end(true); } };
    setTimeout(() => end(false), reduce ? 2600 : 1500);
  }

  function todayMenu() {
    const t = dayKey(), rnd = seeded('menu' + t);
    const unseen = MAINS.filter((d) => !bz.seen.includes(d.id)), rest = MAINS.filter((d) => bz.seen.includes(d.id));
    const mains = [...shuffle(unseen, rnd), ...shuffle(rest, rnd)].slice(0, 3);
    const last = DISHES.filter((d) => d.last); const end = last.find((d) => !bz.seen.includes(d.id)) || last[Math.floor(rnd() * last.length)];
    const m = [DISHES[0], ...mains, end];
    if (bz.pack === yesterdayKey()) m.splice(1, 0, CAIWEI); // 昨天打包的菜尾，今天變成菜尾湯
    return m;
  }
  function paintGuests(show) {
    const mine = me();
    const others = shuffle(chars.filter((c) => c.id !== mine.id), seeded('guest' + dayKey())).slice(0, SEATS.length - 1);
    guests = [...others.slice(0, ME_SEAT), mine, ...others.slice(ME_SEAT)];
    S('bzGuests').innerHTML = DRAW_ORDER.map((i) => {
      // 正面大頭：有去背大頭圖（*-head.webp）就直接放；沒有就把正面頭像（*-face.webp）裝進圓框，像一張張大頭貼排在桌子後面
      const [x, y] = SEATS[i], c = guests[i], isMe = i === ME_SEAT, d = HEAD_D, r = d / 2, top = -40;
      const ring = isMe ? '#FFE08A' : '#FFF4E0';
      // 去背大頭圖是 520×620 的統一畫布：每張都用「兩眼距離」對齊大小、兩眼放在同一條線（畫布 340/620 處），所以每個人的臉比例一致；
      // 眼睛放在頭頂往下 28，下巴約在 49，桌緣在 60，所以桌子只擋到肩膀以下，脖子和衣服會露出來。
      const HW = 88, HH = HW * 620 / 520, EYE_Y = 28 - HH * 340 / 620;
      const head = c.head
        ? `<image href="${c.head}" x="${-HW / 2}" y="${(top + EYE_Y).toFixed(1)}" width="${HW}" height="${HH.toFixed(1)}"/>`
        : `<clipPath id="bzCut${i}"><circle cx="0" cy="${top + r}" r="${r - 2}"/></clipPath>
      <circle cx="0" cy="${top + r + 2}" r="${r + 1}" fill="#2A0E06" opacity=".28"/>
      <image clip-path="url(#bzCut${i})" href="${c.face}" x="${-r}" y="${top}" width="${d}" height="${d}" preserveAspectRatio="xMidYMid slice"/>
      <circle cx="0" cy="${top + r}" r="${r - 1.5}" fill="none" stroke="${ring}" stroke-width="3"/>`;
      return `<g class="bz-guest" id="bzG${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="${show ? '' : 'display:none'}">
      ${head}
      ${isMe ? `<text x="0" y="${c.head ? top - 12 : top - 4}" text-anchor="middle" class="bz-tag">你</text>` : ''}
    </g>`;
    }).join('');
  }
  function paintTable(list) {
    S('bzTable').innerHTML = list.map((d, i) => [SLOTS[i][1], `<g transform="translate(${SLOTS[i][0]} ${SLOTS[i][1]}) scale(${DISH_SC})">${dishArt(d)}</g>`]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(''); // 後排先畫，前排的菜擋住後排
  }
  function guestsCheer(n = 3) {
    const picks = shuffle([...Array(SEATS.length).keys()], Math.random).slice(0, n);
    picks.forEach((i, k) => {
      const g = S('bzG' + i); if (!g) return;
      const [x, y] = SEATS[i];
      setTimeout(() => {
        tween(360, (e, raw) => g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - Math.sin(raw * Math.PI) * 10).toFixed(1)})`), (q) => q);
        emit('heart', x, y - 24);
      }, k * 90);
    });
  }

  /* ----- 開席：香客一位一位入座 ----- */
  async function openFeast() {
    if (phase === 'done') { showMenu(); return; }
    if (phase !== 'idle') { say(phase === 'serve' ? '菜在右下角出菜口，按住端上桌。' : '香客正在入座，稍等一下。'); return; }
    const r = ++run; phase = 'seating';
    menu = todayMenu(); idx = 0; paintTable([]);
    paintGuests(false);
    say('廟口紅棚下擺好了圓桌。拜拜完，大家一起來吃<b>平安宴</b>！香客們陸續入座……');
    for (let i = 0; i < SEATS.length; i++) {
      await sleep(reduce ? 30 : 150); if (r !== run) return;
      const g = S('bzG' + i); g.style.display = ''; g.classList.remove('pop'); void g.getBoundingClientRect(); g.classList.add('pop');
      sfx.knock();
    }
    await sleep(300); if (r !== run) return;
    phase = 'serve'; grabs = 0; nextDish();
  }

  /* ----- 上菜 ----- */
  function nextDish() {
    const d = menu[idx];
    S('bzDishArt').innerHTML = `<g transform="scale(1.3)">${dishArt(d)}</g>`;
    S('bzDish').style.display = ''; carrier.home();
    S('bzDish').classList.remove('pop'); void S('bzDish').getBoundingClientRect(); S('bzDish').classList.add('pop');
    S('bzDishName').textContent = d.name;
    sfx.pop();
    say(idx === 0 ? `總舖師喊：「出菜囉！」第一道一定是冷盤——<b>${d.name}</b>。按住右下角的菜，<b>端到桌子中間</b>。`
      : d.bonus ? `總舖師端出一鍋<b>菜尾湯</b>：「昨天打包的菜尾，加點料煮成湯，今天更入味！」端上桌吧。`
      : `第 ${idx + 1} 道：<b>${d.name}</b>。端上桌！`);
  }
  const slot = () => SLOTS[Math.min(idx, SLOTS.length - 1)];
  const carrier = makeCarrier({
    svg, el: S('bzDish'), sfx, cam, ring: S('bzSlotRing'), lift: 64, radius: 30,
    rest: () => [TRAY[0], TRAY[1] - 6], target: slot, zoom: () => [slot()[0] + 40, slot()[1] + 40, 250],
    onTap: () => say('按住這道菜拿起來（菜會浮在手指上面），拖到圓桌中間發光的地方。'),
    onDrop() {
      const d = menu[idx];
      if (!d || phase !== 'serve') return;
      S('bzDish').style.display = 'none'; S('bzDishName').textContent = '';
      paintTable(menu.slice(0, idx + 1));
      const [x, y] = slot();
      for (let i = 0; i < 8; i++) setTimeout(() => emit('smoke', x + (Math.random() - .5) * 20, y - 8, { color: '#FFFFFF', alpha: .4 }), i * 60);
      burst('spark', x, y - 6, reduce ? 2 : 8);
      sfx.chime(); sfx.buzz([12, 30, 12]);
      emit('text', x, y - 40, { text: d.luck, color: '#FFE08A', size: 16, life: 1.8 });
      guestsCheer(4);
      if (!d.bonus && !bz.seen.includes(d.id)) { bz.seen.push(d.id); save(); emit('text', x, y - 62, { text: '新菜色！', color: '#FFF4E0', size: 12, life: 1.6 }); }
      say(`<b>${d.name}</b>上桌，「${d.luck}」！${pick(CHEER)}${d.note ? `<br>${d.note}` : ''}`);
      idx++;
      cam?.reset(500);
      setTimeout(() => grabRound(() => (idx < menu.length ? nextDish() : toastStep())), 700);
    },
  });

  /* ----- 乾杯 ----- */
  function toastStep() {
    phase = 'toast';
    S('bzCup').style.display = ''; S('bzCup').setAttribute('transform', `translate(${CUP[0]} ${CUP[1]})`);
    S('bzCupHint').setAttribute('opacity', '1');
    say('菜都上齊了！主委站起來敬大家。拿起你的杯子，在杯子上<b>往上滑</b>，一起<b>乾杯</b>！');
  }
  onSwipe(S('bzCup'), svg, {
    dir: 'up', dist: 50,
    onMove(p, k) { if (phase === 'toast') S('bzCup').setAttribute('transform', `translate(${CUP[0]} ${CUP[1] - Math.min(1, k) * 40})`); },
    onDone() { if (phase === 'toast') cheers(); },
  });
  S('bzCup').addEventListener('keydown', (e) => { if (e.key === 'Enter' && phase === 'toast') cheers(); });
  async function cheers() {
    phase = 'cheers'; S('bzCupHint').setAttribute('opacity', '0');
    await tween(260, (k) => S('bzCup').setAttribute('transform', `translate(${CUP[0] - k * 60} ${CUP[1] - 40 - k * 90}) rotate(${-k * 10})`));
    sfx.knock(); sfx.knock(.06); sfx.knock(.12); sfx.buzz([20, 40, 20]);
    guestsCheer(9);
    emit('text', 180, 300, { text: '乾杯！', color: '#FFE08A', size: 26, life: 1.8 });
    burst('spark', 184, 486, reduce ? 4 : 20);
    await sleep(900);
    S('bzCup').style.display = 'none';
    packStep();
  }

  /* ----- 打包菜尾 ----- */
  function packStep() {
    phase = 'pack';
    S('bzBag').style.display = ''; S('bzLeft').style.display = ''; leftC.home();
    say('吃飽了！桌上還有剩菜，台灣人說<b>惜福</b>：按住桌上的<b>剩菜</b>，放進左下角的塑膠袋<b>打包</b>。');
  }
  const leftC = makeCarrier({
    svg, el: S('bzLeft'), sfx, cam, ring: S('bzBagRing'), lift: 64, radius: 30,
    rest: () => [180, 400], target: () => [BAG[0], BAG[1] - 14], zoom: () => [110, 530, 260],
    onTap: () => say('按住<b>剩菜</b>拿起來，放進左下角的<b>打包</b>袋。'),
    onDrop() {
      S('bzLeft').style.display = 'none'; paintTable([]);
      sfx.pop(); sfx.buzz([14]);
      emit('text', BAG[0] + 30, BAG[1] - 70, { text: '惜福', color: '#FFE08A', life: 1.6 });
      finish();
    },
  });
  function finish() {
    phase = 'done';
    const first = daily(bz, dayKey(), yesterdayKey());
    bz.pack = dayKey(); bz.day = dayKey(); save();
    if (first) addFish(1);
    cam?.reset(300);
    sfx.chime();
    setTimeout(() => maybeMini('banquetserve', { doneLabel: '好了' }, null, .5), 4200);
    const got = bz.seen.length;
    setTimeout(() => say(`平安宴圓滿！${grabs ? `你搶到 ${grabs} 道菜的第一口，手腳真快！` : '同桌香客手好快，下次搶第一口！'}打包的菜尾明天會變成<b>菜尾湯</b>，記得回來喝。<br>菜單收集 ${got}/${DISHES.length}${got >= DISHES.length ? '，十二道全吃過了，你是辦桌老饕！' : '，每天的菜都不太一樣。'}${first ? '<br>虎爺叼來小魚乾 ×1。' : ''}`), 400);
  }

  function showMenu() {
    openSheet(`辦桌菜單 ${bz.seen.length}/${DISHES.length}`, `
      <ul class="bz-menu">${DISHES.map((d) => { const on = bz.seen.includes(d.id) || d.first; return `<li class="${on ? 'on' : ''}"><svg viewBox="-32 -36 64 50" aria-hidden="true">${on ? dishArt(d) : '<ellipse cx="0" cy="2" rx="27" ry="10" fill="none" stroke="currentColor" stroke-dasharray="3 3"/>'}</svg><b>${on ? d.name : '？？？'}</b><span>${on ? d.luck : '還沒吃過'}</span></li>`; }).join('')}</ul>
      <p class="hint">辦桌是冷盤先上、甜點（炸湯圓）或水果最後。每天一桌，${bz.streak > 1 ? `已經連續 ${bz.streak} 天來吃。` : '明天的菜會不一樣。'}</p>`);
  }

  $('#bzBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-bz]'); if (!b) return;
    const a = b.dataset.bz;
    if (a === 'open') openFeast();
    else if (a === 'serve') { if (phase === 'serve') carrier.auto(); else if (phase === 'idle') openFeast(); else say(phase === 'done' ? '今天的平安宴吃完了，明天再來。' : '照總舖師說的下一步。'); }
    else if (a === 'toast') { if (phase === 'toast') cheers(); else say(phase === 'pack' ? '已經乾過杯了，剩菜打包吧。' : '菜上齊了才乾杯。'); }
    else if (a === 'pack') { if (phase === 'pack') leftC.auto(); else say('吃完、乾杯以後再打包。'); }
    else if (a === 'menu') showMenu();
  });

  return {
    enter() {
      run++; menu = todayMenu();
      for (const id of ['bzDish', 'bzLeft', 'bzBag', 'bzCup']) S(id).style.display = 'none';
      S('bzCupHint').setAttribute('opacity', '0'); S('bzDishName').textContent = '';
      if (bz.day === dayKey()) {
        phase = 'done'; paintGuests(true); paintTable([]);
        say('今天的平安宴已經吃過了，香客們還在聊天。明天回來喝<b>菜尾湯</b>，菜色也會換。按「菜單」看收集到的菜。');
        return;
      }
      phase = 'idle'; paintGuests(false); paintTable([]);
      say(`廟口紅棚下的<b>流水席</b>開桌了！${bz.pack === yesterdayKey() ? '昨天打包的菜尾，總舖師煮成<b>菜尾湯</b>了。' : ''}香客們自己入座，第一道菜馬上來。`);
      { const r0 = run; setTimeout(() => { if (phase === 'idle' && r0 === run) openFeast(); }, 700); }
    },
    leave() { run++; },
  };
}
