// 無聊玩法改法：31 個玩法的入口。每個玩法 = A（固定、每次都玩）＋ B 或 C（隨機抽一個，不跟上次一樣）。
// 殿裡的玩法：runMini('mochi', { text }, 玩完要做的事)；節慶的玩法由各節慶檔直接用節慶的舞台呼叫 playItem。
import { makeStage } from '../fest/core.js';
import { pickBC, countPlay } from './kit.js';
import { wallet } from '../wallet.js';
import { pickNew } from './factory.js';
import { TITLES } from './titles.js';
import { startClock, grade, starsHtml, canPro, proLimit, SHARD_FOR_GIFT } from './stars.js';
import { rollSurprise } from './surprise.js';
import * as H from './halls.js';
import * as F from './fest.js';
import * as M from './more.js';
import * as MF from './morefest.js';

export const ITEMS = { ...H, ...F, ...M, ...MF };
for (const k of Object.keys(ITEMS)) if (typeof ITEMS[k] !== 'object' || !(ITEMS[k].A || ITEMS[k].B)) delete ITEMS[k];

let ctx = null, stage = null, hidden = [], gotLog = [];
// 「點一下就過」的玩法（單題三選一、對準點一下；機器人亂點 4 秒就過）：算「每日一問」，一天只給一次獎勵，連續 7 天有稱號。
// 12-21 G2-B：元寶B、燒金紙B、敬天C、喜糖B、麻糬C、包子C、濟公B、添燈油B、許願牌B/C 換成手勢玩法，不再算每日一問
const QUICK = new Set(["amuletC", "ancabinetB", "ancabinetC", "bellyB", "bugsB", "cardB", "chunqiuC", "cjguessB", "cjguessC", "cjhideC", "cjinviteB", "cjlionB", "cjquiltB", "cjquiltC", "cjreportB", "cjsweepC", "cjtrafficB", "climbC", "cxcoupletB", "cxhotpotB", "cxvegB", "cxvegC", "cyclimbB", "cykiteB", "dingzhuoB", "dwboatB", "dwboatC", "dwwuduC", "dzrubB", "dzrubC", "dzstickyC", "fahuiworkC", "fantaisuiB", "fantaisuiC", "gatestepB", "hujvB", "hujvC", "incenseC", "ingotC", "jiamaC", "jingtianB", "jiwineC", "lampB", "lampC", "lidanC", "lightsoutB", "lightsoutC", "loanC", "mapnewsB", "muyubeatB", "muyubeatC", "mzcrawlB", "paiweiC", "puduB", "puduC", "qgladderC", "qgtugC", "qmaskB", "qmaskC", "qmrollB", "qmrollC", "qxneedleC", "qxyanzhiB", "qxyanzhiC", "raojingstopB", "routeB", "sansnackC", "ssbubblesC", "sszaoB", "sszaoC", "studymateC", "sutralineB", "sutralineC", "touxiangB", "touxiangC", "treeB", "treeC", "tudiwaterB", "waB", "wenbunsB", "wenvegC", "wheelB", "wushuiB", "wyspinB", "wyspinC", "wytoastB", "yuecandyC", "yxlanternB", "yxlanternC", "yxstrollB", "zqpomeloB", "zqqieB", "zqqieC", "zuoshiliuB", "zuoshiliuC", "zyboatC"]);


