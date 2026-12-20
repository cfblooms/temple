// 送神前半場：灶君的糗事泡泡（固定）→ 隨機一關：一分鐘大掃除 或 備甲馬 → 回 games-1 麥芽糖封口、擦神桌
import { art, clamp, rand, pick, place } from './core.js';
import { playItem, withExtras, xr } from '../mini/index.js';
import { draggable as mDrag, mi as mMi, blob as mBlob } from '../mini/kit.js';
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
  st.set(`${room()}<g transform="translate(180 515)">${art('ss-zaojun', 110, 140, '<text y="10" text-anchor="middle" font-size="64">👴</text>')}</g><g id="bb"></g>${cnt('0 / 4')}${tip('點泡泡，把糗事戳破')}`);
  st.say('臘月二十四<b>送灶神</b>：灶君要上天庭報告你家這一年的事。糗事泡泡一個一個飄起來了，<b>快點破</b>，別讓牠們飄到天上！', 'temple');
  const fin = () => { if (over || gone < 4) return; over = true; st.buttons([]); st.progress(2, 6); st.say(popped >= 3 ? `戳破了 ${popped} 個，灶君報告的都是好話！` : `戳破 ${popped} 個，還有 ${4 - popped} 件糗事飄上去了…等一下用麥芽糖把灶君的嘴黏起來！`, 'temple'); st.later(1800, () => next(popped >= 3 ? '糗事泡泡幾乎都被戳破了。' : `飄走了 ${4 - popped} 件糗事。`)); };
  const slots = shuffle([78, 146, 214, 282]);
  pick4.forEach(([id, txt], i) => st.later(i * 1300 + 400, () => {
    if (over) return; const x = slots[i] + rand(-10, 10), el = st.add(`<g class="fest-hit" data-nograb><circle r="44" fill="#FFF" opacity=".75" stroke="#C9A98A" stroke-width="2"/>${art('ss-sin-' + id, 56, 56, '<text y="10" text-anchor="middle" font-size="34">💭</text>')}<text y="62" text-anchor="middle" class="fest-small" fill="#5A2A10" stroke="#FFF" stroke-width="3" paint-order="stroke">${txt}</text></g>`);
    st.$('#bb').appendChild(el); let dead = false; const dur = rand(5200, 6800);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (dead) return; dead = true; popped++; gone++; st.$('#cnt').textContent = `${popped} / 4`; st.sfx.pop(); st.burst('star', x, el.getBoundingClientRect().top * 0 + 300, 6); st.floatText('破！', x, 300, '#C8382E'); el.remove(); st.progress(Math.min(2, Math.ceil(gone / 2)), 6); fin(); });
    st.tween(dur, (k) => { if (!dead) place(el, x + Math.sin(k * 7) * 18, 390 - k * 310, .7 + k * .4); }, () => { if (!dead) { dead = true; gone++; st.floatText('飄走了…', x, 110, '#8A5430'); el.remove(); fin(); } });
  }));
  st.buttons([{ label: '全部戳破', on: () => st.world.querySelectorAll('#bb > g').forEach((g) => g.dispatchEvent(new Event('pointerdown'))) }]);
}

/* ---------- B：一分鐘大掃除：霉運蟲亂跑，點牠掃走 ---------- */
function sweep(st, o, next) { playItem('bugs', st, o, next); }

/* ---------- C：備甲馬：把紙馬拖進金爐燒，灶君才有馬騎 ---------- */
function jiama(st, o, next) { playItem('jiama', st, o, next); }

export function songshenBefore(st, o, finish) {
  bubbles(st, o, (t1) => {
    const which = nextPick('fest-songshen-extra', ['sweep', 'jiama']);
    (which === 'sweep' ? sweep : jiama)(st, o, (t2) => finish(`${t1}${t2}`));
  });
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
bubbles = xr('ssbubbles', bubbles);
