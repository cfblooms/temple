// 送神前半場：灶君的糗事泡泡（固定）→ 隨機一關：一分鐘大掃除 或 備甲馬 → 回 games-1 麥芽糖封口、擦神桌
import { art, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const room = (extra = '') => backdrop('songshen', { wall: ['#EFD8B8', '#D9B48A'], table: 420, extra: `<rect x="0" y="380" width="360" height="44" fill="#A56A3E"/>${extra}` });
const tip = (t) => `<text id="tip" x="180" y="624" text-anchor="middle" class="fest-tip">${t}</text>`;
const cnt = (t) => `<text id="cnt" x="180" y="104" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">${t}</text>`;

/* ---------- A：糗事泡泡（固定）：灶君要去告狀，把飄出來的糗事戳破 ---------- */
const SINS = [['noodle', '半夜偷吃泡麵'], ['scale', '說要減肥卻放棄'], ['trash', '垃圾沒分類'], ['phone', '熬夜滑手機'], ['chips', '偷藏零食'], ['clock', '賴床按掉鬧鐘']];
function bubbles(st, o, next) {
  const pick4 = shuffle(SINS).slice(0, 4); let gone = 0, popped = 0, over = false;
  st.progress(0, 6);
  st.set(`${room()}<g transform="translate(180 470)">${art('ss-zaojun', 110, 140, '<text y="10" text-anchor="middle" font-size="64">👴</text>')}</g><g id="bb"></g>${cnt('0 / 4')}${tip('點泡泡，把糗事戳破')}`);
  st.say('臘月二十四<b>送灶神</b>：灶君要上天庭報告你家這一年的事。糗事泡泡一個一個飄起來了，<b>快點破</b>，別讓牠們飄到天上！', 'temple');
  const fin = () => { if (over || gone < 4) return; over = true; st.buttons([]); st.progress(2, 6); st.say(popped >= 3 ? `戳破了 ${popped} 個，灶君報告的都是好話！` : `戳破 ${popped} 個，還有 ${4 - popped} 件糗事飄上去了…等一下用麥芽糖把灶君的嘴黏起來！`, 'temple'); st.later(1800, () => next(popped >= 3 ? '糗事泡泡幾乎都被戳破了。' : `飄走了 ${4 - popped} 件糗事。`)); };
  pick4.forEach(([id, txt], i) => st.later(i * 1300 + 400, () => {
    if (over) return; const x = rand(70, 290), el = st.add(`<g class="fest-hit" data-nograb><circle r="44" fill="#FFF" opacity=".75" stroke="#C9A98A" stroke-width="2"/>${art('ss-sin-' + id, 56, 56, '<text y="10" text-anchor="middle" font-size="34">💭</text>')}<text y="62" text-anchor="middle" class="fest-small" fill="#5A2A10" stroke="#FFF" stroke-width="3" paint-order="stroke">${txt}</text></g>`);
    st.$('#bb').appendChild(el); let dead = false; const dur = rand(5200, 6800);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (dead) return; dead = true; popped++; gone++; st.$('#cnt').textContent = `${popped} / 4`; st.sfx.pop(); st.burst('star', x, el.getBoundingClientRect().top * 0 + 300, 6); st.floatText('破！', x, 300, '#C8382E'); el.remove(); st.progress(Math.min(2, Math.ceil(gone / 2)), 6); fin(); });
    st.tween(dur, (k) => { if (!dead) place(el, x + Math.sin(k * 7) * 18, 420 - k * 340, .7 + k * .4); }, () => { if (!dead) { dead = true; gone++; st.floatText('飄走了…', x, 110, '#8A5430'); el.remove(); fin(); } });
  }));
  st.buttons([{ label: '全部戳破', on: () => st.world.querySelectorAll('#bb > g').forEach((g) => g.dispatchEvent(new Event('pointerdown'))) }]);
}