/** 每日一問：今天第一次玩「點一下就過」的玩法才給獎勵；連續 7 天有稱號。回傳 true = 今天已經領過（這次不給） */
function dailyQ(st) {
  try {
    const s = ctx.state, today = new Date().toDateString(), q = (s.dailyq ||= { d: '', streak: 0, last: '' });
    if (q.d === today) return true;
    const y = new Date(Date.now() - 864e5).toDateString();
    q.streak = q.last === y ? q.streak + 1 : 1; q.d = today; q.last = today;
    wallet.earn(2, 'dailyq'); gotLog.push('福氣幣 +2（每日一問）'); st.floatText?.('每日一問 +2', 180, 250, '#FFE29A');
    if (q.streak % 7 === 0) { wallet.earn(20, 'dailyq-week'); gotLog.push('福氣幣 +20（連續 7 天）'); ctx.say?.(`「每日一問」連續 ${q.streak} 天，廟公送你「靈光達人」稱號和 20 福氣！`, 'god'); }
    ctx.save?.();
  } catch { /* 沒有錢包也不影響玩 */ }
  return false;
}
function quickDone() { try { return ctx.state.dailyq?.d === new Date().toDateString(); } catch { return false; } }
/** 玩完給福氣幣：每個加碼 +2，一天最多 12 枚；連續 7 天都玩過加碼，再給 20 枚和一句稱號 */
function reward(st, id, v) {
  if (!ctx) return;
  if (QUICK.has(id + v)) { dailyQ(st); return; }
  try {
    const s = ctx.state, today = new Date().toDateString(), r = (s.minirw ||= { d: '', n: 0, days: [] });
    if (r.d !== today) { r.d = today; r.n = 0; }
    if (r.n >= 12) return;
    r.n += 2; wallet.earn(2, 'mini'); gotLog.push('福氣幣 +2'); st.floatText?.('福氣 +2', 180, 250, '#FFE29A');
    if (!r.days.includes(today)) {
      r.days.push(today); r.days = r.days.slice(-7);
      const d = (i) => new Date(Date.now() - i * 864e5).toDateString();
      if (r.days.length >= 7 && [0, 1, 2, 3, 4, 5, 6].every((i) => r.days.includes(d(i)))) { wallet.earn(20, 'mini-week'); gotLog.push('福氣幣 +20（連續 7 天）'); r.days = []; ctx.say?.('連續 7 天都有玩加碼，廟公送你「勤勞香客」稱號和 20 福氣！', 'god'); }
    }
    ctx.save?.();
  } catch { /* 沒有錢包也不影響玩 */ }
}
/** ★3 給擺飾碎片；集滿 10 片換一件擺飾（ctx.giftDecor 由 main.js 給） */
function shard(st, n) {
  try {
    const s = ctx.state; s.shard = (s.shard || 0) + n;
    gotLog.push(`擺飾碎片 +${n}（${Math.min(s.shard, SHARD_FOR_GIFT)}／${SHARD_FOR_GIFT}）`);
    if (s.shard >= SHARD_FOR_GIFT && ctx.giftDecor) { s.shard -= SHARD_FOR_GIFT; const name = ctx.giftDecor('擺飾碎片集滿'); gotLog.push(`集滿碎片，換到「${name}」`); }
  } catch { /* 沒有存檔也不影響玩 */ }
}
export function initMini(c) {
  ctx = c;
  const wrap = c.$('#sceneWrap');
  wrap.insertAdjacentHTML('beforeend', '<div id="miniHost" class="fest-host" hidden></div>');
  if (import.meta.env.DEV) window.__mini = { run: runMini, maybe: maybeMini, playItem, ITEMS, play: (id, v) => runMini(id, { only: v }, () => 0) };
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
  let ended = false, skipped = false, cur = only || 'A';
  st.lastV = only || null;
  ctx?.track?.('mini', { id, r: 'start' });
  const clock = startClock(st);
  const end = (t) => { if (ended) return; ended = true;
    const g = st.grade = ctx && !QUICK.has(id + cur) ? grade(ctx.state, st.gkey = `${id}·${only ? `only-${only}` : cur}`, clock, { assisted: !!st.assisted, skipped, pro: o?.__pro || 0 }) : null;
    if (!skipped) ctx?.track?.('mini', { id, v: cur, r: 'done', stars: g?.stars || 0 });
    if (!skipped && !g?.mash) reward(st, id, cur);
    if (g?.mash) gotLog.push('亂點不給福氣幣');
    if (g?.stars === 3) shard(st, g.pro && g.proOk ? 3 : 1);
    st.surprise = null;
    if (!skipped && ctx) { const sp = rollSurprise(ctx.state, g, { shard: (n) => shard(st, n) }); if (sp) { st.surprise = sp; gotLog.push(...sp.got); ctx.track?.('mini_surprise', { id, k: sp.kind }); if (!st.inMini) st.floatText?.(sp.title, 180, 170, '#FFE29A'); } }
    if (g?.stars && !st.inMini) st.floatText?.('★'.repeat(g.stars) + '☆'.repeat(3 - g.stars), 180, 210, '#FFE29A'); // 節慶裡的加碼：飄一下星星
    ctx?.save?.(); st.veteran = false; st.svg.classList.remove('veteran'); st.buttons([]); if (saved?.length) { st.world.replaceChildren(...saved); stash.remove(); }  next(t); /* 殿裡的玩法沒有原本的畫面可還，背景留著 */ };
  def.scene?.(st, o);
  // 卡關保險：40 秒還沒玩完，角落冒出「這關有點難？直接過關」（不給獎勵，原本的流程照走）
  st.later(40000, () => {
    if (ended || !st.alive) return;
    const host = st.svg.parentElement; if (!host) return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '這關有點難？直接過關';
    b.style.cssText = 'position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 74px);transform:translateX(-50%);z-index:9;padding:9px 16px;border-radius:99px;border:1.5px solid #C99A3A;background:rgb(255 246 232 / .96);color:#5A2A0A;font-size:14px;font-weight:700;box-shadow:0 2px 8px rgb(0 0 0 / .3)';
    b.addEventListener('click', () => { ctx?.track?.('mini', { id, v: cur, r: 'assist' }); skipped = true; st.assisted = true; b.remove(); end('先過關，下次再來挑戰！'); });
    host.appendChild(b); st.onCleanup(() => b.remove());
  });
  // 玩過 3 次的老玩家：說明泡泡不再出現，底下的小提示 3 秒後淡掉（CSS .veteran）
  if (!only && countPlay(id) > 3) { st.veteran = true; st.svg.classList.add('veteran'); }
  if (only) return def[only](st, o, end);
  const extra = (t1) => { let v = (o?.__v && def[o.__v]) ? o.__v : pickBC(id); const alt = v === 'B' ? 'C' : 'B';
    // 今天的「每日一問」已經玩過了：點一下就過的加碼換成另一個；兩個都是的話今天就不再出加碼
    if (QUICK.has(id + v) && quickDone()) { if (def[alt] && !QUICK.has(id + alt)) v = alt; else return end(t1); }
    cur = v; st.lastV = v; st.later(250, () => { st.buttons([]); def.scene?.(st, o); /* 上一關的家具、掃把、按鈕清掉，不要疊在下一關上 */ def[v](st, o, (t2) => end([t1, t2].filter(Boolean).join('　'))); }); };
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
  { const d = ITEMS[id]; if (!o.only && !d.A && ['B', 'C'].every((v) => !d[v] || QUICK.has(id + v)) && quickDone()) { done?.(''); return; } } // 今天的每日一問玩過了，這種單題加碼不再開
  const wrap = ctx.$('#sceneWrap'), host = ctx.$('#miniHost');
  hidden = [...document.querySelectorAll('nav.bar:not([hidden]), #godBar, #festBtn, #questBtn')];
  hidden.forEach((el) => { el.dataset.miniHid = '1'; el.hidden = true; });
  host.hidden = false; wrap.classList.add('festing');
  const close = () => { stage?.destroy(); stage = null; host.hidden = true; wrap.classList.remove('festing'); hidden.forEach((el) => { if (el.dataset.miniHid) { el.hidden = false; delete el.dataset.miniHid; } }); hidden = []; };
  gotLog = [];
  const title = TITLES[id] || '小加碼', back = o.doneLabel === '好了' || !o.doneLabel ? '回殿裡繼續' : o.doneLabel;
  stage = makeStage(host, { sfx: ctx.sfx, say: ctx.say, title, goal: '玩完有福氣幣', // ✕ = 不玩了：同一張結果卡，說清楚沒有獎勵
    onClose: () => { ctx.track?.('mini', { id, r: 'skip' }); stage?.result({ status: 'skip', title: `先不玩「${title}」`, say: '原本的參拜照常進行。', got: [], next: '這次沒有獎勵，之後還會再遇到。', buttons: [{ label: back, primary: true, on: () => { close(); done?.(''); } }, { label: '再玩一次', on: () => { close(); runMini(id, o, done); } }] }); } });
  const full = { chars: ctx.chars, me: ctx.chars.me(), esc: ctx.esc, state: ctx.state, save: ctx.save, ...o };
  const st = stage; st.inMini = true;
  if (o.__pro) st.goal(`進階挑戰：${o.__pro} 秒內完成`);
  try {
    playItem(id, st, full, (text) => {
      const assisted = !!st.assisted;
      const g = st.grade, k = st.gkey, pro = !assisted && !o.__pro && !o.only && k && canPro(ctx.state, k);
      st.result({ status: assisted ? 'assist' : 'done', title, say: `${text || '完成了！'}${starsHtml(g) ? `<br>${starsHtml(g)}` : ''}${!assisted && st.surprise ? st.surprise.html : ''}`, got: assisted ? [] : [...gotLog], next: assisted ? '用了「直接過關」，這次沒有獎勵，原本的流程照走。' : (gotLog.length ? '' : '今天的獎勵已經領滿了，照樣玩得開心。'),
        buttons: [{ label: back, primary: true, on: () => { close(); done?.(text); } },
          ...(assisted ? [{ label: '再玩一次', on: () => { close(); runMini(id, o, done); } }] : []), // 用了「直接過關」＝沒玩完：給重玩，不重複發獎勵（審查 #5）
          ...(pro ? [{ label: `進階挑戰：${proLimit(ctx.state, k)} 秒內完成`, on: () => { const lim = proLimit(ctx.state, k), v = st.lastV; close(); runMini(id, { ...o, __v: v, __pro: lim }, done); } }] : [])] });
    }, o.only);
  } catch (e) { console.error('mini', id, e); close(); done?.(''); }
}

