// 地圖上原本只有介紹的五個地方（加強清單 E）：
//   zx 伴讀自習室：點一根蠟燭當番茄鐘，燒完一根就是讀完一段
//   xd 睡前熄燈室：擦掉心鏡上的灰、慢慢敲三下磬、畫面慢慢暗下來
//   rj 媽祖遶境看板：輸入今天走的步數，換成隨香公里，神轎沿著遶境路線前進
//   sm 朱紅牌樓山門：摸石獅、撕農民曆、嚇鴿子，走龍門、跨門檻不踩門檻，再進正殿
//   wa 淨身石槽：楊柳枝沾抹草水，把身上的灰點點拍掉
// 每個地方都是 360 × 645 的一整張 SVG（跟攤位一樣），圖都是程式畫的，之後有 Gemini 圖再換。
import { lang as curLang, t as tr } from './i18n.js';
import { reduce, tween, pick, daily, yesterdayKey } from './stall.js';
import { runMini, maybeMini } from './mini/index.js';
import { miniUrl } from './mini/kit.js';
import { wallet } from './wallet.js';

const NS = 'http://www.w3.org/2000/svg';
const LIFT = 56; // 拿著的東西浮在手指上方
const svgPt = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
const put = (el, x, y, r = 0, s = 1) => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${r ? ` rotate(${r.toFixed(1)})` : ''}${s !== 1 ? ` scale(${s})` : ''}`);
const mount = (host, inner, cls) => { host.innerHTML = `<svg viewBox="0 0 360 645" xmlns="${NS}" class="place-svg ${cls}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`; return host.querySelector('svg'); };

// 按住拿起來拖：道具浮在手指上方；onMove 拿到的是道具的位置
function dragger(svg, el, { onDown, onMove, onUp, lift = LIFT }) {
  let on = false;
  el.addEventListener('pointerdown', (e) => {
    if (onDown && onDown() === false) return;
    e.preventDefault(); el.setPointerCapture(e.pointerId); on = true;
    const p = svgPt(svg, e); onMove(p.x, p.y - lift, true);
  });
  el.addEventListener('pointermove', (e) => { if (!on) return; const p = svgPt(svg, e); onMove(Math.max(14, Math.min(346, p.x)), Math.max(40, p.y - lift)); });
  const up = () => { if (!on) return; on = false; onUp?.(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
// 有 Gemini 圖（src/assets/pl/<key>.webp）就用圖，沒有就用程式畫的
const ART = import.meta.glob('./assets/pl/*.webp', { eager: true, import: 'default' });
const A = (k) => ART[`./assets/pl/${k}.webp`];
const bgOr = (k, code) => (A(`${k}-bg`) ? `<image href="${A(`${k}-bg`)}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : code);
const pic = (k, x, y, w, h, code) => (A(k) ? `<image href="${A(k)}" x="${x}" y="${y}" width="${w}" height="${h}"/>` : code);
const BG = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="645" fill="url(#${id})"/>`;
const streakOf = (rec, dayKey) => daily(rec, dayKey(), yesterdayKey());

/* ================= 伴讀自習室：番茄鐘燃燭 ================= */
const ZX_MINS = [15, 25, 45];
const ZX_PAY = 6, ZX_PAY_MAX = 4; // 每完成一根 +6，一天最多算 4 根
const ZX_CHEER = [
  '文昌帝君：「一根蠟燭的時間，專心就夠了。」',
  '文昌帝君：「讀不懂的地方圈起來，明天再看一次就懂了。」',
  '文昌帝君：「起來喝口水、伸個懶腰，休息五分鐘再點下一根。」',
  '文昌帝君：「今天比昨天多懂一點點，就是進步。」',
  '文昌帝君：「不用跟別人比，跟昨天的自己比就好。」',
];
// 灰塵／濁氣：柔邊的一團一團（以前是平面的灰色圓片，看起來像貼紙）
const smudgeDefs = (id, c) => `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset=".5" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`;
const smudge = (id, r, i, dot) => `<ellipse rx="${(r * 1.25).toFixed(1)}" ry="${(r * .9).toFixed(1)}" transform="rotate(${(i * 47) % 180})" fill="url(#${id})"/><ellipse cx="${(r * .4).toFixed(1)}" cy="${(-r * .3).toFixed(1)}" rx="${(r * .7).toFixed(1)}" ry="${(r * .5).toFixed(1)}" fill="url(#${id})"/>${[[-.5, .3], [.6, .4], [.1, -.6], [-.2, -.1]].map(([a, b], k) => `<circle cx="${(r * a).toFixed(1)}" cy="${(r * b).toFixed(1)}" r="${(1 + ((i + k) % 3) * .6).toFixed(1)}" fill="${dot}" opacity=".45"/>`).join('')}`;

export function initStudy(api) {
  const { $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, cam } = api;
  const zx = state.zx || (state.zx = { run: null, day: '', n: 0, mins: 0, last: '', streak: 0, total: 0 });
  const svg = mount($('#zxHost'), `${bgOr('zx', `${BG('#F3DDB8', '#D9B27E', 'zxBg')}
    <rect x="34" y="70" width="130" height="150" rx="8" fill="#BFE0F2" stroke="#8A5A32" stroke-width="8"/><path d="M99 70v150M34 145h130" stroke="#8A5A32" stroke-width="5"/>
    <circle cx="70" cy="108" r="14" fill="#FFF3C0" opacity=".9"/><path d="M40 200q30-30 60-10t60-6v36H40z" fill="#9CCB8A" opacity=".8"/>
    <rect x="0" y="430" width="360" height="215" fill="#A0703E"/><rect x="0" y="430" width="360" height="14" fill="#C8955A"/>
    <g transform="translate(70 452)"><path d="M0 18 L-50 4 L-50 -40 L0 -26Z" fill="#FFF8EA" stroke="#C9B48A"/><path d="M0 18 L50 4 L50 -40 L0 -26Z" fill="#FFFDF4" stroke="#C9B48A"/><path d="M-42 -22h34M-42 -14h34M-42 -6h30M8 -22h34M8 -14h34M8 -6h26" stroke="#8A7A60" stroke-width="1.4" opacity=".55"/></g>
    <g transform="translate(300 452)"><rect x="-10" y="-80" width="8" height="80" fill="#3B3B3B"/><path d="M-36 -78 L22 -78 L8 -106 L-22 -106Z" fill="#2E7A5A"/><ellipse cx="-6" cy="0" rx="26" ry="6" fill="#3B3B3B"/><path d="M-30 -78 L-70 0 L58 0 L18 -78Z" fill="#FFF3C0" opacity=".18"/></g>
    <rect x="226" y="74" width="104" height="66" rx="4" fill="#FFF8EA" stroke="#C8302A" stroke-width="3"/>`)}
    <g transform="translate(233 78)"><text x="52" y="28" text-anchor="middle" class="place-sign">文昌帝君</text><text x="52" y="50" text-anchor="middle" class="place-small">伴讀自習室</text></g>
    <text id="zxTime" x="98" y="392" text-anchor="middle" class="zx-time" style="fill:#FFF4E0;stroke:#3A1E10;stroke-width:6px;paint-order:stroke">25:00</text>
    <text id="zxSub" x="98" y="414" text-anchor="middle" class="place-small" style="fill:#FFF4E0;stroke:#3A1E10;stroke-width:4px;paint-order:stroke">點蠟燭開始計時</text>
    <g id="zxCandle" class="place-hit" tabindex="0" role="button" aria-label="點蠟燭開始番茄鐘" transform="translate(180 490) scale(.62) translate(-180 -490)">
      ${ART['./assets/pl/zx-candle.webp'] ? `<defs><clipPath id="zxClip"><rect id="zxClipR" x="60" y="200" width="240" height="320"/></clipPath></defs><image id="zxImg" href="${ART['./assets/pl/zx-candle.webp']}" x="98.5" y="284" width="163" height="206" clip-path="url(#zxClip)"/>
      <rect id="zxWax" x="0" y="0" width="0" height="0" fill="none"/><rect id="zxWaxHi" x="0" y="0" width="0" height="0" fill="none"/><path id="zxWick" d="" fill="none"/>` : `<ellipse cx="180" cy="440" rx="44" ry="10" fill="#B8863A"/><path d="M146 440 Q180 456 214 440 L206 426 L154 426Z" fill="#E0B050"/>
      <rect id="zxWax" x="164" y="300" width="32" height="126" rx="6" fill="#D8343A"/><rect id="zxWaxHi" x="168" y="300" width="7" height="126" rx="3" fill="#F2787A" opacity=".7"/>
      <path id="zxWick" d="M180 300v-12" stroke="#2A1A10" stroke-width="2"/>`}
      <g id="zxFlame" opacity="0"><ellipse cx="180" cy="270" rx="34" ry="40" fill="#FFE29A" opacity=".25"/><path d="M180 254 C192 270 190 284 180 290 C170 284 168 270 180 254Z" fill="#FFB43A"/><path d="M180 266 C185 274 184 282 180 286 C176 282 175 274 180 266Z" fill="#FFF4C0"/></g>
      <rect x="130" y="240" width="100" height="210" fill="#000" opacity="0"/>
    </g>
    <g id="zxDots" transform="translate(180 560)"></g>
    <text x="180" y="610" text-anchor="middle" class="place-small" fill="#FFF4E0" id="zxToday"></text>`, 'zx-svg');
  const S = (id) => svg.querySelector('#' + id);
  let tick = 0;
  const today = () => (zx.day === dayKey() ? zx.n : 0);
  const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  function paint() {
    const r = zx.run, now = Date.now();
    const left = r ? r.t0 + r.mins * 60000 - now : 0, k = r ? Math.max(0, Math.min(1, left / (r.mins * 60000))) : 1;
    const h = 20 + 106 * k, y = 426 - h;
    S('zxWax').setAttribute('y', y.toFixed(1)); S('zxWax').setAttribute('height', h.toFixed(1));
    S('zxWaxHi').setAttribute('y', y.toFixed(1)); S('zxWaxHi').setAttribute('height', h.toFixed(1));
    S('zxWick').setAttribute('d', `M180 ${y.toFixed(1)}v-12`);
    const cr = S('zxClipR'); if (cr) { const top = r ? y : 268; cr.setAttribute('y', top.toFixed(1)); cr.setAttribute('height', (520 - top).toFixed(1)); }
    S('zxFlame').setAttribute('transform', `translate(0 ${(y - 300).toFixed(1)})`);
    S('zxFlame').setAttribute('opacity', r ? '1' : '0');
    S('zxTime').textContent = r ? fmt(left) : `${zx.pick || 25}:00`;
    S('zxSub').textContent = r ? `專心讀書中・${r.mins} 分鐘` : '點蠟燭開始計時';
    const n = today();
    S('zxDots').innerHTML = Array.from({ length: Math.max(4, n) }, (_, i) => `<g transform="translate(${(i - (Math.max(4, n) - 1) / 2) * 30} 0)"><circle r="11" fill="${i < n ? '#D8343A' : 'none'}" stroke="#FFE08A" stroke-width="2"/>${i < n ? '<path d="M0 -14v-5" stroke="#FFB43A" stroke-width="3" stroke-linecap="round"/>' : ''}</g>`).join('');
    S('zxToday').textContent = `今天燒完 ${n} 根・總共讀了 ${zx.mins} 分鐘`;
  }
  function check() {
    const r = zx.run; if (!r) return;
    if (Date.now() >= r.t0 + r.mins * 60000) finish();
  }
  function finish() {
    const r = zx.run; zx.run = null;
    if (zx.day !== dayKey()) { zx.day = dayKey(); zx.n = 0; }
    zx.n++; zx.mins += r.mins; streakOf(zx, dayKey); save();
    sfx.chime(); sfx.buzz?.([30, 60, 30]);
    burst('spark', 180, 300, reduce ? 4 : 18);
    if (zx.n <= ZX_PAY_MAX) wallet.earn(ZX_PAY, '番茄鐘', 180, 250);
    paint();
    say(`一根蠟燭燒完了，專心了 <b>${r.mins} 分鐘</b>！${pick(ZX_CHEER)}${zx.n <= ZX_PAY_MAX ? `福氣 +${ZX_PAY}。` : ''}今天第 ${zx.n} 根，連續 ${zx.streak} 天來自習。`, 'god');
    setTimeout(() => maybeMini('studymate', { doneLabel: '加油' }, null, .5), 3000);
  }
  function choose() {
    if (zx.run) { say(`蠟燭還在燒，剩 <b>${fmt(zx.run.t0 + zx.run.mins * 60000 - Date.now())}</b>。可以先離開，時間到回來就會算。`, 'god'); return; }
    const body = openSheet('點一根讀書蠟燭', `<p class="hint">蠟燭燒完就是讀完一段。中間可以離開這個畫面，回來時間到了就算數。</p>
      <div class="row">${ZX_MINS.map((m) => `<button type="button" class="btn ${m === 25 ? 'gold' : 'ghost'}" data-m="${m}">${m} 分鐘${m === 25 ? '（番茄鐘）' : ''}</button>`).join('')}</div>`);
    body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      closeSheet(); light(+b.dataset.m);
    });
  }
  function light(mins) {
    zx.run = { t0: Date.now(), mins }; zx.pick = mins; save();
    sfx.pop(); emit('spark', 180, 286); cam?.zoom?.(180, 330, 260);
    setTimeout(() => cam?.reset?.(700), 900);
    paint();
    say(`蠟燭點上了，<b>${mins} 分鐘</b>專心讀書。手機放旁邊，燒完會叮一聲。`, 'god');
  }
  function quit() {
    if (!zx.run) { say('還沒點蠟燭喔。點桌上的紅蠟燭開始。', 'god'); return; }
    zx.run = null; save(); paint(); sfx.knock();
    say('蠟燭先吹熄了。沒關係，累了就休息，等一下再點一根。', 'god');
  }
  function log() {
    openSheet('讀書紀錄', `<p>今天燒完 <b>${today()}</b> 根蠟燭，總共專心讀了 <b>${zx.mins}</b> 分鐘。</p>
      <p>來自習 <b>${zx.total}</b> 天，連續 <b>${zx.streak}</b> 天。</p>
      <p class="hint">每天前 ${ZX_PAY_MAX} 根各有福氣 +${ZX_PAY}。讀 25 分鐘、休息 5 分鐘，最不容易累。</p>`);
  }
  S('zxCandle').addEventListener('click', choose);
  S('zxCandle').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
  $('#zxBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-zx]'); if (!b) return;
    ({ light: choose, quit, log })[b.dataset.zx]();
  });
  return {
    enter() {
      check(); paint();
      clearInterval(tick); tick = setInterval(() => { check(); paint(); S('zxFlame').setAttribute('opacity', zx.run ? (0.85 + Math.random() * .15).toFixed(2) : '0'); }, 1000);
      if (!zx.run) say('伴讀自習室：點桌上的<b>紅蠟燭</b>，選要讀多久，蠟燭燒完就是讀完一段。', 'god');
      else say(`蠟燭還在燒，剩 <b>${fmt(zx.run.t0 + zx.run.mins * 60000 - Date.now())}</b>，繼續加油。`, 'god');
    },
    leave() { clearInterval(tick); tick = 0; },
  };
}

