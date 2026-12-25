// 節慶小遊戲：日曆、節慶印章冊、小遊戲舞台（自己的 SVG，蓋在殿的場景上面）。
// 每個小遊戲是一個 { id, play(stage, opt) }，在 games-*.js 裡。
// 手勢規則：拿起來的東西浮在手指上方（手指不會擋住），做動作時鏡頭拉近那一塊。
import { installFit } from './fit.js';
import { focus } from '../focus.js';
import { lang as LANG } from '../i18n.js';
const ART = import.meta.glob('../assets/fest/*.webp', { eager: true, import: 'default' });
// 英文版圖（<key>.en.webp）：英文模式優先
const artLk = (key) => (LANG === 'en' && ART[`../assets/fest/${key}.en.webp`]) || ART[`../assets/fest/${key}.webp`];

/* ---------- 美術：有 Gemini 圖就用圖，沒有先用手繪 SVG 代替 ---------- */
// 道具一律以中心為原點；w、h 是畫面上的大小
export function art(key, w, h, fallback) {
  const url = artLk(key);
  if (url) return `<image href="${url}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  return typeof fallback === 'function' ? fallback(w, h) : fallback;
}
// 小遊戲背景：有 bg-<id> 圖就用圖，沒有用牆面＋桌面色塊（放在 core，mini 也要用，不必載入整包節慶遊戲）
export function backdrop(id, { wall = ['#F8E1C4', '#EFC9A2'], table = 420, tableColor = ['#C98A55', '#9C5F33'], extra = '', over = '' } = {}) {
  const key = `bg-${id}`;
  const img = art(key, 360, 645, '');
  // 有背景圖時 extra（程式畫的牆面裝飾）不畫，只疊 over（招牌字、遊戲要用到的 id）
  if (img) return `<g transform="translate(180 322.5)">${img}</g>${over}`;
  return `<defs><linearGradient id="wall-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall[0]}"/><stop offset="1" stop-color="${wall[1]}"/></linearGradient>
    <linearGradient id="tab-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tableColor[0]}"/><stop offset="1" stop-color="${tableColor[1]}"/></linearGradient></defs>
    <rect width="360" height="645" fill="url(#wall-${id})"/>
    <path d="M-20 0 L120 0 L40 ${table} L-20 ${table}z" fill="#FFF6D8" opacity=".25"/>
    ${extra}
    ${table < 645 ? `<rect y="${table}" width="360" height="${645 - table}" fill="url(#tab-${id})"/><rect y="${table}" width="360" height="7" fill="#E8B07A" opacity=".8"/>` : ''}`;
}
// 放在桌面上的東西：圖片「底部」對齊原點（y=0 就是桌面），再加一圈貼地陰影，才不會浮在桌上。
// 圖片比例和框不同時，xMidYMax 讓圖靠底，不會因為置中而懸空。
export const sitImg = (url, w, h, sh = .36) => `${sh ? `<ellipse cy="-1.5" rx="${(w * sh).toFixed(1)}" ry="${Math.max(2.5, w * .07).toFixed(1)}" fill="#2A0E04" opacity=".32"/>` : ''}<image href="${url}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`;
export const sitArt = (key, w, h, fallback, sh) => { const u = artLk(key); return u ? sitImg(u, w, h, sh) : `<g transform="translate(0 ${-h / 2})">${typeof fallback === 'function' ? fallback(w, h) : fallback}</g>`; };
export const hasArt = (key) => !!artLk(key);
export const artUrl = (key) => artLk(key);

/* ---------- 日曆 ---------- */
let fmt = null;
// 瀏覽器內建農曆（ICU）在新月剛好接近午夜時會差一天：2027 年春節實際是 2/6（新月 2/6 23:56 台灣時間），ICU 算成 2/7。
// 正月初一～三十（2027/2/6～3/7）手動修正。
export function lunarFix(d) {
  const y = d.getFullYear(), t = new Date(y, d.getMonth(), d.getDate()).getTime();
  if (y === 2027 && t >= new Date(2027, 1, 6).getTime() && t <= new Date(2027, 2, 7).getTime()) {
    const n = Math.round((t - new Date(2027, 1, 6).getTime()) / 864e5) + 1;
    return { mon: 1, day: n, leap: false };
  }
  return null;
}
export function lunarOf(d) {
  const fx = lunarFix(d); if (fx) return fx;
  try {
    fmt ||= new Intl.DateTimeFormat('zh-TW-u-ca-chinese', { month: 'numeric', day: 'numeric' });
    const parts = fmt.formatToParts(d);
    const m = parts.find((p) => p.type === 'month').value, day = +parts.find((p) => p.type === 'day').value;
    const mon = parseInt(m.replace(/\D/g, ''), 10);
    return mon && day ? { mon, day, leap: /閏|bis/.test(m) } : null;
  } catch { return null; }
}
// 節氣（21 世紀通用公式）：清明 C=4.81（四月）、冬至 C=21.94（十二月）
const term = (y, C) => { const Y = y % 100; return Math.floor(Y * 0.2422 + C) - Math.floor(Y / 4); };
const isLunar = (mon, a, b = a) => (d, L) => !!L && !L.leap && L.mon === mon && L.day >= a && L.day <= b;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// 全年節慶（照日曆順序，從春節開始）
export const FESTIVALS = [
  { id: 'chunjie', name: '春節', game: '初一到初五每天不同', when: isLunar(1, 1, 5), date: '正月初一～初五' },
  { id: 'tiangong', name: '天公生', game: '擺頂桌', when: isLunar(1, 9), date: '正月初九' },
  { id: 'qigui', name: '乞龜', game: '擲筊乞紅龜・回家分紅龜', when: isLunar(1, 13, 14), date: '正月十三～十四（元宵前）' },
  { id: 'yuanxiao', name: '元宵', game: '放天燈・猜燈謎', when: isLunar(1, 15), date: '正月十五' },
  { id: 'fengpao', name: '鹽水蜂炮', game: '穿護具躲蜂炮', when: isLunar(1, 15), date: '正月十五' },
  { id: 'qingming', name: '清明', game: '幫家人包潤餅', when: (d) => d.getMonth() === 3 && d.getDate() === term(d.getFullYear(), 4.81), date: '國曆 4/4 或 4/5' },
  { id: 'mazu', name: '媽祖生', game: '小遶境・鑽轎腳', when: isLunar(3, 23), date: '三月廿三' },
  { id: 'duanwu', name: '端午', game: '包粽子・立蛋・掛香包', when: isLunar(5, 5), date: '五月初五' },
  { id: 'qixi', name: '七夕', game: '搭鵲橋・穿針乞巧', when: isLunar(7, 7), date: '七月初七' },
  { id: 'zhongyuan', name: '中元普渡', game: '寫牌位・放水燈・普渡・燒法船', when: isLunar(7, 14, 15), date: '七月十四～十五' },
  { id: 'qianggu', name: '搶孤', game: '爬孤棚搶順風旗', when: (d, L) => { if (!L || L.leap || L.mon !== 7) return false; const n = lunarOf(addDays(d, 1)); return !!n && n.day === 1; }, date: '七月最後一天（關鬼門）' },
  { id: 'zhongqiu', name: '中秋', game: '柚子帽給虎爺', when: isLunar(8, 15), date: '八月十五' },
  { id: 'chongyang', name: '重陽', game: '放風箏', when: isLunar(9, 9), date: '九月初九' },
  { id: 'dongzhi', name: '冬至', game: '搓湯圓', when: (d) => d.getMonth() === 11 && d.getDate() === term(d.getFullYear(), 21.94), date: '國曆 12/21 或 12/22' },
  { id: 'weiya', name: '尾牙', game: '夾刈包', when: isLunar(12, 16), date: '臘月十六' },
  { id: 'songshen', name: '送神', game: '黏灶君嘴・擦神桌', when: isLunar(12, 24), date: '臘月廿四' },
  { id: 'chuxi', name: '除夕', game: '貼春聯・圍爐夾菜', when: (d) => { const n = lunarOf(addDays(d, 1)); return !!n && !n.leap && n.mon === 1 && n.day === 1; }, date: '臘月最後一天' },
];
export const festById = (id) => FESTS_BY_ID[id];
const FESTS_BY_ID = Object.fromEntries(FESTIVALS.map((f) => [f.id, f]));

const midnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
// 今天是哪個節慶（可能沒有）
export function todayFest(d = new Date()) {
  const L = lunarOf(d);
  const f = FESTIVALS.find((x) => x.when(d, L));
  return f ? { f, L } : null;
}
// 今天所有的節慶（同一天可能有好幾個，例如元宵和鹽水蜂炮）
export function todayFests(d = new Date()) {
  const L = lunarOf(d);
  return FESTIVALS.filter((x) => x.when(d, L)).map((f) => ({ f, L }));
}
// 節慶前後幾天內都能玩、都能蓋章（錯過當天的人也能回來補）
export const FEST_SPAN = 3;
// 今天附近（前後 FEST_SPAN 天）的節慶：off = 今天離節日幾天（正數＝節日已過、負數＝節日還沒到），L = 節日那天的農曆
export function nearFests(d = new Date(), span = FEST_SPAN) {
  const out = [], seen = new Set();
  const offs = [0]; for (let i = 1; i <= span; i++) offs.push(i, -i);
  for (const off of offs) {
    const day = addDays(d, -off), L = lunarOf(day);
    for (const f of FESTIVALS) if (!seen.has(f.id) && f.when(day, L)) { seen.add(f.id); out.push({ f, L, off }); }
  }
  return out;
}
// 每個節慶下一次是幾天後（掃未來 400 天，結果記起來）
let upcoming = null, upcomingKey = '';
export function nextDates() {
  const t0 = midnight(), key = t0.toDateString();
  if (upcoming && upcomingKey === key) return upcoming;
  const out = {};
  for (let i = 0; i < 400 && Object.keys(out).length < FESTIVALS.length; i++) {
    const d = addDays(t0, i), L = lunarOf(d);
    for (const f of FESTIVALS) if (!(f.id in out) && f.when(d, L)) out[f.id] = { date: d, days: i };
  }
  upcoming = out; upcomingKey = key;
  return out;
}

/* ---------- 舞台 ---------- */
const VW = 360, VH = 645, LIFT = 74;
export function makeStage(host, { sfx, say, onClose, title = '', goal = '' }) {
  focus.on(title || '小遊戲', goal);
  host.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="節慶小遊戲">
    <defs>
      <radialGradient id="fGlow"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".95"/><stop offset="1" stop-color="#FFC94A" stop-opacity="0"/></radialGradient>
      <filter id="fToy" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#3B1408" flood-opacity=".35"/></filter>
    </defs>
    <g id="fWorld"></g><g id="fFx" pointer-events="none"></g>
  </svg>
  <button type="button" class="fest-close" aria-label="跳過這個小遊戲">✕ 跳過</button>
  <div class="fest-steps" aria-hidden="true"></div>
  <div class="fest-actions"></div>`;
  const svg = host.querySelector('svg'), world = svg.querySelector('#fWorld'), fxL = svg.querySelector('#fFx');
  const actions = host.querySelector('.fest-actions'), steps = host.querySelector('.fest-steps');
  // 文字超出畫面邊緣就壓縮到畫面內（SVG 文字不會自己折行）
  let fitT = 0;
  const fitText = () => { fitT = 0; world.querySelectorAll('text').forEach((t) => { if (t.dataset.fit) return; try { const b = t.getBBox(); if (b.width > 336) { t.setAttribute('textLength', '332'); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); t.dataset.fit = '1'; } } catch { /* 還沒畫出來 */ } }); };
  const fitMo = new MutationObserver(() => { if (!fitT) fitT = setTimeout(fitText, 80); });
  fitMo.observe(world, { childList: true, subtree: true });
  let view = { x: 0, y: 0, w: VW }, camRun = 0, alive = true;
  const cleanups = [], timers = [];
  const setView = (v) => { view = v; svg.setAttribute('viewBox', `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${(v.w * VH / VW).toFixed(2)}`); };
  function camera(to, ms = 500) {
    const from = { ...view }, run = ++camRun, t0 = performance.now();
    if (ms <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setView(to); return; }
    const step = (t) => {
      if (run !== camRun || !alive) return;
      const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      setView({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const lift = () => LIFT * view.w / VW; // 拉近時抬高的距離跟著縮，手指和道具在螢幕上的距離不變

  // 粒子（SVG，量少就好）
  const parts = [];
  let fxOn = false;
  function fxLoop(t) {
    if (!alive) return;
    let last = fxLoop.last || t; const dt = Math.min(.05, (t - last) / 1000); fxLoop.last = t;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += dt;
      p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.age / p.life;
      if (k >= 1) { p.el.remove(); parts.splice(i, 1); continue; }
      p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.s0 + (p.s1 - p.s0) * k).toFixed(2)})`);
      p.el.setAttribute('opacity', (p.fade ? 1 - k : 1 - k * k).toFixed(2));
    }
    if (parts.length) requestAnimationFrame(fxLoop); else { fxOn = false; fxLoop.last = 0; }
  }
  const SHAPES = {
    spark: (c) => `<circle r="2.4" fill="${c || '#FFE08A'}"/>`,
    star: (c) => `<path d="M0-6 1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6z" fill="${c || '#FFE08A'}"/>`,
    steam: () => `<circle r="7" fill="#FFFFFF" opacity=".55"/>`,
    heart: (c) => `<path d="M0 5C-7 0-7-5-3.5-5.5-1.5-6 0-4 0-3c0-1 1.5-3 3.5-2.5C7-5 7 0 0 5z" fill="${c || '#F2627A'}"/>`,
    paper: (c) => `<rect x="-3" y="-2" width="6" height="4" fill="${c || '#E0443E'}"/>`,
    smoke: () => `<circle r="5" fill="#B8B0A8" opacity=".5"/>`,
    coin: () => `<circle r="5.5" fill="#F3C64A" stroke="#B8860B" stroke-width="1.2"/><rect x="-1.6" y="-1.6" width="3.2" height="3.2" fill="#B8860B"/>`,
  };
  function emit(kind, x, y, o = {}) {
    if (parts.length > 160) return;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = SHAPES[kind](o.color);
    fxL.appendChild(el);
    const a = o.angle ?? Math.random() * Math.PI * 2, s = o.speed ?? (30 + Math.random() * 60);
    parts.push({ el, x, y, vx: o.vx ?? Math.cos(a) * s, vy: o.vy ?? Math.sin(a) * s - 20, g: o.g ?? 0, age: 0, life: o.life ?? (.8 + Math.random() * .5), s0: o.s0 ?? 1, s1: o.s1 ?? .6, fade: o.fade });
    if (!fxOn) { fxOn = true; requestAnimationFrame(fxLoop); }
  }
  const burst = (kind, x, y, n = 16, o) => { for (let i = 0; i < n; i++) emit(kind, x, y, typeof o === 'function' ? o(i) : o); };
  function floatText(text, x, y, color = '#FFF4D0') {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    const half = Math.min(170, String(text).length * 12.5 + 8); x = Math.max(half, Math.min(360 - half, x)); // 靠邊的物件冒出長字，不要切掉
    el.setAttribute('x', x); el.setAttribute('y', y); el.setAttribute('text-anchor', 'middle');
    el.setAttribute('class', 'fest-float'); el.setAttribute('fill', color); el.textContent = text;
    fxL.appendChild(el); later(1500, () => el.remove());
  }

  function later(ms, fn) { const id = setTimeout(() => alive && fn(), ms); timers.push(id); return id; }
  function tween(ms, fn, done) {
    const t0 = performance.now();
    const step = (t) => { if (!alive) return; const k = Math.min(1, (t - t0) / ms); fn(k, 1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(step); else done?.(); };
    requestAnimationFrame(step);
  }
  const $ = (sel) => svg.querySelector(sel);

  // 按住拿起來：道具浮在手指上方，靠近目標會吸過去
  // el：要按住的東西；onMove(x, y) 拿到的是道具的位置（已經抬高）；magnet() 回傳 [x, y, r] 或 null
  function hold(el, { onStart, onMove, onUp, magnet, liftBy = 1 }) {
    let id = null;
    const at = (e) => {
      const p = pt(e);
      let x = p.x, y = p.y - lift() * liftBy;
      const m = magnet?.();
      if (m) {
        // 道具浮在手指上方，目標在畫面下緣時手指會沒地方放：手指本身靠近目標也算（取道具和手指比較近的那個）
        const R = m[2] || 40, dI = Math.hypot(x - m[0], y - m[1]), dF = Math.hypot(p.x - m[0], p.y - m[1]) * 1.15, d = Math.min(dI, dF);
        if (d < R) { const k = Math.min(1, (1 - d / R) * 1.6); x += (m[0] - x) * k; y += (m[1] - y) * k; }
      }
      return [x, y, p];
    };
    const down = (e) => {
      if (id !== null || !alive) return;
      e.preventDefault(); id = e.pointerId; svg.setPointerCapture?.(e.pointerId);
      sfx.pop(); onStart?.(...at(e));
      onMove?.(...at(e));
    };
    const move = (e) => { if (e.pointerId === id) onMove?.(...at(e)); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; onUp?.(...at(e)); };
    el.addEventListener('pointerdown', down);
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    cleanups.push(() => { el.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); });
  }
  // 整個畫面的手勢（搓、拉、畫圈）
  function touch({ down, move, up }) {
    let id = null;
    const d = (e) => { if (id !== null || !alive) return; if (e.target.closest?.('[data-nograb]')) return; id = e.pointerId; svg.setPointerCapture?.(id); e.preventDefault(); down?.(pt(e)); };
    const m = (e) => { if (e.pointerId === id) move?.(pt(e)); };
    const u = (e) => { if (e.pointerId !== id) return; id = null; up?.(pt(e)); };
    svg.addEventListener('pointerdown', d); svg.addEventListener('pointermove', m); svg.addEventListener('pointerup', u); svg.addEventListener('pointercancel', u);
    const off = () => { svg.removeEventListener('pointerdown', d); svg.removeEventListener('pointermove', m); svg.removeEventListener('pointerup', u); svg.removeEventListener('pointercancel', u); };
    cleanups.push(off);
    return off;
  }
  // 畫面下方的大按鈕（鍵盤和不方便做手勢的人也能玩）
  // 「幫我 X」是方便鍵：一開始先藏起來，卡了 HELP_AFTER 秒才出現（避免還沒試就一鍵過關）
  const HELP_AFTER = 9000; let btnRun = 0;
  const isHelp = (b) => !b.primary && /^幫我/.test(b.label);
  function buttons(list) {
    const run = ++btnRun;
    actions.innerHTML = list.map((b, i) => `<button type="button" class="fest-btn${b.primary ? ' primary' : ''}" data-i="${i}"${isHelp(b) ? ' hidden' : ''}>${b.label}</button>`).join('');
    actions.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) list[+b.dataset.i].on(); };
    if (list.some(isHelp)) later(HELP_AFTER, () => { if (run !== btnRun) return; actions.querySelectorAll('button[hidden]').forEach((x) => { x.hidden = false; x.classList.add('help-in'); }); });
  }
  function progress(n, total) {
    focus.step(n, total);
    steps.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  }

  // 統一結果卡：完成／跳過／直接過關／失敗都用同一張：做了什麼、拿到什麼、下一步
  const STATUS = { done: '完成', skip: '已跳過', assist: '直接過關', fail: '這次沒過' };
  function result({ status = 'done', title: t = '', say: text = '', got = [], next = '', buttons: btns = [] }) {
    host.querySelector('.res-card')?.remove(); host.querySelector('.res-back')?.remove();
    buttons([]); host.querySelector('.fest-close').hidden = true;
    const gotHtml = got.length ? got.map((g) => `<span>${g}</span>`).join('') : `<span class="none">${status === 'done' ? '這次沒有額外獎勵' : '沒有獎勵'}</span>`;
    host.insertAdjacentHTML('beforeend', `<div class="res-back"></div><div class="res-card ${status}" role="dialog" aria-label="結果"><span class="res-badge">${STATUS[status] || STATUS.done}</span><h3>${t}</h3>${text ? `<p class="res-say">${text}</p>` : ''}<div class="res-got" aria-label="拿到的東西">${gotHtml}</div>${next ? `<p class="res-next">${next}</p>` : ''}<div class="res-btns">${btns.map((b, i) => `<button type="button" class="${b.primary ? 'primary' : ''}" data-r="${i}">${b.label}</button>`).join('')}</div></div>`);
    host.querySelector('.res-btns').onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) btns[+b.dataset.r].on(); };
    focus.goal(STATUS[status] || '');
  }

  const stage = {
    result, goal: (t) => focus.goal(t), svg, world, $, pt, lift, emit, burst, floatText, later, tween, hold, touch, buttons, progress, sfx, say,
    W: VW, H: VH,
    set(html) { world.innerHTML = html; },
    add(html) { world.insertAdjacentHTML('beforeend', html); return world.lastElementChild; },
    zoom(cx, cy, w = 230, ms = 450) { if (!touched) return; const h = w * VH / VW; camera({ x: Math.max(0, Math.min(VW - w, cx - w / 2)), y: Math.max(0, Math.min(VH - h, cy - h / 2)), w }, ms); },
    reset(ms = 500) { camera({ x: 0, y: 0, w: VW }, ms); },
    onCleanup(fn) { cleanups.push(fn); },
    get alive() { return alive; },
    destroy() {
      focus.off(); alive = false; camRun++; fitMo.disconnect(); clearTimeout(fitT);
      timers.forEach(clearTimeout); cleanups.forEach((f) => f());
      parts.length = 0; host.innerHTML = '';
    },
  };
  host.querySelector('.fest-close').addEventListener('click', () => onClose());
  cleanups.push(installFit(svg, world, host));
  // 手指按著畫面時把提示字淡掉（CSS .touching .fest-tip），放開再出現
  let touched = false; // 一進遊戲先看全景；手指碰過畫面之後，做動作時才拉近
  const tOn = () => { touched = true; svg.classList.add('touching'); }, tOff = () => svg.classList.remove('touching');
  svg.addEventListener('pointerdown', tOn, true); actions.addEventListener('pointerdown', () => { touched = true; }); addEventListener('pointerup', tOff); addEventListener('pointercancel', tOff);
  cleanups.push(() => { removeEventListener('pointerup', tOff); removeEventListener('pointercancel', tOff); });
  return stage;
}

// 小工具
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${r ? ` rotate(${r.toFixed(1)})` : ''}${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`);

// 玩家的姓氏（祖先牌位用）：自己設定的優先，否則沿用中元寫過的牌位
export const surnameOf = (state) => { const t = (state?.zyTablets || []).slice().reverse().find((x) => /^.氏/.test(x.name)); return state?.surname || (t ? t.name[0] : ''); };
