// 無聊玩法改法：31 個玩法的入口。每個玩法 = A（固定、每次都玩）＋ B 或 C（隨機抽一個，不跟上次一樣）。
// 殿裡的玩法：runMini('mochi', { text }, 玩完要做的事)；節慶的玩法由各節慶檔直接用節慶的舞台呼叫 playItem。
import { makeStage } from '../fest/core.js';
import { pickBC } from './kit.js';
import { pickNew } from './factory.js';
import * as H from './halls.js';
import * as F from './fest.js';
import * as M from './more.js';
import * as MF from './morefest.js';

export const ITEMS = { ...H, ...F, ...M, ...MF };
for (const k of Object.keys(ITEMS)) if (typeof ITEMS[k] !== 'object' || !(ITEMS[k].A || ITEMS[k].B)) delete ITEMS[k];

let ctx = null, stage = null, hidden = [];
export function initMini(c) {
  ctx = c;
  const wrap = c.$('#sceneWrap');
  wrap.insertAdjacentHTML('beforeend', '<div id="miniHost" class="fest-host" hidden></div>');
  if (import.meta.env.DEV) window.__mini = { run: runMini, playItem, ITEMS, play: (id, v) => runMini(id, { only: v }, () => 0) };
}

/**
 * 在一個已經有的舞台上玩：A，然後隨機 B 或 C。next(文字)
 * 節慶：先把舞台上原本的畫面（節點連同它們的事件）收起來，玩完再放回去，原本的遊戲才能接著玩。
 * def.keep = true 的玩法直接畫在原本的畫面上（例如鵲橋起風）。def.A 沒有的，只玩 B/C 加碼。
 */
export function playItem(id, st, o, next, only) {
  const def = ITEMS[id]; if (!def) return next('');
  // 原本的畫面收進一個隱藏的群組（放在最後面：玩法裡找 id 時先找到自己的；原遊戲的迴圈找 id 也不會是 null）
  const saved = def.keep ? null : [...st.world.childNodes];
  let stash = null;
  if (saved) { stash = document.createElementNS('http://www.w3.org/2000/svg', 'g'); stash.setAttribute('display', 'none'); stash.setAttribute('pointer-events', 'none'); st.svg.appendChild(stash); saved.forEach((n) => stash.appendChild(n)); st.reset?.(0); }
  let ended = false;
  const end = (t) => { if (ended) return; ended = true; st.buttons([]); if (saved?.length) { st.world.replaceChildren(...saved); stash.remove(); }  next(t); /* 殿裡的玩法沒有原本的畫面可還，背景留著 */ };
  def.scene?.(st, o);
  if (only) return def[only](st, o, end);
  const extra = (t1) => { const v = pickBC(id); st.later(250, () => def[v](st, o, (t2) => end([t1, t2].filter(Boolean).join('　')))); };
  if (!def.A) return extra('');
  def.A(st, o, extra);
}
/** 節慶遊戲最後 o.done(text) 之前，先玩這個玩法（A 已在原遊戲裡改好時，只玩 B/C） */
export function withExtras(id, st, o) {
  const done = o.done;
  return { ...o, done: (t) => playItem(id, st, o, (t2) => done(t2 ? `${t}<br>${t2}` : t)) };
}

/** 殿裡：開一個全螢幕舞台玩，玩完按「獻上／完成」才呼叫 done(text)。沒初始化或出錯就直接 done。 */
export function runMini(id, o = {}, done) {
  if (!ctx || !ITEMS[id] || localStorage.getItem('mini-off') === '1') { done?.(''); return; }
  if (stage) return;
  const wrap = ctx.$('#sceneWrap'), host = ctx.$('#miniHost');
  hidden = [...document.querySelectorAll('nav.bar:not([hidden]), #godBar, #festBtn, #questBtn')];
  hidden.forEach((el) => { el.dataset.miniHid = '1'; el.hidden = true; });
  host.hidden = false; wrap.classList.add('festing');
  const close = () => { stage?.destroy(); stage = null; host.hidden = true; wrap.classList.remove('festing'); hidden.forEach((el) => { if (el.dataset.miniHid) { el.hidden = false; delete el.dataset.miniHid; } }); hidden = []; };
  stage = makeStage(host, { sfx: ctx.sfx, say: ctx.say, onClose: () => { close(); done?.(''); } }); // ✕ = 不玩了，直接完成
  const full = { chars: ctx.chars, me: ctx.chars.me(), esc: ctx.esc, state: ctx.state, save: ctx.save, ...o };
  const st = stage;
  try {
    playItem(id, st, full, (text) => {
      ctx.say(text || '完成了！', 'god');
      st.buttons([{ label: o.doneLabel || '完成', primary: true, on: () => { close(); done?.(text); } }]);
    }, o.only);
  } catch (e) { console.error('mini', id, e); close(); done?.(''); }
}

/** 每天固定會做的動作（點燭、上香…）：加碼只在一部分的日子出現，天天做不會膩。p = 出現機率 */
export function maybeMini(id, o, cb, p = .5) {
  if (!ctx || localStorage.getItem('mini-off') === '1' || Math.random() >= p) { cb?.(); return; }
  if (o?.once) { const t = new Date().toDateString(), m = (ctx.state.minid ||= {}); if (m[id] === t) { cb?.(); return; } m[id] = t; ctx.save?.(); }
  runMini(id, { doneLabel: '好了', ...o }, cb);
}

/** 一個遊戲有好幾個加碼時，每次只玩其中一個（輪流，不跟上次一樣） */
export function withExtrasAny(ids, st, o) { return withExtras(ids.length > 1 ? pickNew(ids, `fx-${ids[0]}`) : ids[0], st, o); }
/** 把一個關卡包起來：關卡結束後先玩加碼，再接原本的下一步 */
export function xr(id, fn) { return (st, o, next) => fn(st, o, (...a) => playItem(id, st, o, () => next(...a))); }