/* ---------- B：一分鐘大掃除：霉運蟲亂跑，點牠掃走 ---------- */
function sweep(st, o, next) {
  let n = 0, got = 0, over = false; const TOTAL = 12;
  st.progress(2, 6);
  st.set(`${room()}${cnt(`0 / ${TOTAL}`)}<g id="bg2"></g>${tip('點霉運蟲，把牠掃走')}`);
  st.say('送神前要<b>大掃除</b>，掃走一年的霉運！角落冒出<b>霉運蟲</b>了，在牠們跑掉前<b>點牠</b>掃走。', 'temple');
  const spawn = () => {
    if (over) return; if (n >= TOTAL) { over = true; st.buttons([]); st.progress(4, 6); st.later(800, () => next(got >= 10 ? '大掃除掃得乾乾淨淨，霉運全掃光。' : `掃走 ${got} 隻霉運蟲，剩下的跟著灶君上天庭了。`)); return; }
    n++; const id = 'ss-bug-' + pick(['a', 'b', 'c']), y = rand(300, 520), fromL = Math.random() < .5, el = st.add(`<g class="fest-hit" data-nograb>${art(id, 64, 64, '<circle r="26" fill="#777"/>')}</g>`);
    st.$('#bg2').appendChild(el); let dead = false; const dur = rand(1600, 2400);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (dead) return; dead = true; got++; st.$('#cnt').textContent = `${got} / ${TOTAL}`; st.sfx.pop(); st.burst('smoke', fromL ? 80 : 280, y, 6); st.floatText('掃走！', 180, y - 40, '#C8382E'); el.remove(); });
    st.tween(dur, (k) => { if (!dead) place(el, fromL ? -30 + k * 420 : 390 - k * 420, y + Math.sin(k * 12) * 8); }, () => { if (!dead) el.remove(); });
    st.later(rand(250, 500), spawn);
  };
  spawn();
  st.buttons([{ label: '全部掃走', on: () => { got = TOTAL; n = TOTAL; st.$('#cnt').textContent = `${got} / ${TOTAL}`; } }]);
}

/* ---------- C：備甲馬：把紙馬拖進金爐燒，灶君才有馬騎 ---------- */
function jiama(st, o, next) {
  const BURN = [180, 520]; let burnt = 0; const burns = [];
  st.progress(2, 6);
  st.set(`${room()}<g transform="translate(${BURN[0]} ${BURN[1]})"><ellipse cy="28" rx="56" ry="12" fill="#000" opacity=".3"/><path d="M-50 0h100l-12 34h-76z" fill="#B8892E" stroke="#7A5418" stroke-width="3"/><ellipse rx="50" ry="12" fill="#3A2A1A"/></g>
    ${[0, 1, 2].map((i) => `<g id="jm${i}" class="fest-hit" transform="translate(${70 + i * 110} 280)">${art('ss-jiama', 70, 100, '<rect x="-30" y="-44" width="60" height="88" fill="#E8B84A"/>')}</g>`).join('')}
    <g id="hs" style="display:none">${art('ss-horse', 120, 107, '<text y="20" text-anchor="middle" font-size="64">🐴</text>')}</g>${cnt('0 / 3')}${tip('按住紙馬拖進金爐燒掉')}`);
  st.say('灶君上天庭要騎馬，民間會燒<b>甲馬</b>（畫著馬的紙）送牠一程。按住<b>紙馬</b>，拖進<b>金爐</b>燒掉，燒三張，灶君才有馬騎！', 'temple');
  [0, 1, 2].forEach((i) => {
    const el = st.$('#jm' + i); let pos = [70 + i * 110, 280], done = false;
    st.hold(el, {
      magnet: () => (done ? null : [BURN[0], BURN[1] - 10, 70]),
      onMove(x, y) { if (done) return; pos = [x, y]; place(el, x, y, .9); },
      onUp() { if (done) return; if (Math.hypot(pos[0] - BURN[0], pos[1] - (BURN[1] - 10)) < 52) burn(); else place(el, 70 + i * 110, 280); },
    });
    function burn() { if (done) return; done = true; burnt++; st.$('#cnt').textContent = `${burnt} / 3`; st.sfx.pop(); st.burst('smoke', BURN[0], BURN[1] - 10, 10); st.burst('spark', BURN[0], BURN[1] - 10, 10, { color: '#FF8A2A' }); st.tween(500, (k) => { place(el, BURN[0], BURN[1] - 10 - k * 30, .9 - k * .8); el.setAttribute('opacity', 1 - k); }, () => { el.style.display = 'none'; }); st.progress(2 + burnt, 6); if (burnt >= 3) horse(); else st.say(`燒了 ${burnt} 張，還有 ${3 - burnt} 張。`, 'temple'); }
    burns.push(burn);
  });
  const horse = () => { st.buttons([]); const h = st.$('#hs'); h.style.display = ''; st.sfx.chime?.(); st.burst('star', BURN[0], 440, 20); st.tween(2200, (k, e) => place(h, BURN[0] + Math.sin(k * 5) * 20, 470 - e * 380, .4 + e * .8)); st.say('甲馬燒成了一匹金馬，灶君騎著牠往天上去了！', 'temple'); st.later(2600, () => next('燒了三張甲馬，灶君有馬騎，一路平安上天庭。')); };
  st.buttons([{ label: '幫我燒', on: () => burns.forEach((f) => f()) }]);
}

export function songshenBefore(st, o, finish) {
  bubbles(st, o, (t1) => {
    const which = nextPick('fest-songshen-extra', ['sweep', 'jiama']);
    (which === 'sweep' ? sweep : jiama)(st, o, (t2) => finish(`${t1}${t2}`));
  });
}
