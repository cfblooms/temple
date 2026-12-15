// 尾牙後半場：摸彩抽大獎（固定）→ 轉圓桌雞頭 或 敬酒說好話（每次隨機一個，避開上一次）
import { xr } from '../mini/index.js';
import { art, clamp, rand, pick, place, artUrl, hasArt } from './core.js';
import { backdrop } from './games-1.js';
import { charById } from '../chars.js';
import bzBgUrl from '../assets/bz/bg.webp';
import bzTableUrl from '../assets/bz/table.webp';
import cupUrl from '../assets/bz/cup.webp';
import fishUrl from '../assets/bz/fish.webp';
import fruitUrl from '../assets/bz/fruit.webp';
import bzChickenUrl from '../assets/bz/chicken.webp';
// 有整隻帶雞頭的白斬雞圖（fest/wy-chicken.webp）就用它，沒有先用辦桌的白斬雞
// 專屬美術（wy-spin-*）有就用，沒有先借辦桌的圖頂著：背景、圓桌、整隻白斬雞、魚、水果
const U = (k, fb) => artUrl(k) || fb;
const chickenUrl = U('wy-spin-chicken', bzChickenUrl);

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// 記住上一次抽到哪一關，這次盡量換另一個
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const ch = pick(pool.filter((p) => p !== last).length ? pool.filter((p) => p !== last) : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}

const room = () => backdrop('weiya', { wall: ['#F6D9B0', '#E8B888'], table: 470, tableColor: ['#B97A48', '#8A5430'], extra: `
  ${[46, 314].map((x) => `<g transform="translate(${x} 70)"><path d="M0-40v14" stroke="#7A3A1A" stroke-width="2"/><ellipse rx="22" ry="26" fill="#E0443E"/><rect x="-10" y="-30" width="20" height="6" rx="2" fill="#F3C64A"/><rect x="-10" y="24" width="20" height="6" rx="2" fill="#F3C64A"/><text y="6" text-anchor="middle" class="fest-small" fill="#FFE29A">${x < 180 ? '福' : '財'}</text></g>`).join('')}
  <rect x="40" y="306" width="280" height="150" rx="18" fill="#D8B07A" opacity=".55"/>` });

// 獎品：重量越小越稀有
const PRIZES = [
  { id: 'car', name: '小汽車', rank: '頭獎', w: 4, big: true, fb: '🚗' },
  { id: 'gold', name: '黃金條', rank: '特獎', w: 6, big: true, fb: '🪙' },
  { id: 'tv', name: '大電視', rank: '二獎', w: 10, fb: '📺' },
  { id: 'bike', name: '紅腳踏車', rank: '三獎', w: 15, fb: '🚲' },
  { id: 'ticket', name: '雙人機票', rank: '四獎', w: 20, fb: '✈️' },
  { id: 'paper', name: '衛生紙一串', rank: '參加獎', w: 45, fb: '🧻' },
];
const drawPrize = (not) => {
  const pool = PRIZES.filter((p) => p !== not), tot = pool.reduce((s, p) => s + p.w, 0);
  let r = Math.random() * tot;
  for (const p of pool) { r -= p.w; if (r <= 0) return p; }
  return pool[pool.length - 1];
};
const prizeArt = (p, w) => art('wy-p-' + p.id, w, w * .85, `<text y="${w * .25}" text-anchor="middle" font-size="${w * .7}">${p.fb}</text>`);
const boxFb = () => `<rect x="-70" y="-60" width="140" height="120" rx="10" fill="#C8382E" stroke="#F3C64A" stroke-width="4"/><ellipse cy="-60" rx="26" ry="9" fill="#5A1A10"/><circle cy="10" r="30" fill="#F3C64A"/>`;
const ticketSvg = (n) => `<path d="M-30-20h60v40h-60l4-5-4-5 4-5-4-5 4-5-4-5z" fill="#FFE29A" stroke="#C9A030" stroke-width="2"/><text y="8" text-anchor="middle" class="fest-small" fill="#8A3A18">${n}</text>`;