/* ================= 睡前熄燈室：擦心鏡、敲磬、慢慢變暗 ================= */
const DUST = [[132, 196], [164, 172], [204, 180], [232, 214], [150, 236], [196, 226], [226, 268], [134, 280], [172, 300], [212, 312], [178, 260], [246, 244]];
const XD_PAY = 5;
const NIGHT_BLESSINGS = [
  '願今晚的心，像燈火一樣安穩。',
  '把今天放回枕邊，明早再慢慢拿起來。',
  '願你所掛念的人，也有一盞平安燈。',
  '夜深了，辛苦的心可以先歇一歇。',
  '願一覺醒來，眉間比今晚更寬。',
];
export function initSleep(api) {
  const { $, state, save, say, sfx, burst, emit, openSheet, dayKey, cam } = api;
  const xd = state.xd || (state.xd = { last: '', streak: 0, total: 0 });
  // 有 Gemini 背景時，心鏡在右邊一點、小一點
  const ART_BG = !!A('xd-bg'), MS = ART_BG ? .8 : 1;
  const MIRROR = ART_BG ? [238, 223] : [190, 244], BELL = [262, 486], CLOTH_REST = [76, 590];
  const DU = DUST.map(([x, y]) => [MIRROR[0] + (x - 190) * MS, MIRROR[1] + (y - 244) * MS]);
  const svg = mount($('#xdHost'), `${bgOr('xd', `${BG('#2C2848', '#16132A', 'xdBg')}
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 67) % 340 + 10}" cy="${(i * 41) % 130 + 20}" r="${i % 3 ? 1.2 : 1.8}" fill="#FFF3C0" opacity=".7"/>`).join('')}
    <rect x="0" y="420" width="360" height="225" fill="#3A2E3A"/><rect x="20" y="430" width="320" height="18" rx="4" fill="#5A4250"/>
    <g transform="translate(${MIRROR[0]} ${MIRROR[1]})"><circle r="104" fill="#8A6A3A"/><circle r="94" fill="#C8B080"/><circle r="88" fill="#9EB8D0"/></g>`)}
    <g transform="translate(${MIRROR[0]} ${MIRROR[1]}) scale(${MS})"><circle id="xdGlow" r="88" fill="#E8F4FF" opacity="0"/><path d="M-50 -50 Q-20 -70 10 -60" stroke="#FFF" stroke-width="6" opacity=".35" fill="none" stroke-linecap="round"/></g>
    <text x="${MIRROR[0]}" y="${MIRROR[1] + 128}" text-anchor="middle" class="place-small" fill="#E8E0FF">心鏡</text>
    <g id="xdDust">${smudgeDefs('xdSm', '#5E5868')}${DU.map(([x, y], i) => `<g class="xd-dust" transform="translate(${x} ${y}) scale(${MS})">${smudge('xdSm', 17 + (i % 3) * 4, i, '#3E3848')}</g>`).join('')}</g>
    <g transform="translate(96 472)"><ellipse cx="0" cy="10" rx="20" ry="5" fill="#2A1A10" opacity=".5"/>${pic('xd-lamp', -26, -14, 52, 35, '<path d="M-14 8 Q0 18 14 8 L10 -2 L-10 -2Z" fill="#C8963E"/>')}<g id="xdLamp"><ellipse cx="0" cy="-16" rx="18" ry="20" fill="#FFD27A" opacity=".18"/><path d="M0 -24 C5 -17 5 -11 0 -7 C-5 -11 -5 -17 0 -24Z" fill="#FFB43A"/><path d="M0 -18 C2 -14 2 -11 0 -9 C-2 -11 -2 -14 0 -18Z" fill="#FFF1B8"/></g></g>
    <g id="xdBell" class="place-hit" tabindex="0" role="button" aria-label="敲磬">${pic('xd-bell', BELL[0] - 60, BELL[1] - 40, 120, 90, `<ellipse cx="${BELL[0]}" cy="${BELL[1] + 30}" rx="50" ry="12" fill="#8A2A2A"/><path d="M${BELL[0] - 40} ${BELL[1] - 10} Q${BELL[0]} ${BELL[1] + 50} ${BELL[0] + 40} ${BELL[1] - 10}Z" fill="#B8863A"/><ellipse cx="${BELL[0]}" cy="${BELL[1] - 10}" rx="40" ry="9" fill="#6A4A20"/><ellipse cx="${BELL[0]}" cy="${BELL[1] - 11}" rx="34" ry="6" fill="#3A2A12"/>`)}<rect x="${BELL[0] - 60}" y="${BELL[1] - 40}" width="120" height="90" fill="#000" opacity="0"/></g>
    <g id="xdMallet" transform="translate(320 470) rotate(30)">${pic('xd-mallet', -12, -60, 24, 68, '<rect x="-3" y="-44" width="6" height="50" rx="3" fill="#7A4A22"/><rect x="-9" y="-56" width="18" height="16" rx="5" fill="#E0D0B0"/>')}</g>
    <g id="xdRings"></g>
    <g id="xdCloth" class="place-hit" tabindex="0" role="button" aria-label="拿抹布擦心鏡">${pic('xd-cloth', -30, -24, 60, 48, '<rect x="-26" y="-18" width="52" height="36" rx="8" fill="#F4ECDC" stroke="#C9B48A" stroke-width="2"/><path d="M-18 -8h36M-18 2h36M-18 12h26" stroke="#D8C8A8" stroke-width="2"/>')}<rect x="-40" y="-36" width="80" height="72" fill="#000" opacity="0"/></g>
    <text id="xdStep" x="180" y="404" text-anchor="middle" class="place-sign" fill="#FFE08A"></text>
    <rect id="xdDark" width="360" height="645" fill="#05040C" opacity="0" pointer-events="none"/>
    <text id="xdBreath" x="190" y="256" text-anchor="middle" class="xd-breath" opacity="0"></text>`, 'xd-svg');
  const S = (id) => svg.querySelector('#' + id);
  const dust = [...svg.querySelectorAll('.xd-dust')].map((el, i) => ({ el, x: DU[i][0], y: DU[i][1], a: .85 }));
  let phase = 'idle', hits = 0, lastHit = 0, run = 0, cloth = [...CLOTH_REST];
  const moveCloth = (x, y) => { cloth = [x, y]; put(S('xdCloth'), x, y); };
  function reset() {
    run++; phase = 'wipe'; hits = 0; lastHit = 0;
    dust.forEach((d) => { d.a = .85; d.el.setAttribute('opacity', '1'); });
    moveCloth(...CLOTH_REST); S('xdCloth').style.display = '';
    S('xdGlow').setAttribute('opacity', '0'); S('xdDark').setAttribute('opacity', '0'); S('xdBreath').setAttribute('opacity', '0');
    S('xdLamp').setAttribute('transform', ''); S('xdStep').textContent = '一、擦去心鏡上的灰塵';
    document.body.classList.remove('xd-night');
    say('睡前一分鐘。先拿<b>左下角的抹布</b>，把心鏡上灰灰的點點擦乾淨，像把今天的煩心事擦掉。', 'god');
  }
  dragger(svg, S('xdCloth'), {
    onDown: () => phase === 'wipe',
    onMove(x, y, first) {
      moveCloth(x, y); if (first) cam?.zoom?.(MIRROR[0], MIRROR[1] + 30, 280);
      for (const d of dust) if (d.a > 0 && Math.hypot(d.x - x, d.y - y) < 34) {
        d.a = d.a - .12; if (d.a < .03) d.a = 0; d.el.setAttribute('opacity', (d.a / .85).toFixed(2));
        if (d.a === 0) { emit('spark', d.x, d.y); sfx.pop(); }
      }
      const left = dust.filter((d) => d.a > 0).length;
      S('xdGlow').setAttribute('opacity', ((1 - left / dust.length) * .45).toFixed(2));
      if (!left && phase === 'wipe') wiped();
    },
    onUp() { if (phase === 'wipe') { cam?.reset?.(300); tween(300, (k) => moveCloth(cloth[0] + (CLOTH_REST[0] - cloth[0]) * k, cloth[1] + (CLOTH_REST[1] - cloth[1]) * k)); } },
  });
  function wiped() {
    phase = 'bell'; cam?.reset?.(500); S('xdCloth').style.display = 'none';
    burst('spark', MIRROR[0], MIRROR[1], reduce ? 3 : 14); sfx.chime();
    S('xdStep').textContent = '二、慢慢敲磬三下';
    say('心鏡亮了。接著<b>點右邊的磬</b>，敲三下。每一下都等聲音慢慢散掉，再敲下一下。', 'god');
  }
  function ring() {
    if (phase !== 'bell') return;
    const now = performance.now();
    if (hits && now - lastHit < 1800) { say('還在響呢…等聲音<b>慢慢散掉</b>再敲。', 'god'); return; }
    hits++; lastHit = now; sfx.bowl(); sfx.buzz?.(12);
    const m = S('xdMallet');
    tween(160, (k) => m.setAttribute('transform', `translate(${320 - k * 30} ${470 - k * 10}) rotate(${30 - k * 50})`)).then(() => tween(400, (k) => m.setAttribute('transform', `translate(${290 + k * 30} ${460 + k * 10}) rotate(${-20 + k * 50})`)));
    const g = document.createElementNS(NS, 'ellipse');
    g.setAttribute('cx', BELL[0]); g.setAttribute('cy', BELL[1] - 10); g.setAttribute('fill', 'none'); g.setAttribute('stroke', '#FFE08A'); g.setAttribute('stroke-width', '2');
    S('xdRings').appendChild(g);
    tween(1800, (k) => { g.setAttribute('rx', (40 + k * 120).toFixed(1)); g.setAttribute('ry', (9 + k * 30).toFixed(1)); g.setAttribute('opacity', (1 - k).toFixed(2)); }).then(() => g.remove());
    emit('text', BELL[0], BELL[1] - 60, { text: ['一', '二', '三'][hits - 1], color: '#FFE08A', life: 1.2, vy: -20 });
    if (hits >= 3) { phase = 'dim'; setTimeout(dim, 1600); }
  }
  S('xdBell').addEventListener('click', ring);
  S('xdBell').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring(); } });
  S('xdCloth').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && phase === 'wipe') { e.preventDefault(); dust.forEach((d) => { d.a = 0; d.el.setAttribute('opacity', '0'); }); wiped(); } });
  function dim() {
    const my = run;
    const dayNum = [...dayKey()].reduce((n, c) => n + c.charCodeAt(0), 0);
    const blessing = NIGHT_BLESSINGS[dayNum % NIGHT_BLESSINGS.length];
    S('xdStep').textContent = '三、跟著呼吸，慢慢變暗';
    say('跟著字慢慢呼吸。畫面會越來越暗，暗了就把手機放下，晚安。', 'god');
    const B = S('xdBreath'); const words = ['吸氣…', '吐氣…', '吸氣…', '吐氣…', '吸氣…', '吐氣…'];
    words.forEach((w, i) => setTimeout(() => { if (my !== run) return; B.textContent = w; tween(1800, (k) => B.setAttribute('opacity', Math.sin(k * Math.PI).toFixed(2)), (k) => k); }, i * 2000));
    tween(12000, (k) => { if (my !== run) return; S('xdDark').setAttribute('opacity', (k * .82).toFixed(3)); S('xdLamp').setAttribute('transform', `scale(${(1 - k * .6).toFixed(3)})`); }, (k) => k)
      .then(() => {
        if (my !== run) return;
        phase = 'done'; B.textContent = '晚安'; B.setAttribute('opacity', '1');
        xd.blessing = { date: dayKey(), text: blessing };
        const first = streakOf(xd, dayKey); save();
        if (first) wallet.earn(XD_PAY, '睡前熄燈', 180, 330);
        document.body.classList.add('xd-night');
        say(`晚安。${first ? `今天的熄燈儀式完成，福氣 +${XD_PAY}。` : ''}<br><b>${blessing}</b><br>已經連續 <b>${xd.streak}</b> 天好好睡前放鬆。點一下畫面就會亮回來。`, 'god');
        setTimeout(() => maybeMini('lightsout', { doneLabel: '晚安' }, null, .5), 3000);
      });
  }
  document.addEventListener('pointerdown', () => { if (document.body.classList.contains('xd-night')) document.body.classList.remove('xd-night'); }, true);
  $('#xdBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-xd]'); if (!b) return;
    if (b.dataset.xd === 'start') reset();
    else openSheet('睡前紀錄', `<p>睡前熄燈 <b>${xd.total}</b> 天，連續 <b>${xd.streak}</b> 天。</p>${xd.blessing ? `<p><b>最近的晚安句</b><br>${xd.blessing.text}</p>` : ''}<p class="hint">每天第一次做完福氣 +${XD_PAY}。擦心鏡、敲三下磬、跟著呼吸，大約一分鐘，做完就把手機放下吧。</p>`);
  });
  return {
    enter() { reset(); },
    leave() { run++; phase = 'idle'; document.body.classList.remove('xd-night'); },
  };
}