/** 每天固定會做的動作（點燭、上香…）：加碼只在一部分的日子出現，天天做不會膩。p = 出現機率
 *  不打斷參拜：玩家自己按的按鈕（cb 有值，例如祈福卡、平安符）直接做原本的事，不攔；
 *  做完動作之後才冒出來的加碼，一天最多 2 個，而且要等手指停下來 5 秒（還在連續點燭、上香時不會跳出來）。 */
let popTimer = 0;
export function maybeMini(id, o, cb, p = .5) {
  if (!ctx || localStorage.getItem('mini-off') === '1') { cb?.(); return; }
  if (cb && (id === 'card' || id === 'amulet')) { cb(); return; } // 自己按的按鈕不攔
  if (Math.random() >= p) { cb?.(); return; }
  const t = new Date().toDateString(), m = (ctx.state.minid ||= {}); // 同一個加碼一天只出一次
  if (m[id] === t) { cb?.(); return; } m[id] = t; ctx.save?.();
  if (cb) { runMini(id, { doneLabel: '好了', ...o }, cb); return; } // 本來就要等它的（獻供、添油…）照舊
  const day = new Date().toDateString(), q = (ctx.state.minipop ||= { d: '', n: 0 });
  if (q.d !== day) { q.d = day; q.n = 0; }
  if (q.n >= 2) return;
  q.n++; ctx.save?.();
  const wrap = ctx.$('#sceneWrap'); let last = Date.now(), tries = 0;
  const touch = () => { last = Date.now(); }; wrap.addEventListener('pointerdown', touch, true);
  clearInterval(popTimer);
  popTimer = setInterval(() => {
    tries++;
    const busy = !wrap || wrap.hidden || wrap.classList.contains('festing') || wrap.classList.contains('tooling') || document.querySelector('.sheet:not([hidden])');
    if (tries > 24) { clearInterval(popTimer); wrap.removeEventListener('pointerdown', touch, true); q.n--; return; } // 2 分鐘還在忙：今天不彈了
    if (busy || Date.now() - last < 5000) return;
    clearInterval(popTimer); wrap.removeEventListener('pointerdown', touch, true);
    invite(id, o);
  }, 5000);
}

/** 廟公的小邀請：不蓋住畫面，想玩就點，不點 12 秒後自己收起來（這個加碼今天就不再出現）。 */
function invite(id, o) {
  const wrap = ctx.$('#sceneWrap'); document.querySelector('.mini-invite')?.remove();
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mini-invite';
  b.innerHTML = '<span>廟公：要不要試試小加碼？</span><em>玩完有福氣幣</em>';
  const gone = () => { clearTimeout(tm); b.classList.add('out'); setTimeout(() => b.remove(), 300); };
  const tm = setTimeout(gone, 12000);
  b.addEventListener('click', () => { gone(); runMini(id, { doneLabel: '好了', ...o }, null); });
  wrap.appendChild(b);
}

/** 一個遊戲有好幾個加碼時，每次只玩其中一個（輪流，不跟上次一樣） */
export function withExtrasAny(ids, st, o) { return withExtras(ids.length > 1 ? pickNew(ids, `fx-${ids[0]}`) : ids[0], st, o); }
/** 把一個關卡包起來：關卡結束後先玩加碼，再接原本的下一步 */
export function xr(id, fn) { return (st, o, next) => fn(st, o, (...a) => playItem(id, st, o, () => next(...a))); }