/* ---------- A：摸彩 ---------- */
function mocai(st, o, next) {
  const BOX = [180, 470], BOSS = ['老闆說：「今年大家辛苦了，頭獎是一台車！」', '老闆說：「摸到什麼都是福氣，不要哭喔。」', '老闆說：「去年的衛生紙都被你們抽光了，今年有加碼！」'];
  const shelf = shuffle(PRIZES).slice(0, 4);
  let shake = 0, phase = 'shake', cur = null, swapped = false, last = null;
  st.set(`${room()}
    <text x="180" y="132" text-anchor="middle" class="fest-sign" fill="#FFE29A">尾牙摸彩</text>
    ${shelf.map((p, i) => `<g transform="translate(${52 + i * 85} 214)">${prizeArt(p, 70)}<text y="36" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#5A2A10" stroke-width="3" paint-order="stroke">${p.rank}</text></g>`).join('')}
    <g id="box" filter="url(#fToy)"><g transform="translate(${BOX[0]} ${BOX[1]})"><g id="boxIn">${art('wy-box', 190, 190, boxFb)}</g></g></g>
    <g id="tk" style="display:none"></g><g id="big" style="display:none"></g>
    <text id="tip" x="180" y="616" text-anchor="middle" class="fest-tip">在摸彩箱上左右搖一搖</text>`);
  st.progress(5, 7);
  st.say(`${pick(BOSS)}<br>手指放在<b>摸彩箱</b>上，左右搖一搖，把號碼搖出來！`, 'temple');
  const boxIn = st.$('#boxIn');
  let lx = null;
  st.touch({
    down(p) { lx = p.x; },
    move(p) {
      if (phase !== 'shake' || lx === null) return;
      if (Math.abs(p.y - BOX[1]) > 120) { lx = p.x; return; }
      const d = Math.abs(p.x - lx); lx = p.x; shake += d;
      const a = Math.sin(shake / 12) * 6;
      boxIn.setAttribute('transform', `rotate(${a.toFixed(1)})`);
      if (d > 3 && Math.random() < .3) st.emit('spark', p.x, BOX[1] - 70, { vy: -60, g: 150, color: '#FFE08A', life: .6 });
      if (shake > 520) pop();
    },
    up() { lx = null; if (phase === 'shake' && shake > 0) st.say(`搖到 ${Math.min(99, Math.round(shake / 5.2))}%，<b>繼續搖</b>！`, 'temple'); },
  });
  st.buttons([{ label: '幫我搖', on: () => { if (phase === 'shake') { st.tween(900, (k) => boxIn.setAttribute('transform', `rotate(${(Math.sin(k * 40) * 6).toFixed(1)})`), pop); } } }]);
  function pop() {
    if (phase !== 'shake') return; phase = 'ticket'; st.buttons([]);
    boxIn.setAttribute('transform', ''); st.sfx.pop();
    const tk = st.$('#tk'); tk.style.display = ''; tk.innerHTML = ticketSvg(String(Math.floor(rand(100, 999))));
    st.tween(500, (k, e) => place(tk, 180, BOX[1] - 70 - e * 110, .8 + e * .6, Math.sin(k * 6) * 8));
    st.zoom(180, 380, 300); st.floatText('抽到了！', 180, 360, '#FFE29A');
    st.say('一張號碼掉出來了！<b>點號碼</b>看你抽到什麼。', 'temple');
    st.$('#tip').textContent = '點一下號碼';
    st.buttons([{ label: '拆開來看', primary: true, on: reveal }]);
    tk.style.cursor = 'pointer'; tk.addEventListener('pointerdown', () => reveal());
  }
  function reveal() {
    if (phase !== 'ticket') return; phase = 'show'; st.buttons([]); st.$('#tk').style.display = 'none';
    cur = drawPrize(swapped ? cur : null); showPrize();
  }
  function showPrize() {
    const big = st.$('#big'); big.style.display = ''; st.$('#tip').textContent = '';
    big.innerHTML = `<circle r="110" fill="url(#fGlow)"/>${prizeArt(cur, 170)}<text y="104" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#5A2A10" stroke-width="4" paint-order="stroke">${cur.rank}：${cur.name}</text>`;
    st.tween(500, (k, e) => place(big, 180, 300, .3 + e * .7));
    st.zoom(180, 320, 330); st.burst('star', 180, 300, cur.big ? 30 : 12); st.sfx.chime();
    if (cur.big) st.sfx.buzz?.([30, 40, 30]);
    last = cur;
    if (swapped) { st.say(cur.big ? `換完還是中大獎！${cur.rank}：<b>${cur.name}</b>！` : `換成<b>${cur.name}</b>，願賭服輸。`, 'temple'); st.buttons([{ label: '好，收下', primary: true, on: end }]); return; }
    if (cur.big) { st.say(`<b>${cur.rank}！${cur.name}！</b>全場尖叫。老闆說這個不能換。`, 'temple'); st.buttons([{ label: '開心收下', primary: true, on: end }]); return; }
    st.say(`你抽到<b>${cur.rank}：${cur.name}</b>。老闆笑嘻嘻：「要不要<b>換一張</b>？換了就不能反悔喔。」`, 'temple');
    st.buttons([{ label: '換一張（不能反悔）', on: () => { swapped = true; phase = 'ticket'; st.$('#big').style.display = 'none'; st.reset(); reveal(); } }, { label: '就這個', primary: true, on: end }]);
  }
  function end() {
    st.buttons([]); st.progress(6, 7); st.reset();
    const rare = cur.big;
    next(rare ? `摸到${cur.rank}「${cur.name}」，全場都在看你！` : `摸到${cur.rank}「${cur.name}」，福氣也是一種大獎。`);
  }
}