/* ================= 媽祖遶境看板：步數換隨香公里 ================= */
// 大甲媽遶境的主要停駕點（公里數是大約的累計距離）
const RJ_STOPS = [
  { km: 0, name: '大甲鎮瀾宮', line: '起駕！神轎從大甲出發，鞭炮聲響個不停。' },
  { km: 38, name: '彰化南瑤宮', line: '進了彰化，路邊的阿伯請大家喝涼水。' },
  { km: 62, name: '員林福寧宮', line: '員林的香客好多，有人在發平安餅。' },
  { km: 88, name: '北斗奠安宮', line: '北斗肉圓的香味飄過來了。' },
  { km: 108, name: '西螺福興宮', line: '過了西螺大橋，進入雲林。' },
  { km: 170, name: '新港奉天宮', line: '到新港了！媽祖在這裡祝壽，大家一起拜拜。' },
  { km: 232, name: '西螺（回程）', line: '回程了，腳有點痠，但心裡很滿。' },
  { km: 300, name: '彰化（回程）', line: '快到家了，路上的人都說「媽祖辛苦了」。' },
  { km: 340, name: '回鑾大甲', line: '回鑾！走完一整趟遶境，好厲害。' },
];
const RJ_MAP = [66, 186, 216, 346]; // 看板上的台灣地圖（mini/map-taiwan）位置 x,y,w,h
const RJ_LAP = 340, STEP_KM = .0007; // 一步大約 70 公分
const RJ_PATH = [[156, 294], [144, 314], [152, 328], [142, 342], [134, 356], [126, 392], [160, 360], [170, 320], [156, 294]]; // 看板上的路線：照看板底圖台灣的位置擺（大甲在台中海線、新港在嘉義；回程走東邊一條平行線，最後回到大甲）
export function initBoard(api) {
  const { $, state, save, say, sfx, burst, openSheet, closeSheet, dayKey, esc } = api;
  const rj = state.rj || (state.rj = { km: 0, laps: 0, log: {}, stop: 0 });
  const stopXY = (i) => RJ_PATH[i];
  const svg = mount($('#rjHost'), `${bgOr('rj', `${BG('#F6E6C8', '#E6C894', 'rjBg')}
    <rect x="18" y="60" width="324" height="520" rx="14" fill="#8A2A22"/><rect x="30" y="72" width="300" height="496" rx="8" fill="#FFF6E2"/>`)}
    ${A('rj-bg') ? '' : '<text x="180" y="108" text-anchor="middle" class="place-sign">三月瘋媽祖・隨香看板</text>'}
    <g transform="${A('rj-bg') ? 'translate(42 50) scale(.82)' : ''}">
    ${miniUrl('map-taiwan') ? `<image href="${miniUrl('map-taiwan')}" x="${RJ_MAP[0]}" y="${RJ_MAP[1]}" width="${RJ_MAP[2]}" height="${RJ_MAP[3]}" preserveAspectRatio="xMidYMid meet"/>` : ''}
    <path d="M${RJ_PATH.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#E8C690" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path id="rjDone" fill="none" stroke="#E0443E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    ${RJ_STOPS.slice(0, -1).map((s, i) => `<g transform="translate(${RJ_PATH[i][0]} ${RJ_PATH[i][1]})"><circle r="6" fill="#FFF6E2" stroke="#C8302A" stroke-width="2.4" class="rj-stop" id="rjS${i}"/><text x="${i > 5 ? 12 : -12}" y="4" text-anchor="${i > 5 ? 'start' : 'end'}" class="place-small">${s.name}</text></g>`).join('')}
    <g id="rjSedan">${pic('rj-sedan', -22, -38, 44, 44, '<ellipse cx="0" cy="4" rx="16" ry="4" fill="#000" opacity=".2"/><rect x="-11" y="-22" width="22" height="22" rx="3" fill="#E0443E" stroke="#8A2A22" stroke-width="1.6"/><path d="M-15 -22 L0 -32 L15 -22Z" fill="#F3C64A" stroke="#8A2A22" stroke-width="1.4"/><rect x="-6" y="-17" width="12" height="10" fill="#FFE08A"/><path d="M-20 -4h40" stroke="#7A4A22" stroke-width="3" stroke-linecap="round"/>')}</g>
    </g>
    <text id="rjKm" x="180" y="610" text-anchor="middle" class="rj-km"></text>
    <text id="rjNext" x="180" y="634" text-anchor="middle" class="place-small"></text>`, 'rj-svg');
  const S = (id) => svg.querySelector('#' + id);
  // 這一趟走到哪：回傳座標和已走過的折線
  function at(km) {
    const k = km % RJ_LAP; let i = 0;
    while (i < RJ_STOPS.length - 2 && k >= RJ_STOPS[i + 1].km) i++;
    const a = RJ_STOPS[i], b = RJ_STOPS[i + 1], t = (k - a.km) / (b.km - a.km);
    const [x0, y0] = stopXY(i), [x1, y1] = stopXY(i + 1);
    const pts = RJ_PATH.slice(0, i + 1).concat([[x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]]);
    return { i, pos: pts[pts.length - 1], pts };
  }
  function paint() {
    const { i, pos, pts } = at(rj.km);
    S('rjDone').setAttribute('d', 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L'));
    put(S('rjSedan'), pos[0], pos[1]);
    RJ_STOPS.slice(0, -1).forEach((_, j) => S('rjS' + j).setAttribute('fill', j <= i ? '#F3C64A' : '#FFF6E2'));
    const lapKm = rj.km % RJ_LAP, nx = RJ_STOPS[i + 1];
    S('rjKm').textContent = `隨香 ${lapKm.toFixed(1)}／${RJ_LAP} 公里${rj.laps ? `・已走完 ${rj.laps} 趟` : ''}`;
    S('rjNext').textContent = `下一站 ${nx.name}，還有 ${(nx.km - lapKm).toFixed(1)} 公里`;
  }
  function addSteps(steps) {
    const t = dayKey(), before = rj.log[t] || 0;
    steps = Math.max(0, Math.min(60000, Math.round(steps)));
    const add = (steps - before) * STEP_KM; // 今天改數字只算差額
    rj.log[t] = steps;
    const keys = Object.keys(rj.log).sort((a, b) => new Date(a) - new Date(b)); while (keys.length > 60) delete rj.log[keys.shift()];
    const fromKm = rj.km; rj.km = Math.max(0, rj.km + add);
    const passed = [];
    const lap0 = Math.floor(fromKm / RJ_LAP), lap1 = Math.floor(rj.km / RJ_LAP);
    for (let L = lap0; L <= lap1; L++) for (const s of RJ_STOPS.slice(1)) { const at = L * RJ_LAP + s.km; if (at > fromKm && at <= rj.km) passed.push(s); }
    save();
    // 神轎慢慢走過去
    const toKm = rj.km;
    rj.km = fromKm;
    tween(reduce ? 100 : 1400, (k) => { rj.km = fromKm + (toKm - fromKm) * k; paint(); }).then(() => {
      rj.km = toKm;
      let msg = `今天走了 <b>${steps.toLocaleString()}</b> 步，大約 ${(steps * STEP_KM).toFixed(1)} 公里，神轎跟著你往前走。`;
      for (const s of passed) {
        if (s.km === RJ_LAP) { rj.laps++; wallet.earn(88, '走完一趟遶境', 180, 300); msg += `<br><b>${s.line}</b>福氣 +88。`; }
        else { wallet.earn(10, `隨香到${s.name}`, 180, 300); msg += `<br>到了<b>${s.name}</b>：${s.line}福氣 +10。`; }
      }
      save(); paint();
      if (passed.length) { sfx.chime(); burst('spark', ...at(rj.km).pos, reduce ? 4 : 16); } else sfx.pop();
      say(msg, 'god');
      setTimeout(() => maybeMini('raojingstop', { doneLabel: '好了' }, null, .5), 3600);
    });
  }
  function ask() {
    const t = dayKey(), now = rj.log[t] || 0;
    const body = openSheet('今天走了幾步？', `<p class="hint">打開手機的健康或計步 App，看今天走了幾步，填進來。一步大約 70 公分，會換算成隨香公里。${now ? `今天已經記了 ${now.toLocaleString()} 步，改數字只會補差額。` : ''}</p>
      <input id="rjIn" type="number" inputmode="numeric" min="0" max="60000" step="100" value="${now || ''}" placeholder="例如 6000" class="rj-in" aria-label="今天的步數">
      <div class="row">${[3000, 6000, 10000].map((n) => `<button type="button" class="btn ghost" data-n="${n}">${n.toLocaleString()} 步</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn gold" id="rjOk">記下來，跟著神轎走</button></div>`);
    body.addEventListener('click', (e) => {
      const n = e.target.closest('[data-n]'); if (n) { body.querySelector('#rjIn').value = n.dataset.n; return; }
      if (e.target.closest('#rjOk')) {
        const v = +body.querySelector('#rjIn').value;
        if (!(v > 0)) { body.querySelector('#rjIn').focus(); return; }
        closeSheet(); addSteps(v);
      }
    });
  }
  function route() {
    const lapKm = rj.km % RJ_LAP;
    const days = Object.entries(rj.log).slice(-7).map(([d, n]) => `<li>${esc(d.slice(5))}：${n.toLocaleString()} 步</li>`).join('');
    openSheet('遶境路線', `<p>大甲媽祖每年三月遶境，九天八夜、來回大約 ${RJ_LAP} 公里。你每天走路，神轎就跟著往前一點。</p>
      <ul class="ts-list">${RJ_STOPS.map((s) => `<li>${lapKm >= s.km && s.km < RJ_LAP ? '✓' : '・'} ${s.name}（約 ${s.km} 公里）</li>`).join('')}</ul>
      ${days ? `<p><b>最近的步數</b></p><ul class="ts-list">${days}</ul>` : ''}
      <p class="hint">公里數是大約的，真的要去隨香記得穿好走的鞋、多喝水。</p>`);
  }
  $('#rjBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-rj]'); if (!b) return;
    if (b.dataset.rj === 'steps') ask(); else route();
  });
  return {
    enter() {
      paint();
      say(rj.log[dayKey()] ? `今天記了 ${rj.log[dayKey()].toLocaleString()} 步。走更多可以再改數字。` : '媽祖遶境看板：今天走了幾步？按<b>記步數</b>填進來，神轎就跟著你往前走。', 'god');
    },
    leave() {},
  };
}

/* ================= 朱紅牌樓山門：摸石獅、撕農民曆、廟埕鴿子、龍門進、跨門檻 ================= */
// 石獅：面對廟，右邊（龍邊）是公獅踩繡球，左邊（虎邊）是母獅護小獅。每天各摸一次，各說一句今天的話。
const LION_M = [
  '繡球滾一滾，卡住的事今天會鬆一點。',
  '公獅說：該開口的事，今天就開口。',
  '摸過繡球，出門腰挺直，運氣會跟上來。',
  '今天適合把拖了很久的那件小事做完。',
  '公獅說：錢慢慢來，先把身體顧好。',
  '繡球轉一圈：別人的意見聽聽就好，方向你自己定。',
  '今天有人會幫你一把，記得說謝謝。',
  '公獅說：先做最難的那件，下午就輕鬆了。',
  '摸過繡球，今天面試、開會、報告都順。',
  '公獅說：今天不用證明什麼，做好自己的份就好。',
];
const LION_F = [
  '母獅說：今天記得打一通電話給家人。',
  '小獅在打呵欠，提醒你今天早點睡。',
  '母獅說：照顧別人之前，先照顧好自己。',
  '摸過小獅，家裡大小今天都平平安安。',
  '母獅說：今天吃一頓好的，不要隨便打發。',
  '小獅蹭了蹭你：有些話，抱一下就懂了。',
  '母獅說：累了就休息，不是偷懶。',
  '今天適合跟老朋友說聲好久不見。',
  '母獅說：家裡的長輩，今天多陪一下。',
  '小獅滾了一圈：今天會有一件讓你笑出來的小事。',
];
// 廟口農民曆：每天撕一頁，宜三件、忌兩件（生活版，不是真的擇日）
const CAL_YI = ['早點睡', '喝溫開水', '整理抽屜', '跟家人吃飯', '散步十分鐘', '曬太陽', '回一封拖很久的訊息', '說謝謝', '換新床單', '吃一頓熱的', '學一件小事', '洗個熱水澡', '請朋友喝飲料', '收拾桌面', '存一點錢', '把衣服晾好', '去看海', '聽一首老歌', '伸懶腰', '早上吃早餐', '寫下三件感謝的事', '下班準時走', '幫植物澆水', '慢慢吃飯', '跟自己說辛苦了'];
const CAL_JI = ['深夜滑購物網站', '空腹喝咖啡', '跟自己生氣', '熬夜追劇', '話說太滿', '翹腳太久', '把心事悶著', '一直滑手機', '為小事吵架', '比較別人的人生', '亂答應事情', '吃太飽才睡', '忘記喝水', '衝動剁手', '低頭走路不看路'];

/* ---------- 山門一鏡到底：跨過門檻後往上滑，走過廟埕（先拜天公爐）到正殿大門，推開門就進殿 ----------
   背景圖到了放 src/assets/pl/sm-court.webp（廟埕）、sm-door.webp（正殿大門），就會自動換掉程式畫的暫代版。 */
const SM_VP = [180, 330]; // 往前走時畫面放大的中心（遠方的殿門）
const SM_BURNER = [180, 430]; // 廟埕天公爐的位置（有圖時也用這裡當點的範圍）
// 跨門檻的鞋子（從上往下看，鞋尖朝上），上面一個往上的小箭頭
const SHOE = `<path class="sm-foot-arrow" d="M0 -54l-10 11h6v9h8v-9h6z" fill="#F3C64A" stroke="#7A4A22" stroke-width="1.5" stroke-linejoin="round"/>
  ${A('sm-shoe') ? `<image href="${A('sm-shoe')}" x="-15" y="-38" width="30" height="78"/>` : `<ellipse cx="0" cy="2" rx="18" ry="28" fill="#F4EDE0" stroke="#8C7A6A" stroke-width="2"/>
  <path d="M-14 -2Q-15 -24 0 -25Q15 -24 14 -2Q13 18 0 22Q-13 18 -14 -2Z" fill="#D9443A" stroke="#8A2420" stroke-width="1.5"/>
  <path d="M-6 -13h12M-6 -6h12M-6 1h12" stroke="#FFF4E0" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="0" cy="13" rx="7" ry="5" fill="#7A2A22"/>`}`;
// 程式畫的廟埕：遠方正殿、天公爐、金爐、燈籠架、往殿門集中的石板地
const courtCode = () => `${BG('#BFE0F2', '#F6E6C8', 'smCourtBg')}
  <rect x="0" y="330" width="360" height="315" fill="#C9B998"/>
  ${[-260, -150, -60, 20, 100, 200, 290, 420, 560].map((x) => `<path d="M${x} 645L${(180 + (x - 180) * .25).toFixed(1)} 330" stroke="#B3A27E" stroke-width="2"/>`).join('')}
  ${[360, 400, 460, 540].map((y) => `<path d="M0 ${y}h360" stroke="#B3A27E" stroke-width="${(1 + (y - 330) / 90).toFixed(1)}"/>`).join('')}
  <g transform="translate(180 0)">
    <path d="M-120 196Q0 172 120 196L134 178Q0 146 -134 178Z" fill="#2E6A4A" stroke="#1E4A32" stroke-width="2"/>
    <path d="M-138 176Q0 140 138 176" stroke="#F3C64A" stroke-width="4" fill="none"/>
    <path d="M-138 176q-10 -14 -2 -24M138 176q10 -14 2 -24" stroke="#F3C64A" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="0" cy="150" r="7" fill="#E0443E" stroke="#F3C64A" stroke-width="2"/>
    <path d="M-60 158q16 -12 30 0M30 158q16 -12 30 0" stroke="#3E8AC8" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="-110" y="196" width="220" height="134" fill="#B8302A"/>
    <rect x="-110" y="196" width="220" height="12" fill="#E0443E"/>
    ${[-100, -56, 40, 84].map((x) => `<rect x="${x}" y="208" width="16" height="122" fill="#9A2622" stroke="#6A1A16" stroke-width="1.5"/><path d="M${x + 2} 220q12 10 0 20t0 20t0 20t0 20" stroke="#C9C1B1" stroke-width="3" fill="none" opacity=".7"/>`).join('')}
    <rect x="-34" y="226" width="68" height="104" fill="#7A2A1E" stroke="#F3C64A" stroke-width="2"/>
    <rect x="-3" y="228" width="6" height="100" fill="#FFE29A" opacity=".9"/>
    <rect x="-40" y="320" width="80" height="10" fill="#5A2A1A"/>
  </g>
  <g transform="translate(56 392)"><ellipse cx="0" cy="30" rx="30" ry="6" fill="#000" opacity=".15"/>
    <rect x="-22" y="-20" width="44" height="50" rx="4" fill="#C8302A" stroke="#7A1E1A" stroke-width="2"/>
    <path d="M-30 -20L0 -46L30 -20Z" fill="#B88A2A" stroke="#7A5A1A" stroke-width="2"/><circle cx="0" cy="-48" r="4" fill="#F3C64A"/>
    <rect x="-11" y="0" width="22" height="18" rx="3" fill="#3A1A10"/><path d="M-6 16q6 -16 12 0" fill="#FF9A3A"/><text x="0" y="-6" text-anchor="middle" class="sm-court-t">金爐</text></g>
  <g transform="translate(312 300)"><path d="M-26 0v120M26 0v120M-30 0h60" stroke="#7A4A22" stroke-width="4"/>
    ${[-14, 14].map((x) => [24, 66].map((y) => `<path d="M${x} ${y - 16}v4" stroke="#7A4A22" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="11" ry="13" fill="#E0443E" stroke="#B88A2A" stroke-width="1.5"/><rect x="${x - 5}" y="${y + 12}" width="10" height="3" fill="#F3C64A"/>`).join('')).join('')}</g>`;
const burnerCode = () => `<ellipse cx="0" cy="62" rx="70" ry="10" fill="#000" opacity=".18"/>
  <rect x="-62" y="44" width="124" height="18" rx="3" fill="#A89E8A" stroke="#6A645A" stroke-width="2"/>
  <path d="M-40 26l-8 22M40 26l8 22M0 30v18" stroke="#5A3A1A" stroke-width="8" stroke-linecap="round"/>
  <path d="M-52 -14Q-52 34 0 34Q52 34 52 -14Z" fill="#8A6A2A" stroke="#4A3410" stroke-width="2.5"/>
  <rect x="-58" y="-22" width="116" height="10" rx="4" fill="#A8843A" stroke="#4A3410" stroke-width="2"/>
  <path d="M-58 -18q-14 -2 -14 -18q8 0 14 8M58 -18q14 -2 14 -18q-8 0 -14 8" stroke="#4A3410" stroke-width="2.5" fill="#A8843A"/>
  <path d="M-30 -22l-20 -30h100l-20 30Z" fill="#9A7630" stroke="#4A3410" stroke-width="2"/>
  <circle cx="0" cy="-58" r="8" fill="#B88A2A" stroke="#4A3410" stroke-width="2"/>
  <rect x="-22" y="-6" width="44" height="22" rx="3" fill="#6A4A1A"/><text x="0" y="10" text-anchor="middle" class="sm-court-t gold">天公爐</text>`;
// 正殿大門的一扇門：程式畫的 Q 版門神（左秦叔寶白臉、右尉遲恭黑臉）
const leafCode = (side) => {
  const L = side === 'l', x0 = L ? 70 : 180, face = L ? '#F6D9C0' : '#5A3A2E', beard = L ? '#2A1A12' : '#1A0E0A', weap = L ? '#B8BCC4' : '#C8A040';
  const cx = x0 + 55;
  return `<rect x="${x0}" y="150" width="110" height="330" fill="#B8302A" stroke="#6A1A16" stroke-width="2"/>
    ${[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => `<circle cx="${x0 + 22 + c * 33}" cy="${168 + r * 74}" r="4" fill="#F3C64A" stroke="#9A7020" stroke-width="1"/>`).join('')).join('')}
    <g transform="translate(${cx} 320)">
      <path d="M-34 70L-28 4Q0 -8 28 4L34 70Z" fill="#3E6A9A" stroke="#1E3A5A" stroke-width="2"/>
      <path d="M-28 10h56M-30 30h60M-32 50h64" stroke="#F3C64A" stroke-width="3"/>
      <circle cx="0" cy="30" r="9" fill="#F3C64A" stroke="#9A7020" stroke-width="1.5"/>
      <path d="M${L ? 30 : -30} 50L${L ? 40 : -40} -70" stroke="${weap}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="${L ? 30 : -30}" cy="48" r="7" fill="${face}" stroke="#4A2A1A" stroke-width="1.5"/>
      <circle cx="0" cy="-24" r="26" fill="${face}" stroke="#4A2A1A" stroke-width="2"/>
      <path d="M-14 -32l9 3M14 -32l-9 3" stroke="#1A0E0A" stroke-width="3" stroke-linecap="round"/>
      <circle cx="-8" cy="-24" r="3" fill="#1A0E0A"/><circle cx="8" cy="-24" r="3" fill="#1A0E0A"/>
      <path d="M-14 -12Q0 18 14 -12Q8 -6 0 -8Q-8 -6 -14 -12Z" fill="${beard}"/>
      <path d="M-30 -36Q0 -74 30 -36Z" fill="#F3C64A" stroke="#9A7020" stroke-width="2"/>
      <path d="M0 -62q-4 -14 6 -22" stroke="#E0443E" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>
    <circle cx="${L ? x0 + 96 : x0 + 14}" cy="320" r="7" fill="none" stroke="#F3C64A" stroke-width="3"/>`;
};
const doorCode = () => `<rect width="360" height="645" fill="#8A2A20"/>
  <rect x="0" y="40" width="360" height="40" fill="#5A1A12"/>
  <rect x="120" y="92" width="120" height="44" rx="4" fill="#1E3A6A" stroke="#F3C64A" stroke-width="3"/><text x="180" y="122" text-anchor="middle" class="sm-plaque">正殿</text>
  ${[52, 308].map((x) => `<path d="M${x} 80v14" stroke="#5A3A1A" stroke-width="2"/><ellipse cx="${x}" cy="118" rx="24" ry="26" fill="#E0443E" stroke="#B88A2A" stroke-width="2"/><path d="M${x - 24} 118h48" stroke="#B88A2A" stroke-width="1.5"/><rect x="${x - 8}" y="142" width="16" height="6" fill="#F3C64A"/>`).join('')}
  ${[14, 304].map((x) => `<rect x="${x}" y="150" width="42" height="355" fill="#A8A090" stroke="#6A645A" stroke-width="2"/><path d="M${x + 6} 170q30 20 0 40t0 40t0 40t0 40t0 40t0 40t0 40" stroke="#6A8A6A" stroke-width="6" fill="none" opacity=".8"/>`).join('')}
  <defs><radialGradient id="smInGlow" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".6" stop-color="#E0A040"/><stop offset="1" stop-color="#7A3A1A"/></radialGradient></defs>
  <rect x="70" y="150" width="220" height="330" fill="url(#smInGlow)"/>
  <path d="M120 400h120v20h-120z M160 300q20 -40 40 0v100h-40z" fill="#7A3A1A" opacity=".35"/>
  <g id="smLeafl">${leafCode('l')}</g><g id="smLeafr">${leafCode('r')}</g>
  <rect x="60" y="480" width="240" height="26" rx="3" fill="#6A2418" stroke="#3A120C" stroke-width="2"/>
  <rect x="0" y="506" width="360" height="139" fill="#B8AC94"/><path d="M0 540h360M0 590h360M90 506v139M180 506v139M270 506v139" stroke="#A0947C" stroke-width="2"/>`;