/* ---------- B：轉圓桌，雞頭對到誰誰就敬酒 ---------- */
// 用辦桌的帳篷背景、紅圓桌（玻璃轉盤）和真的菜：白斬雞、清蒸魚、水果在轉盤上繞圈，雞停在誰面前誰先敬酒。
// 四個人是角色的正面大頭（坐在桌子後面，下巴以下被桌面擋住），跟辦桌同一套對齊方式。
// 玻璃轉盤中心、半徑。有 wy-spin-table.webp（Gemini 圓桌）就用它的量法：桌寬 340 時轉盤 rx 105、中心對在 (180,390)
const NEW_TABLE = hasArt('wy-spin-table');
const TABLE = NEW_TABLE ? [10.3, 356, 340, 228.6] : [10, 372, 340, 178.5];
const TC = [180, 390], TR = NEW_TABLE ? [104, 24] : [90, 14];
// 桌面後緣（量自圖：舊 bz/table.webp 是拋物線；新圓桌桌面是 rx160 ry43 的橢圓）
const RIM = NEW_TABLE ? (x) => 400 - 43 * Math.sqrt(Math.max(0, 1 - ((x - 180) / 160) ** 2)) : (x) => 372 + 14 * ((x - 180) / 140) ** 2;
// 座位：θ 是轉盤上「對著他」的角度（上方＝桌子後面）
const SEAT4 = [['同事', 'engineer', -165], ['老闆', 'boss', -115], ['阿嬤', 'ama', -65], ['主管', 'finance', -15]];
// [菜, 高/寬, 圖, 寬]：有 wy-spin-* 圖就用新圖的比例
const SPIN_DISH = [['chicken', hasArt('wy-spin-chicken') ? 0.703 : 0.586, chickenUrl, 74], ['fish', hasArt('wy-spin-fish') ? 0.463 : 0.497, U('wy-spin-fish', fishUrl), 70], ['fruit', hasArt('wy-spin-fruit') ? 0.722 : 0.567, U('wy-spin-fruit', fruitUrl), 62]];
function spinTable(st, o, next) {
  const quips = { 老闆: '我敬大家，明年加薪！', 阿嬤: '多吃點，吃飽才有力氣！', 主管: '明年專案都靠你囉。', 同事: '一起加班…不，一起發財！' };
  const HW = 84, HH = HW * 620 / 520, EYE = 28 - HH * 340 / 620;
  const seats = SEAT4.map(([n, id, th]) => { const x = TC[0] + 136 * Math.cos(th * Math.PI / 180); return { n, c: charById(id), th, x, y: RIM(x) + 2 - 22 }; });
  const head = (s, i) => {
    const top = -40, img = s.c.head ? `<image href="${s.c.head}" x="${-HW / 2}" y="${(top + EYE).toFixed(1)}" width="${HW}" height="${HH.toFixed(1)}"/>`
      : `<clipPath id="wySc${i}"><circle cy="${top + 31}" r="29"/></clipPath><image clip-path="url(#wySc${i})" href="${s.c.face}" x="-31" y="${top}" width="62" height="62"/><circle cy="${top + 31}" r="29" fill="none" stroke="#FFF4E0" stroke-width="3"/>`;
    return `<g id="wyS${i}" transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})"><g class="wy-seat">${img}
      <g class="wy-name" transform="translate(0 ${top - 14})"><rect x="-24" y="-12" width="48" height="22" rx="11" fill="#FFF4E0" stroke="#8A3A18" stroke-width="2"/><text y="4" text-anchor="middle" class="fest-small" fill="#6A2A10">${s.n}</text></g>
      <g class="wy-cup" opacity="0" transform="translate(30 -6)"><image href="${cupUrl}" x="-11" y="-22" width="22" height="26"/></g></g></g>`;
  };
  const dish = ([id, ar, url, w]) => { const h = w * ar; return `<g id="wyD-${id}"><ellipse cy="3" rx="${w * .42}" ry="4.5" fill="#2A0E06" opacity=".28"/><image href="${url}" x="${-w / 2}" y="${(6 - h).toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/></g>`; };
  st.set(`<image href="${U('wy-spin-bg', bzBgUrl)}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>
    ${seats.map((s, i) => [s, i]).sort((a, b) => Math.abs(a[0].x - 180) < Math.abs(b[0].x - 180) ? 1 : -1).map(([s, i]) => head(s, i)).join('')}
    <ellipse cx="180" cy="${TABLE[1] + TABLE[3] - 5}" rx="${TABLE[2] * .48}" ry="12" fill="#2A0E06" opacity=".3"/>
    <image href="${U('wy-spin-table', bzTableUrl)}" x="${TABLE[0]}" y="${TABLE[1]}" width="${TABLE[2]}" height="${TABLE[3]}"/>
    <g id="wyDishes">${SPIN_DISH.map(dish).join('')}</g>
    <text id="tip" x="180" y="566" text-anchor="middle" class="fest-tip">在圓桌上畫圈，把轉盤轉起來</text>`);
  st.say('傳統圓桌的<b>雞頭</b>對到誰，誰就要先敬酒。<b>在桌上畫圈</b>轉轉盤，看白斬雞停在誰面前！', 'temple');
  const box = st.$('#wyDishes'), els = SPIN_DISH.map(([id]) => st.$('#wyD-' + id));
  let ang = -90, spinning = false, lastA = null, done = false, near = -1;
  // 轉盤上的位置：越後面（上方）越小，前面的菜擋住後面的
  const paint = () => {
    const pos = els.map((el, i) => { const t = (ang + i * 120) * Math.PI / 180, sn = Math.sin(t); return [el, TC[0] + TR[0] * Math.cos(t), TC[1] + 4 + TR[1] * sn, .86 + .14 * (sn + 1) / 2]; });
    pos.sort((a, b) => a[2] - b[2]).forEach(([el, x, y, s]) => { place(el, x, y, s); box.appendChild(el); });
    // 雞經過誰，誰就探頭一下
    const k = seats.reduce((m, s, i) => { const d = Math.abs(((ang - s.th) % 360 + 540) % 360 - 180); return d < 22 && (m < 0 || d < Math.abs(((ang - seats[m].th) % 360 + 540) % 360 - 180)) ? i : m; }, -1);
    if (k !== near) { if (near >= 0) st.$(`#wyS${near} .wy-seat`).classList.remove('on'); if (k >= 0) st.$(`#wyS${k} .wy-seat`).classList.add('on'); near = k; }
  };
  paint();
  const aOf = (p) => Math.atan2((p.y - TC[1]) * 2.2, p.x - TC[0]);
  st.touch({
    down(p) { lastA = aOf(p); },
    move(p) { if (spinning || done || lastA === null) return; const a = aOf(p); let d = a - lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; lastA = a; ang += d * 180 / Math.PI; paint(); if (Math.abs(ang + 90) > 240) go(); },
    up() { lastA = null; },
  });
  st.buttons([{ label: '轉！', primary: true, on: go }]);
  st.progress(5, 7);
  function go() {
    if (spinning || done) return; spinning = true; st.buttons([]);
    const k = Math.floor(Math.random() * 4), from = ang, target = ang + 720 + ((seats[k].th - ang) % 360 + 360) % 360;
    st.sfx.knock?.();
    st.tween(2600, (_, e) => { ang = from + (target - from) * e; paint(); }, () => {
      done = true; const s = seats[k], n = s.n; st.burst('star', s.x, s.y - 40, 14); st.sfx.chime();
      st.$(`#wyS${k} .wy-cup`).setAttribute('opacity', '1'); st.$(`#wyS${k} .wy-seat`).classList.add('cheer');
      st.say(`雞頭停在<b>${n}</b>面前！${n}：「${quips[n]}」`, 'temple');
      st.floatText(n + '敬酒！', s.x < 100 ? 100 : s.x > 260 ? 260 : s.x, s.y - 80, '#FFE29A');
      st.later(1800, () => { st.progress(6, 7); next(`雞頭停在${n}面前，${n}先敬酒，全桌乾杯！`); });
    });
  }
}