// 有正殿大門的圖：整張當背景，兩扇門（x70–180、180–290，y150–480）各自剪下來當門板，推開時露出後面的燭光
const DOOR_ART = { x0: 55, x1: 305, y0: 192, y1: 452 }; // Gemini 大門圖上兩扇門的範圍（中縫在 x180）
const doorArt = (u) => `<defs><clipPath id="smClipL"><rect x="${DOOR_ART.x0}" y="${DOOR_ART.y0}" width="${180 - DOOR_ART.x0}" height="${DOOR_ART.y1 - DOOR_ART.y0}"/></clipPath><clipPath id="smClipR"><rect x="180" y="${DOOR_ART.y0}" width="${DOOR_ART.x1 - 180}" height="${DOOR_ART.y1 - DOOR_ART.y0}"/></clipPath>
  <radialGradient id="smInGlow" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".6" stop-color="#E0A040"/><stop offset="1" stop-color="#7A3A1A"/></radialGradient></defs>
  <image href="${u}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>
  <rect x="${DOOR_ART.x0}" y="${DOOR_ART.y0}" width="${DOOR_ART.x1 - DOOR_ART.x0}" height="${DOOR_ART.y1 - DOOR_ART.y0}" fill="url(#smInGlow)"/>
  <g id="smLeafl"><image href="${u}" width="360" height="645" preserveAspectRatio="xMidYMid slice" clip-path="url(#smClipL)"/></g>
  <g id="smLeafr"><image href="${u}" width="360" height="645" preserveAspectRatio="xMidYMid slice" clip-path="url(#smClipR)"/></g>`;
const walkSvg = () => `<g id="smWalk" style="display:none">
    <g id="smCourt">${A('sm-court') ? `<image href="${A('sm-court')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : courtCode()}
      <g id="smBurner" class="place-hit" transform="translate(${SM_BURNER[0]} ${SM_BURNER[1]})" tabindex="0" role="button" aria-label="對天公爐拜一拜">${A('sm-court') ? '' : burnerCode()}
        <ellipse id="smBurnerRing" cx="0" cy="0" rx="78" ry="78" fill="none" stroke="#F3C64A" stroke-width="4" opacity="0"/>
        <rect x="-80" y="-90" width="160" height="170" fill="#000" opacity="0"/></g></g>
    <g id="smDoorS" opacity="0" style="display:none">${A('sm-door') ? doorArt(A('sm-door')) : doorCode()}</g>
    <rect id="smGlow" width="360" height="645" fill="#FFE9B0" opacity="0" pointer-events="none"/>
    <g id="smUp" class="place-hit sm-up" transform="translate(180 586)" tabindex="0" role="button" aria-label="往前走">
      <rect x="-70" y="-40" width="140" height="64" rx="14" fill="#000" opacity="0"/>
      <g class="sm-up-arrows">${[0, 1, 2].map((i) => `<path d="M-14 ${-6 - i * 12}l14 -12l14 12" stroke="#FFF4E0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${1 - i * .25}"/>`).join('')}</g>
      <text y="14" text-anchor="middle" class="sm-up-t">往上滑，往前走</text></g>
  </g>`;

export function initGate(api) {
  const { $, state, save, say, sfx, burst, emit, openSheet, dayKey, cam, me, goHall, daily, lunar } = api;
  const sm = state.sm || (state.sm = { last: '', streak: 0, total: 0 });
  const SILL = 452; // 門檻的高度
  const ME = [240, 560]; // 選對龍門之後人站的位置（不要擋到右下角的公獅）
  const LIONS = { f: { x: 50, y: 594, name: '母獅', part: '小獅' }, m: { x: 310, y: 594, name: '公獅', part: '繡球' } };
  const CAL = [30, 266]; // 農民曆掛在左邊柱子上（門名「虎門」下面，不要疊到字）
  const PIGEONS = [[104, 606, 1], [134, 618, -1], [222, 612, 1], [252, 602, -1]];
  const DOORS = [{ id: 'tiger', x: 70, name: '虎門' }, { id: 'mid', x: 180, name: '中門' }, { id: 'dragon', x: 290, name: '龍門' }];
  const GATE_ROUTES = [
    ['迎福路線', '摸公獅繡球・撕今日農民曆・走龍門', '把今天最想完成的一件小事帶進廟裡。'],
    ['安家路線', '摸母獅小獅・整衣靜心・走龍門', '把家人和自己的平安，安安穩穩帶進來。'],
    ['清心路線', '兩邊石獅都摸・看一眼宜忌・走龍門', '先把腳步放慢，再開始今天的參拜。'],
  ];
  const seed = (salt) => { let h = 2166136261; for (const c of `${salt}|${dayKey()}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };
  const pickN = (arr, n, salt) => { const r = seed(salt), a = [...arr], out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
  const dayOf = (d = new Date()) => d.getDate();
  const todayRoute = () => GATE_ROUTES[Math.floor(seed('gate-route')() * GATE_ROUTES.length)];

  // 程式畫的石獅（之後有 Gemini 圖 sm-lion-m / sm-lion-f 就換掉）；原點在底座中間
  const lionCode = (k) => {
    const s = k === 'm' ? -1 : 1; // 公獅在右邊、臉朝左；母獅在左邊、臉朝右
    const paw = k === 'm'
      ? `<g class="sm-rub-part"><circle cx="${-24 * -s}" cy="-30" r="13" fill="#D9CFBC" stroke="#8C8272" stroke-width="2"/><path d="M${-24 * -s - 9} -34q9 6 18 0M${-24 * -s - 9} -26q9 -6 18 0" stroke="#A89C86" stroke-width="1.6" fill="none"/></g>`
      : `<g class="sm-rub-part"><circle cx="${24 * s}" cy="-30" r="11" fill="#D9CFBC" stroke="#8C8272" stroke-width="2"/><circle cx="${24 * s - 4}" cy="-32" r="1.6" fill="#5A5048"/><circle cx="${24 * s + 4}" cy="-32" r="1.6" fill="#5A5048"/><path d="M${24 * s - 3} -26q3 2 6 0" stroke="#5A5048" stroke-width="1.4" fill="none"/></g>`;
    return `<rect x="-42" y="-22" width="84" height="22" rx="4" fill="#9A9488" stroke="#6A645A" stroke-width="2"/>
      <ellipse cx="0" cy="-40" rx="30" ry="24" fill="#C9C1B1" stroke="#8C8272" stroke-width="2"/>
      <circle cx="0" cy="-74" r="30" fill="#B5AB98" stroke="#8C8272" stroke-width="2"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 25).toFixed(1)}" cy="${(-74 + Math.sin(a) * 25).toFixed(1)}" r="7" fill="#A89E8A"/>`; }).join('')}
      <circle cx="${4 * s}" cy="-72" r="19" fill="#DAD2C2"/>
      <g class="sm-eyes"><circle cx="${4 * s - 7}" cy="-77" r="4" fill="#3E342C"/><circle cx="${4 * s + 7}" cy="-77" r="4" fill="#3E342C"/><circle cx="${4 * s - 6}" cy="-78.5" r="1.3" fill="#FFF"/><circle cx="${4 * s + 8}" cy="-78.5" r="1.3" fill="#FFF"/></g>
      <ellipse cx="${4 * s}" cy="-68" rx="5" ry="3.5" fill="#8C7A6A"/><path d="M${4 * s - 8} -61q8 6 16 0" stroke="#5A4A3E" stroke-width="2" fill="#C8504A"/>
      ${paw}`;
  };
  const lionG = (k) => { const L = LIONS[k]; return `<g id="smLion${k}" class="place-hit sm-lion" data-lion="${k}" transform="translate(${L.x} ${L.y})" tabindex="0" role="button" aria-label="摸摸${L.name}">
      <ellipse cx="0" cy="2" rx="46" ry="7" fill="#000" opacity=".18"/>
      <g class="sm-lion-body">${pic(`sm-lion-${k}`, -48, -112, 96, 116, lionCode(k))}</g>
      <circle class="sm-ring-bg" cx="0" cy="-56" r="40" fill="none" stroke="#FFF4E0" stroke-width="5" opacity="0"/>
      <circle class="sm-ring" cx="0" cy="-56" r="40" fill="none" stroke="#F3C64A" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 252" transform="rotate(-90 0 -56)" opacity="0"/>
      <g class="sm-done" opacity="0"><circle cx="${k === 'm' ? -34 : 34}" cy="-104" r="11" fill="#C8302A" stroke="#FFF4E0" stroke-width="2"/><path d="M${k === 'm' ? -39 : 29} -104l4 4 7 -8" stroke="#FFF4E0" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
      <rect x="-48" y="-118" width="96" height="124" fill="#000" opacity="0"/></g>`; };
  const calCode = () => `<path d="M0 -14 L-14 6 M0 -14 L14 6" stroke="#6A4A2A" stroke-width="1.6"/><circle cx="0" cy="-14" r="3" fill="#F3C64A"/>
      <rect x="-24" y="4" width="48" height="16" rx="2" fill="#C8302A"/><text x="0" y="16" text-anchor="middle" class="sm-cal-h">農民曆</text>
      <rect x="-22" y="20" width="44" height="46" fill="#F3E6CC" stroke="#B89A6A" stroke-width="1"/>`;
  // 紙面的位置：有 Gemini 圖時對齊圖上的空白紙（sm-cal 208×344 → 52×86）
  const CP = A('sm-cal') ? { x: -21.5, y: 5.5, w: 41.5, h: 53, fill: '#F2E6CE', line: 'none' } : { x: -22, y: 20, w: 44, h: 46, fill: '#FFFBF2', line: '#C8A878' };
  const cy = (k) => (CP.y + CP.h * k).toFixed(1);
  const pageCode = (n) => `<rect x="${CP.x}" y="${CP.y}" width="${CP.w}" height="${CP.h}" fill="${CP.fill}" stroke="${CP.line}" stroke-width="1"/>
      <text x="0" y="${cy(.66)}" text-anchor="middle" class="sm-cal-d">${n}</text><text x="0" y="${cy(.9)}" text-anchor="middle" class="sm-cal-s">宜・忌</text>`;
  const pigeonCode = `<ellipse cx="0" cy="0" rx="9" ry="6" fill="#B8BCC4"/><circle cx="7" cy="-5" r="4.4" fill="#9AA0AA"/><path d="M10 -5l4 1.2-4 1.2z" fill="#E0A440"/><circle cx="8" cy="-6" r="1" fill="#222"/><path d="M-3 -3q-6 -4 -9 2q5 2 9 0z" fill="#8C929C"/><path d="M-1 6v3M3 6v3" stroke="#D07060" stroke-width="1.2"/>`;

  const svg = mount($('#smHost'), `<g id="smGate">${bgOr('sm', `${BG('#BFE0F2', '#F6E6C8', 'smBg')}
    <circle cx="300" cy="80" r="26" fill="#FFF3C0"/>
    <rect x="0" y="470" width="360" height="175" fill="#C8B89A"/><path d="M0 500h360M0 540h360M0 590h360M60 470v175M150 470v175M240 470v175M320 470v175" stroke="#B0A080" stroke-width="2"/>
      <path d="M0 132 Q180 92 360 132 L360 156 L0 156Z" fill="#2E6A4A"/><path d="M-6 132 Q180 86 366 132" stroke="#F3C64A" stroke-width="5" fill="none"/>
      <rect x="10" y="156" width="340" height="40" fill="#C8302A"/><rect x="120" y="160" width="120" height="32" rx="3" fill="#1E3A6A" stroke="#F3C64A" stroke-width="3"/>
      ${[14, 124, 216, 326].map((x) => `<rect x="${x}" y="196" width="20" height="${SILL - 196 + 12}" fill="#B8302A" stroke="#7A1E1A" stroke-width="2"/>`).join('')}
      <rect x="34" y="196" width="90" height="14" fill="#E0443E"/><rect x="236" y="196" width="90" height="14" fill="#E0443E"/><rect x="144" y="196" width="72" height="14" fill="#E0443E"/>
      <rect x="10" y="${SILL}" width="340" height="18" rx="3" fill="#7A4A22" stroke="#4A2A12" stroke-width="2"/>`)}
    <g id="smArch">
      <text x="180" y="184" text-anchor="middle" class="sm-plaque">心靈大廟</text>
      ${DOORS.map((d) => `<g class="place-hit sm-door" data-door="${d.id}" tabindex="0" role="button" aria-label="走${d.name}"><rect x="${d.x - 36}" y="210" width="72" height="${SILL - 210}" fill="#FFF8EA" opacity=".001"/><text x="${d.x}" y="238" text-anchor="middle" class="sm-door-t">${d.name}</text></g>`).join('')}
    </g>
    <g id="smCal" class="place-hit" transform="translate(${CAL[0]} ${CAL[1]})" tabindex="0" role="button" aria-label="撕一頁農民曆，看今天宜什麼">
      ${pic('sm-cal', -26, -18, 52, 86, calCode())}${A('sm-cal') ? '<text x="0" y="1.5" text-anchor="middle" class="sm-cal-h gold">農民曆</text>' : ''}
      <g id="smUnder">${A('sm-cal') ? '' : `<rect x="${CP.x}" y="${CP.y}" width="${CP.w}" height="${CP.h}" fill="${CP.fill}" stroke="${CP.line}" stroke-width="1"/>`}<circle cx="0" cy="${cy(.3)}" r="9" fill="#3E8A4A"/><text x="0" y="${(CP.y + CP.h * .3 + 4).toFixed(1)}" text-anchor="middle" class="sm-cal-yi">宜</text><text id="smUnderT" x="0" y="${cy(.8)}" text-anchor="middle" class="sm-cal-s"></text></g>
      <g id="smPage">${pageCode(dayOf())}</g>
      <rect x="-28" y="-18" width="56" height="92" fill="#000" opacity="0"/>
    </g>
    <g id="smPigeons">${PIGEONS.map(([x, y, f], i) => `<g class="sm-pigeon" data-i="${i}" transform="translate(${x} ${y})"><g class="sm-peck" style="animation-delay:${i * .7}s"><g transform="scale(${f} 1)">${pic('sm-pigeon', -14, -16, 28, 28, pigeonCode)}</g></g></g>`).join('')}
      <rect id="smPigeonHit" class="place-hit" x="86" y="586" width="188" height="44" fill="#000" opacity="0" role="button" aria-label="廟埕的鴿子"/></g>
    ${lionG('f')}${lionG('m')}
    <g id="smMe" transform="translate(180 560)"><ellipse cx="0" cy="34" rx="30" ry="6" fill="#000" opacity=".18"/><circle r="30" fill="#FFF4E0" stroke="#E0A440" stroke-width="3"/><clipPath id="smMeC"><circle r="27"/></clipPath><image id="smMeImg" x="-27" y="-27" width="54" height="54" clip-path="url(#smMeC)" preserveAspectRatio="xMidYMid slice"/></g>
    <g id="smFoot" class="place-hit" style="display:none" tabindex="0" role="button" aria-label="抬腳跨過門檻">${SHOE}<rect x="-34" y="-58" width="68" height="96" fill="#000" opacity="0"/></g>
    </g>${walkSvg()}
    <text id="smTip" x="180" y="506" text-anchor="middle" class="place-small"></text>`, 'sm-svg');
  const S = (id) => svg.querySelector('#' + id);
  let phase = 'door', foot = [ME[0], 520], inSill = 0, slips = 0;
  const FOOT_REST = [ME[0], 530];

  /* ---------- 今天的進度 ---------- */
  const lionDay = () => { if (sm.lionDate !== dayKey()) { sm.lionDate = dayKey(); sm.lionToday = {}; } return sm.lionToday; };
  const calToday = () => sm.calDate === dayKey();
  function paintToday() {
    const lt = lionDay();
    for (const k of ['m', 'f']) S('smLion' + k).querySelector('.sm-done').setAttribute('opacity', lt[k] ? '1' : '0');
    S('smPage').style.display = calToday() ? 'none' : '';
    S('smUnder').style.display = calToday() ? '' : 'none';
    S('smUnderT').textContent = yiji().yi[0].slice(0, 6);
    S('smCal').classList.toggle('sm-new', !calToday());
    for (const k of ['m', 'f']) S('smLion' + k).classList.toggle('sm-new', !lt[k]);
  }
  const learned = () => (sm.total || 0) >= 3; // 跨過 3 天之後，龍門自己亮，不用再考
  const tip = (t, x = 180, y = 506) => { const el = S('smTip'); el.textContent = t; el.setAttribute('x', x); el.setAttribute('y', y); };
  const tipDoor = () => tip(learned() ? '點亮著的龍門進廟' : '進廟要從哪一個門走？點一下門');

  function reset() {
    phase = 'door'; slips = 0; inSill = 0; cam?.reset?.(0); walkReset();
    S('smMeImg').setAttribute('href', me().face); put(S('smMe'), 180, 560); S('smMe').setAttribute('opacity', '1');
    S('smFoot').style.display = 'none'; tipDoor(); paintToday();
    svg.querySelector('.sm-door[data-door="dragon"]').classList.toggle('sm-door-go', learned());
    const lt = lionDay(), route = todayRoute(), todo = [!lt.m || !lt.f ? '<b>摸摸門口的石獅</b>' : '', !calToday() ? '<b>撕一頁農民曆</b>' : ''].filter(Boolean);
    if (curLang === 'en') { // 英文：標籤夾在句子中間時整句翻不到，這裡直接組英文
      const r = route.map((x) => tr(x)), td = [!lt.m || !lt.f ? '<b>pet the stone lions at the door</b>' : '', !calToday() ? '<b>tear off a page of the almanac</b>' : ''].filter(Boolean);
      say(td.length ? `You've reached the Mountain Gate. Today's route is <b>${r[0]}</b>: ${r[1]}. Before entering, ${td.join(' and ')}, then tap the <b>Dragon Gate</b> to go in.`
        : learned() ? `You've reached the Mountain Gate. Today's route is <b>${r[0]}</b>: ${r[2]} The lions are petted and the almanac is torn, so tap the glowing <b>Dragon Gate</b> to enter.`
          : `You've reached the Mountain Gate. Today's route is <b>${r[0]}</b>: ${r[2]} The lions are petted and the almanac is torn. <b>Which gate leads into the temple?</b> Tap a gate.`, 'temple');
      return;
    }
    say(todo.length
      ? `來到山門了。今日是<b>${route[0]}</b>：${route[1]}。進廟前先${todo.join('、')}，再點<b>龍門</b>進廟。`
      : learned() ? `來到山門了。今日是<b>${route[0]}</b>：${route[2]} 石獅摸過、農民曆也撕了，點亮著的<b>龍門</b>進廟吧。` : `來到山門了。今日是<b>${route[0]}</b>：${route[2]} 石獅摸過、農民曆也撕了，<b>進廟要走哪一個門？</b>點一下門。`, 'temple');
  }

  /* ---------- 門、門檻 ---------- */
  function pickDoor(id) {
    if (phase !== 'door') return;
    if (id === 'mid') { sfx.knock(); say('<b>中門</b>是神明走的，平常人不走中門喔。再選一次。', 'temple'); return; }
    if (id === 'tiger') { sfx.knock(); say('<b>虎門</b>是出廟時走的（龍進虎出）。進廟要走另一邊。', 'temple'); return; }
    phase = 'sill'; sfx.pop();
    tween(500, (k) => put(S('smMe'), 180 + (ME[0] - 180) * k, 560));
    svg.querySelector('.sm-door-go')?.classList.remove('sm-door-go');
    say(learned() ? '從<b>龍門</b>進。按住鞋子往上一拉，<b>跨過門檻</b>。' : '對！<b>龍門</b>進、虎門出。接著抬腳<b>跨過門檻</b>：按住鞋子往上拉，要一下子跨過去，<b>不要踩在門檻上</b>。', 'temple');
    tip('按住鞋子往上跨', ME[0], 614);
    setTimeout(() => { S('smFoot').style.display = ''; foot = [...FOOT_REST]; put(S('smFoot'), ...foot); cam?.zoom?.(ME[0], 470, 230); }, 520);
  }
  svg.querySelectorAll('.sm-door').forEach((el) => {
    el.addEventListener('click', () => pickDoor(el.dataset.door));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickDoor(el.dataset.door); } });
  });
  // 腳在門檻那一帶停太久就算踩到
  dragger(svg, S('smFoot'), {
    lift: 40,
    onDown: () => phase === 'sill',
    onMove(x, y) {
      if (phase !== 'sill') return;
      foot = [Math.max(ME[0] - 44, Math.min(ME[0] + 44, x)), Math.min(FOOT_REST[1], y)]; put(S('smFoot'), ...foot);
      const over = foot[1] > SILL - 18 && foot[1] < SILL + 30;
      if (over) { if (!inSill) inSill = performance.now(); else if (performance.now() - inSill > 320) stepped(); }
      else inSill = 0;
      if (foot[1] < SILL - 40) crossed();
    },
    onUp() { if (phase === 'sill') { inSill = 0; tween(250, (k) => put(S('smFoot'), foot[0] + (FOOT_REST[0] - foot[0]) * k, foot[1] + (FOOT_REST[1] - foot[1]) * k)); foot = [...FOOT_REST]; } },
  });
  S('smFoot').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && phase === 'sill') { e.preventDefault(); crossed(); } });
  function stepped() {
    inSill = 0; slips++; sfx.knock(); emit('text', foot[0], SILL - 30, { text: '踩到了', color: '#FFB0B0', life: .9, vy: -30 });
    foot = [...FOOT_REST]; put(S('smFoot'), ...foot);
    say('哎呀，<b>踩到門檻</b>了。門檻是神明的肩膀，要一步<b>跨過去</b>。再試一次，往上拉快一點。', 'temple');
  }
  function crossed() {
    phase = 'in'; S('smFoot').style.display = 'none'; cam?.reset?.(300); tip('');
    sfx.steps?.(2);
    tween(500, (k) => { put(S('smMe'), ME[0], 560 - k * 140, 0, 1 - k * .4); S('smMe').setAttribute('opacity', (1 - k).toFixed(2)); }).then(() => {
      burst('spark', ME[0], 380, reduce ? 4 : 18); sfx.chime();
      const first = streakOf(sm, dayKey);
      const route = todayRoute();
      sm.routes = sm.routes || {};
      sm.routes[route[0]] = (sm.routes[route[0]] || 0) + (first ? 1 : 0);
      sm.lastRoute = { day: dayKey(), name: route[0], text: route[1] };
      save();
      if (first) wallet.earn(3, '跨過山門', ME[0], 340);
      say(`跨進山門了${slips ? '' : '，一次就成功'}！今日完成<b>${route[0]}</b>，${first ? '福氣 +3。' : ''}<b>手指往上滑</b>，往廟裡走。`, 'temple');
      walkStart();
    });
  }

  /* ---------- 一鏡到底：山門 → 廟埕（拜天公爐）→ 正殿大門 → 推門進殿 ---------- */
  // 用畫面放大＋淡入淡出做出「往前走」的感覺；人是第一人稱，不畫自己
  const W = { gate: S('smGate'), court: S('smCourt'), door: S('smDoorS'), walk: S('smWalk'), up: S('smUp'), glow: S('smGlow') };
  const zoomAt = (el, sc, [cx, cy] = SM_VP, dy = 0) => el.setAttribute('transform', sc === 1 && !dy ? '' : `translate(${cx} ${cy + dy}) scale(${sc.toFixed(3)}) translate(${-cx} ${-cy})`);
  let wPhase = '', wBusy = false, courtS = 1, bows = 0, smokeT = 0, wRun = 0;
  const showUp = (on) => { W.up.style.display = on ? '' : 'none'; };
  function walkReset() {
    wRun++; wPhase = ''; wBusy = false; courtS = 1; bows = 0; clearInterval(smokeT);
    W.walk.style.display = 'none'; zoomAt(W.gate, 1); W.gate.setAttribute('opacity', '1');
    zoomAt(W.court, 1); W.court.setAttribute('opacity', '1');
    W.door.style.display = 'none'; W.door.setAttribute('opacity', '0'); zoomAt(W.door, 1); W.glow.setAttribute('opacity', '0');
    for (const k of ['l', 'r']) S('smLeaf' + k)?.setAttribute('transform', '');
    S('smBurnerRing').setAttribute('opacity', '0'); S('smBurner').classList.remove('sm-bow-me');
  }
  // 廟埕的天公爐一直冒煙（照目前放大的倍數算位置）
  const burnerAt = () => [SM_VP[0] + (SM_BURNER[0] - SM_VP[0]) * courtS, SM_VP[1] + (SM_BURNER[1] - SM_VP[1]) * courtS];
  function puffs() { clearInterval(smokeT); const run = wRun; smokeT = setInterval(() => { if (run !== wRun || !wPhase.startsWith('court')) return clearInterval(smokeT); const [x, y] = burnerAt(); emit('smoke', x + (Math.random() - .5) * 20 * courtS, y - 70 * courtS, { size: 2.5 * courtS }); }, reduce ? 900 : 260); }
  function walkStart() {
    wPhase = 'gate'; W.walk.style.display = ''; W.court.setAttribute('opacity', '0'); showUp(true);
    tip('');
  }
  // 往上滑一次＝往前走一步
  async function step() {
    if (wBusy || !wPhase || wPhase === 'bow') { if (wPhase === 'bow') nudgeBow(); return; }
    wBusy = true; showUp(false); sfx.steps?.(3); const run = wRun;
    const ms = reduce ? 200 : 750;
    if (wPhase === 'gate') {
      // 穿過山門：山門放大淡出，廟埕從遠處淡入
      await tween(ms, (k) => { zoomAt(W.gate, 1 + k * 1.6); W.gate.setAttribute('opacity', (1 - k).toFixed(2)); zoomAt(W.court, .85 + k * .15); W.court.setAttribute('opacity', k.toFixed(2)); });
      if (run !== wRun) return;
      W.gate.setAttribute('opacity', '0'); wPhase = 'court'; courtS = 1; puffs();
      say('這裡是<b>廟埕</b>。中間那座大香爐是<b>天公爐</b>，進殿前先拜天公。再往前走一步。', 'temple');
      showUp(true);
    } else if (wPhase === 'court') {
      // 走到天公爐前面
      await tween(ms, (k) => { courtS = 1 + k * .3; zoomAt(W.court, courtS); });
      if (run !== wRun) return;
      wPhase = 'bow'; bows = 0; S('smBurnerRing').setAttribute('opacity', '.9'); S('smBurner').classList.add('sm-bow-me');
      say('到天公爐前了。轉身<b>面向天空</b>，點一下天公爐，<b>拜三拜</b>。', 'temple');
    } else if (wPhase === 'court2') {
      // 走過廟埕到正殿大門
      W.door.style.display = '';
      await tween(ms * 1.2, (k) => { zoomAt(W.court, courtS + k * 1.4); W.court.setAttribute('opacity', (1 - k).toFixed(2)); zoomAt(W.door, .8 + k * .2); W.door.setAttribute('opacity', k.toFixed(2)); });
      if (run !== wRun) return;
      clearInterval(smokeT); wPhase = 'door';
      say('<b>正殿</b>到了。門上的是<b>門神</b>：左邊白臉的秦叔寶、右邊黑臉的尉遲恭，幫神明守門。<b>往上滑</b>，推開殿門。', 'temple');
      showUp(true);
    } else if (wPhase === 'door') {
      // 推開殿門：門往兩邊打開，裡面的燭光整個亮起來，直接接到殿內
      wPhase = 'open'; sfx.door?.(false);
      await tween(reduce ? 300 : 1100, (k) => {
        const pl = A('sm-door') ? DOOR_ART.x0 : 70, pr = A('sm-door') ? DOOR_ART.x1 : 290; // 門板轉軸
        S('smLeafl')?.setAttribute('transform', `translate(${pl} 0) scale(${(1 - k * .88).toFixed(3)} 1) translate(${-pl} 0)`);
        S('smLeafr')?.setAttribute('transform', `translate(${pr} 0) scale(${(1 - k * .88).toFixed(3)} 1) translate(${-pr} 0)`);
        zoomAt(W.door, 1 + k * k * .9); W.glow.setAttribute('opacity', Math.max(0, (k - .45) / .55).toFixed(2));
      });
      if (run !== wRun) return;
      sfx.chime(); wPhase = ''; wBusy = false;
      maybeMini('gatestep', { doneLabel: '進廟' }, () => goHall(), .6); return;
    }
    wBusy = false;
  }
  function nudgeBow() { say('先<b>點一下天公爐</b>拜三拜，再往前走。', 'temple'); }
  async function bow() {
    if (wPhase !== 'bow' || wBusy) return;
    wBusy = true; bows++; const run = wRun;
    sfx.knock?.(0, .5);
    // 拜一下：畫面往下低頭再抬起來
    await tween(reduce ? 120 : 520, (k) => zoomAt(W.court, courtS, SM_VP, -Math.sin(k * Math.PI) * 46));
    if (run !== wRun) return;
    const [x, y] = burnerAt();
    for (let i = 0; i < (reduce ? 2 : 6); i++) emit('smoke', x + (Math.random() - .5) * 40, y - 60 * courtS, { size: 3 });
    emit('text', x, y - 120, { text: ['一拜', '二拜', '三拜'][bows - 1], color: '#FFF4E0', life: .9, vy: -26 });
    wBusy = false;
    if (bows < 3) return;
    wPhase = 'court2'; S('smBurnerRing').setAttribute('opacity', '0'); S('smBurner').classList.remove('sm-bow-me');
    sfx.chime(); burst('spark', x, y - 90, reduce ? 4 : 16);
    say('拜過天公了，跟天公說聲<b>我來了</b>。<b>往上滑</b>，走到正殿。', 'temple');
    showUp(true);
  }
  {
    let y0 = null, x0 = 0, t0 = 0;
    W.walk.addEventListener('pointerdown', (e) => { if (!wPhase) return; e.preventDefault(); y0 = e.clientY; x0 = e.clientX; t0 = performance.now(); try { W.walk.setPointerCapture(e.pointerId); } catch {} });
    const up = (e) => {
      if (y0 == null) return; const dy = e.clientY - y0, dx = e.clientX - x0; y0 = null;
      if (dy < -30 && Math.abs(dy) > Math.abs(dx)) { step(); return; }
      if (Math.hypot(dx, dy) < 12 && performance.now() - t0 < 600) {
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        if (wPhase === 'bow' && hit?.closest('#smBurner')) bow();
        else if (hit?.closest('#smUp')) step();
        else if (wPhase === 'bow') nudgeBow();
      }
    };
    W.walk.addEventListener('pointerup', up); W.walk.addEventListener('pointercancel', () => { y0 = null; });
    W.up.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(); } });
    S('smBurner').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bow(); } });
  }

  /* ---------- 摸石獅：手指在石獅身上來回搓，圈圈滿了就算 ---------- */
  const RUB_NEED = 520; // 手指來回搓的總距離（螢幕像素）
  for (const k of ['m', 'f']) {
    const L = LIONS[k], el = S('smLion' + k), ring = el.querySelector('.sm-ring'), ringBg = el.querySelector('.sm-ring-bg');
    let on = false, last = null, dist = 0, lastSpark = 0;
    const paintRing = () => { const v = Math.min(1, dist / RUB_NEED); ring.setAttribute('stroke-dasharray', `${(v * 251.3).toFixed(1)} 252`); };
    const showRing = (o) => { ring.setAttribute('opacity', o); ringBg.setAttribute('opacity', o ? '.7' : '0'); };
    el.addEventListener('pointerdown', (e) => {
      if (phase === 'sill' || phase === 'in') return;
      e.preventDefault(); el.setPointerCapture(e.pointerId); on = true; last = [e.clientX, e.clientY];
      if (lionDay()[k]) dist = 0;
      cam?.zoom?.(L.x, L.y - 70, 220); showRing(1); paintRing();
      el.classList.add('rubbing');
      S('smTip').textContent = '';
      if (!lionDay()[k] && dist < 1) say(`手指在${L.name}身上<b>來回搓一搓</b>，金色圈圈滿了就好。`, 'temple');
    });
    el.addEventListener('pointermove', (e) => {
      if (!on) return;
      const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY];
      dist += Math.min(d, 40); paintRing();
      const now = performance.now();
      if (now - lastSpark > 120) { lastSpark = now; const p = svgPt(svg, e); emit('spark', p.x, p.y - 30); if (!reduce) el.querySelector('.sm-lion-body').style.transform = `rotate(${(Math.random() - .5) * 3}deg)`; }
      if (dist >= RUB_NEED) { on = false; rubbed(k); }
    });
    const up = () => {
      if (!on) return; on = false; el.classList.remove('rubbing'); el.querySelector('.sm-lion-body').style.transform = '';
      if (dist < RUB_NEED) { showRing(0); cam?.reset?.(300); tipDoor(); if (dist > 30) say(`再多搓幾下，${L.name}的圈圈滿了才算。`, 'temple'); }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && phase !== 'sill') { e.preventDefault(); dist = RUB_NEED; rubbed(k); } });
    el._done = () => { el.classList.remove('rubbing'); el.querySelector('.sm-lion-body').style.transform = ''; dist = 0; setTimeout(() => { showRing(0); paintRing(); }, 700); };
  }
  function rubbed(k) {
    const L = LIONS[k], el = S('smLion' + k), lt = lionDay(), first = !lt[k];
    el._done(); sfx.chime(); burst('spark', L.x, L.y - 80, reduce ? 5 : 22);
    el.classList.remove('sm-glow'); void el.getBBox(); el.classList.add('sm-glow');
    setTimeout(() => el.classList.remove('sm-glow'), 1400);
    const line = pickN(k === 'm' ? LION_M : LION_F, 1, 'lion' + k)[0];
    if (first) {
      lt[k] = true; sm.lionDays = (sm.lionDays || 0) + (lt.m && lt.f ? 1 : 0);
      sm.lionTotal = (sm.lionTotal || 0) + 1; save();
      wallet.earn(2, `摸${L.name}`, L.x, L.y - 120);
      daily()?.hit('lion');
    }
    cam?.reset?.(900); tipDoor(); paintToday();
    const other = k === 'm' ? 'f' : 'm';
    const next = !lt[other] ? `另一邊的<b>${LIONS[other].name}</b>也摸一下？` : !calToday() ? '柱子上的<b>農民曆</b>撕一頁看看？' : '好了，點<b>龍門</b>進廟吧。';
    say(`摸了${L.name}的${L.part}。<b>${line}</b>${first ? ' 福氣 +2。' : ''}${next}`, 'temple');
    // 奇遇：石獅眨眼（小機率，每次摸都有機會）
    if (daily()?.chance(0.06)) setTimeout(() => daily().qiyu('lionwink', () => {
      const eyes = el.querySelector('.sm-eyes'); if (eyes) { eyes.style.transformOrigin = `${L.x}px ${L.y - 77}px`; eyes.classList.add('sm-wink'); setTimeout(() => eyes.classList.remove('sm-wink'), 900); }
      burst('spark', L.x, L.y - 78, 14);
    }), 900);
  }

  /* ---------- 撕農民曆：按住紙往下拉，拉夠長就撕下來 ---------- */
  const yiji = () => ({ yi: pickN(CAL_YI, 3, 'yi'), ji: pickN(CAL_JI, 2, 'ji') });
  function calSheet() {
    const { yi, ji } = yiji(), L = lunar?.();
    openSheet('今日農民曆', `<div class="sm-yiji">
      <div class="sm-yiji-date"><b>${dayOf()}</b><span>${new Date().getMonth() + 1} 月・${L?.text || ''}</span></div>
      <div class="sm-yiji-col yi"><em>宜</em><p>${yi.join('<br>')}</p></div>
      <div class="sm-yiji-col ji"><em>忌</em><p>${ji.join('<br>')}</p></div></div>
      <p class="hint">這是心靈大廟的生活版農民曆，每天撕一頁，看看就好、做一件就很棒。撕過 ${sm.calN || 0} 頁。</p>`);
  }
  {
    const el = S('smCal'), page = S('smPage');
    let on = false, y0 = 0, dy = 0;
    el.addEventListener('pointerdown', (e) => {
      if (phase === 'sill') return;
      e.preventDefault();
      if (calToday()) { calSheet(); return; }
      el.setPointerCapture(e.pointerId); on = true; y0 = e.clientY; dy = 0;
      cam?.zoom?.(CAL[0] + 60, CAL[1] + 40, 200);
      S('smTip').textContent = ''; say('按住紙，<b>往下拉</b>就撕下來。', 'temple');
    });
    el.addEventListener('pointermove', (e) => {
      if (!on) return;
      // 紙的下緣跟著手指往下，紙在手指上面，不會被手指擋住
      dy = Math.max(0, e.clientY - y0); const v = Math.min(1, dy / 70);
      page.setAttribute('transform', `translate(${(v * 4).toFixed(1)} ${(v * 14).toFixed(1)}) rotate(${(v * 8).toFixed(1)} -22 20)`);
      if (dy > 70) { on = false; tear(); }
    });
    const up = () => { if (!on) return; on = false; page.setAttribute('transform', ''); cam?.reset?.(200); tipDoor(); if (dy > 8) say('再往下拉長一點，紙才撕得下來。', 'temple'); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && phase !== 'sill') { e.preventDefault(); if (calToday()) calSheet(); else tear(); } });
  }
  function tear() {
    const page = S('smPage');
    (sfx.flip || sfx.pop)?.(); sm.calDate = dayKey(); sm.calN = (sm.calN || 0) + 1; save();
    tween(reduce ? 200 : 900, (k) => { page.setAttribute('transform', `translate(${(k * 50).toFixed(1)} ${(14 + k * 260).toFixed(1)}) rotate(${(8 + k * 160).toFixed(1)} 0 43)`); page.setAttribute('opacity', (1 - k * k).toFixed(2)); }, (k) => k).then(() => {
      page.setAttribute('transform', ''); page.setAttribute('opacity', '1'); paintToday();
    });
    wallet.earn(1, '撕農民曆', CAL[0] + 20, CAL[1]);
    cam?.reset?.(400); tipDoor();
    const { yi, ji } = yiji();
    say(`今天<b>宜</b>：${yi.join('、')}。<b>忌</b>：${ji.join('、')}。點農民曆可以再看一次。`, 'temple');
    setTimeout(calSheet, reduce ? 300 : 1000);
  }

  /* ---------- 廟埕鴿子：點一下飛起來，過一下又回來啄米 ---------- */
  let flying = false;
  S('smPigeonHit').addEventListener('click', () => {
    if (flying) return; flying = true; sfx.clap?.(4);
    const birds = [...svg.querySelectorAll('.sm-pigeon')];
    birds.forEach((b, i) => {
      const [x, y] = PIGEONS[i], dir = i < 2 ? -1 : 1;
      b.classList.add('flying');
      tween(reduce ? 300 : 1400, (k) => put(b, x + dir * (60 + i * 18) * k, y - 520 * k * k - 40 * k, 0, 1 - k * .3), (k) => k);
    });
    setTimeout(() => {
      birds.forEach((b, i) => { const [x, y] = PIGEONS[i]; tween(reduce ? 200 : 1200, (k) => put(b, x + (1 - k) * (i < 2 ? -80 : 80), y - (1 - k) * 260, 0, 1)).then(() => b.classList.remove('flying')); });
      setTimeout(() => { flying = false; }, 1300);
    }, 6000);
  });

  $('#smBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sm]'); if (!b) return;
    if (b.dataset.sm === 'again') reset();
    else if (b.dataset.sm === 'hall') goHall();
    else openSheet('山門小知識與足跡', `<p><b>今日入門籤：${todayRoute()[0]}</b><br><span>${todayRoute()[1]}</span>${curLang === 'en' ? ' ' : '。'}<span>${todayRoute()[2]}</span></p>
      <p><b>山門足跡</b>：已完成 ${Object.values(sm.routes || {}).reduce((n, v) => n + v, 0)} 次；迎福 ${sm.routes?.['迎福路線'] || 0}、安家 ${sm.routes?.['安家路線'] || 0}、清心 ${sm.routes?.['清心路線'] || 0}。每天的路線會隨日期輪替，慢慢把三種足跡走齊。</p>
      <p><b>石獅</b>：面對廟，右邊（龍邊）是公獅，腳踩繡球；左邊（虎邊）是母獅，腳邊護著小獅。很多人進廟前會摸一摸，討個好兆頭。</p>
      <p><b>龍進虎出</b>：面對廟，右手邊是龍門（進），左手邊是虎門（出）。中門是神明走的。</p>
      <p><b>不踩門檻</b>：門檻像是神明的肩膀，也是擋住外面煩惱的那條線，要跨過去，不要踩。</p>
      <p><b>進廟禮貌</b>：衣著整齊、說話輕聲，殿裡不吃東西、不抽菸；有的人會先洗手。進廟後很多人習慣先到廟口<b>天公爐</b>拜天公，再拜主神（照各廟公告為準）。</p>
      <p><b>農民曆</b>：老一輩出門前會翻一下今天宜什麼、忌什麼。這裡的是生活版，看看就好。</p>
      <p class="hint">跨過山門 ${sm.total} 次，連續 ${sm.streak} 天；兩隻石獅都摸過 ${sm.lionDays || 0} 天；農民曆撕了 ${sm.calN || 0} 頁。</p>`);
  });
  return { enter: reset, leave() { cam?.reset?.(0); walkReset(); } };
}

/* ================= 淨身石槽：楊柳枝沾抹草水 ================= */
const SPOTS = [[150, 216], [210, 210], [130, 290], [232, 292], [180, 330], [120, 380], [244, 376], [170, 410], [206, 440]];
export function initWash(api) {
  const { $, state, save, say, sfx, burst, emit, openSheet, dayKey, cam, me } = api;
  const wa = state.wash || (state.wash = { last: '', streak: 0, total: 0 });
  const TROUGH = A('wa-bg') ? [122, 497] : [180, 548], REST = [306, 560];
  // 有背景圖時：人縮小一點、往右下移，膝蓋跪在石槽右邊的石板地上（以前往右上移，看起來浮在半空中）
  const WO = A('wa-bg') ? [96, 76] : [0, 0], WK = A('wa-bg') ? 0.66 : 1; // 跟殿裡的人差不多大，膝蓋落在石槽右前方的地面上
  const SP = SPOTS.map(([x, y]) => [180 + (x - 180) * WK + WO[0], 468 + (y - 468) * WK + WO[1]]);
  const svg = mount($('#waHost'), `${bgOr('wa', `${BG('#E2EEDC', '#C8D8B8', 'waBg')}
    <path d="M0 140 Q60 90 120 140 T240 140 T360 130 V0 H0Z" fill="#8AB878" opacity=".5"/>
    ${[40, 320].map((x) => `<g transform="translate(${x} 70)"><path d="M0 0 v120" stroke="#6A4A2A" stroke-width="6"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M0 ${i * 8} q${x < 180 ? 20 : -20} 40 ${x < 180 ? 10 : -10} 110" stroke="#7AAA5A" stroke-width="2.4" fill="none" opacity=".8"/>`).join('')}</g>`).join('')}
    <rect x="0" y="470" width="360" height="175" fill="#B8B0A0"/>
    <g transform="translate(${TROUGH[0]} ${TROUGH[1]})"><rect x="-120" y="-30" width="240" height="62" rx="18" fill="#8A8478" stroke="#5A5448" stroke-width="3"/><rect x="-106" y="-22" width="212" height="26" rx="10" fill="#7AB8C8"/><path d="M-90 -12q20 -6 40 0t40 0t40 0t40 0" stroke="#BFE6F2" stroke-width="2" fill="none"/></g>`)}
    <g id="waMe" transform="translate(${WO[0] + 180 * (1 - WK)} ${WO[1] + 468 * (1 - WK)}) scale(${WK})"><ellipse cx="180" cy="468" rx="80" ry="12" fill="#000" opacity=".15"/><image id="waMeImg" x="70" y="170" width="220" height="300" preserveAspectRatio="xMidYMax meet"/></g>
    <g id="waSpots">${smudgeDefs('waSm', '#3E342C')}${SP.map(([x, y], i) => `<g class="wa-spot" transform="translate(${x} ${y})">${smudge('waSm', 15 + (i % 3) * 3, i, '#2A2018')}</g>`).join('')}</g>
    <g transform="translate(${TROUGH[0]} ${TROUGH[1]})"><text y="24" text-anchor="middle" class="place-small" fill="#FFF4E0">抹草水</text></g>
    <g id="waWet" transform="translate(${A('wa-bg') ? 18 : 326} 300)"><rect width="16" height="80" rx="8" fill="#FFF" stroke="#5A8A9A" stroke-width="2"/><rect id="waWetF" x="2" y="78" width="12" height="0" rx="6" fill="#7AB8C8"/><path d="M8 -16c-4 6 -6 9 -6 12a6 6 0 0 0 12 0c0 -3 -2 -6 -6 -12z" fill="#7AB8C8" stroke="#5A8A9A" stroke-width="1.4"/><text x="8" y="96" text-anchor="middle" class="xr-tag">枝上的水</text></g><!-- 量表加水滴和名字，不然一根白條浮在天上看不懂 -->
    <g id="waBranch" class="place-hit" tabindex="0" role="button" aria-label="拿楊柳枝">${pic('wa-branch', -40, -96, 80, 104, `<path d="M0 0 L-4 -70" stroke="#7A5A32" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-2 ${-30 - i * 7} q${i % 2 ? 14 : -14} 6 ${i % 2 ? 18 : -18} 22" stroke="#6AA84A" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}<path d="M6 -8 q10 -6 14 -18 M-6 -10 q-10 -4 -14 -16" stroke="#3E8A4A" stroke-width="4" fill="none"/>`)}<g id="waDrip" opacity="0">${[0, 1, 2].map((i) => `<circle cx="${-10 + i * 10}" cy="${-14 + i * 5}" r="2.6" fill="#7AB8C8"/>`).join('')}</g><rect x="-34" y="-84" width="68" height="100" fill="#000" opacity="0"/></g>
    <text id="waTip" x="180" y="626" text-anchor="middle" class="place-small"></text>`, 'wa-svg');
  const S = (id) => svg.querySelector('#' + id);
  const spots = [...svg.querySelectorAll('.wa-spot')].map((el, i) => ({ el, x: SP[i][0], y: SP[i][1], a: 1 }));
  let wet = 0, pos = [...REST], phase = 'idle', lastSp = 0;
  const paintWet = () => { const h = 76 * wet; S('waWetF').setAttribute('y', (78 - h).toFixed(1)); S('waWetF').setAttribute('height', h.toFixed(1)); S('waDrip').setAttribute('opacity', wet > .05 ? '1' : '0'); };
  function reset() {
    phase = 'wash'; wet = 0; pos = [...REST]; put(S('waBranch'), ...pos);
    if (!reset.skip) { runMini('wa', { doneLabel: '進廟' }, () => { spots.forEach((s) => { s.a = 0; s.el.setAttribute('opacity', '0'); }); clean(); }); }
    spots.forEach((s) => { s.a = 1; s.el.setAttribute('opacity', '1'); });
    S('waMeImg').setAttribute('href', me().kneel || me().face); paintWet();
    S('waTip').textContent = '楊柳枝先沾抹草水，再拍拍身上的灰點';
    say('淨身石槽：拿起<b>楊柳枝</b>，先放進下面的石槽<b>沾抹草水</b>，再在身上灰灰的地方輕輕拍，把濁氣拍掉。', 'temple');
  }
  dragger(svg, S('waBranch'), {
    lift: 64,
    onDown: () => phase === 'wash',
    onMove(x, y, first) {
      const v = Math.hypot(x - pos[0], y - pos[1]);
      pos = [x, y]; put(S('waBranch'), x, y, Math.max(-30, Math.min(30, (x - 180) / 6)));
      if (Math.abs(x - TROUGH[0]) < 110 && Math.abs(y - TROUGH[1]) < 34) {
        if (wet < 1) { wet = Math.min(1, wet + .08); paintWet(); if (wet >= 1) { sfx.pop(); emit('text', x, y - 80, { text: '沾好了', color: '#BFE6F2', life: .8, vy: -30 }); } }
        return;
      }
      if (first) return;
      for (const s of spots) {
        if (s.a <= 0 || Math.hypot(s.x - x, s.y - (y - 40)) > 40) continue;
        if (wet <= 0) { if (performance.now() - lastSp > 1500) { lastSp = performance.now(); say('楊柳枝乾了，先去下面的石槽<b>沾一下抹草水</b>。', 'temple'); } break; }
        s.a = s.a - .2 - Math.min(.2, v / 100); if (s.a < .03) s.a = 0; wet = Math.max(0, wet - .035); paintWet();
        s.el.setAttribute('opacity', s.a.toFixed(2));
        if (Math.random() < .5) emit('spark', s.x + (Math.random() - .5) * 16, s.y, { color: '#BFE6F2' });
        if (s.a === 0) { sfx.pop(); sfx.buzz?.(8); }
      }
      if (spots.every((s) => s.a === 0)) clean();
    },
    onUp() { if (phase === 'wash') { const from = [...pos]; tween(300, (k) => put(S('waBranch'), from[0] + (REST[0] - from[0]) * k, from[1] + (REST[1] - from[1]) * k)); pos = [...REST]; } },
  });
  S('waBranch').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && phase === 'wash') { e.preventDefault(); spots.forEach((s) => { s.a = 0; s.el.setAttribute('opacity', '0'); }); clean(); } });
  function clean() {
    if (phase !== 'wash') return; phase = 'done';
    put(S('waBranch'), ...REST); pos = [...REST];
    burst('spark', 180, 320, reduce ? 4 : 22); sfx.chime();
    const first = streakOf(wa, dayKey); save();
    if (first) wallet.earn(3, '淨身', 180, 260);
    S('waTip').textContent = '';
    say(`身上清清爽爽了！抹草自古就是避邪淨身用的，帶著乾淨的心進廟。${first ? '福氣 +3。' : ''}已經淨身 ${wa.total} 天。`, 'temple');
  }
  $('#waBar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-wa]'); if (!b) return;
    if (b.dataset.wa === 'again') reset();
    else openSheet('淨身小知識', `<p><b>抹草</b>（又叫魚臭木）是台灣民間常用的淨身草，泡在水裡，用來洗手、擦身，有去霉氣、避邪的意思。</p><p><b>楊柳枝</b>是觀音菩薩手上的那一枝，沾水灑一灑，代表清淨。</p><p class="hint">淨身 ${wa.total} 天，連續 ${wa.streak} 天。</p>`);
  });
  return { enter: reset, leave() { phase = 'idle'; } };
}