/* ---------- C：敬酒說好話，三個人各選對的一句 ---------- */
function toast(st, o, next) {
  const ALL = [
    ['老闆', 'boss', '明年業績一定長紅！', ['祝老闆生意興隆', '老闆你好胖', '快點發紅包']],
    ['阿嬤', 'ama', '阿嬤身體健康啦！', ['阿嬤長命百歲', '阿嬤借我錢', '阿嬤別唸我']],
    ['主管', 'finance', '主管有帶人的福氣。', ['謝謝主管照顧', '主管早點下班', '主管明天放假']],
    ['同事', 'engineer', '今年一起撐過來！', ['明年一起拚', '你欠我午餐', '你別偷吃我的']],
    ['小孩', 'kid', '長高又聰明啦！', ['長高又聰明', '快點去睡', '功課寫完沒']],
  ];
  const who = shuffle(ALL).slice(0, 3); let i = 0, ok = 0;
  st.progress(5, 7);
  const round = () => {
    const [n, e, , opts] = who[i], right = opts[0], list = shuffle(opts);
    st.set(`${room()}<g transform="translate(180 330)"><clipPath id="wtc"><circle r="62"/></clipPath><circle r="64" fill="#FFE0B8" stroke="#8A5430" stroke-width="4"/>${charById(e).head && charById(e).id === e ? `<image href="${charById(e).head}" x="-62" y="-62" width="124" height="124" clip-path="url(#wtc)" preserveAspectRatio="xMidYMid slice"/>` : `<text y="22" text-anchor="middle" font-size="64">👤</text>`}<text y="94" text-anchor="middle" class="fest-sign" fill="#FFF4D8" stroke="#5A2A10" stroke-width="4" paint-order="stroke">${n}</text></g>
      <text id="tip" x="180" y="616" text-anchor="middle" class="fest-tip">${i + 1} / 3</text>`);
    st.say(`舉杯敬<b>${n}</b>，選一句<b>好話</b>。`, 'temple');
    st.buttons(list.map((t) => ({ label: t, on: () => {
      st.buttons([]);
      if (t === right) { ok++; st.sfx.chime(); st.burst('heart', 180, 300, 10); st.floatText('好話！', 180, 250, '#FFE29A'); st.say(`${n}笑開懷：「${who[i][2]}」`, 'temple'); }
      else { st.sfx.pop(); st.floatText('哎呀！', 180, 250, '#FFB0A0'); st.say(`${n}的酒杯停在半空…「這句不太對吧？」`, 'temple'); }
      st.later(1500, () => { if (++i < 3) round(); else { st.progress(6, 7); next(ok === 3 ? '三句好話全說對，大家都說你最會說話！' : `說對 ${ok} 句好話，酒桌上的氣氛都被你帶熱了。`); } });
    } })));
  };
  round();
}

export function weiyaAfter(st, o, finish) {
  mocai(st, o, (t1) => {
    const which = nextPick('fest-weiya-extra', ['table', 'toast']);
    (which === 'table' ? spinTable : toast)(st, o, (t2) => { st.progress(7, 7); finish(`${t1}${t2}`); });
  });
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
spinTable = xr('wyspin', spinTable);
toast = xr('wytoast', toast);
