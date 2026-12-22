// 一起拜（12-21 黏著度方案第 3 批：R3 A＋C、R7 A＋B＋C）
//   今天幾人一起拜＋選擇式祝福牆、好友互點燈（送朋友一盞燈）、邀請碼（朋友第一次上香，雙方各得福氣幣）、全家共用一座廟。
//   伺服器是 functions/api/social.js（D1）。伺服器沒開、沒綁 D1、還沒有雲端存檔時，這些功能整個藏起來，遊戲照常。
// 存檔：state.friends = [{ pub, name }]、state.invBy（別人給的邀請碼）、state.invSent、state.invGot、state.lampsGot、state.prayDay、state.wishDay
import { wallet } from './wallet.js';

export const WISHES = ['平安', '健康', '發財', '上岸', '脫單', '順利', '家和', '好眠'];
const API = '/api/social';
const INVITE_FU = 100, LAMP_FU = 3;

export function initSocial({ state, save, cloud, openSheet, closeSheet, esc, toast, sfx, track, dayKey, shareUrl, fest }) {
  let avail = false, me = '', last = null, gx = null;
  const call = async (op, body) => {
    const r = await fetch(body ? API : `${API}?op=${op}`, { method: body ? 'POST' : 'GET', headers: { 'x-temple-key': cloud.code(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify({ op, ...body }) : undefined });
    const j = await r.json().catch(() => ({}));
    if (r.status === 503) avail = false;
    return { ok: r.ok, status: r.status, ...j };
  };
  const name = () => state.name || '香客';

  // 別人給的邀請連結：?inv=ABCD1234 → 記下來，網址拿掉
  try {
    const u = new URL(location.href), c = (u.searchParams.get('inv') || '').toUpperCase();
    if (/^[A-Z0-9]{8}$/.test(c)) { if (!state.invBy && !state.invSent) { state.invBy = c; save(); } u.searchParams.delete('inv'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  } catch { /* 沒有網址也沒關係 */ }

  async function boot() { // 沒有後端的環境（本機開發、單檔版）/api 會回網頁本身：沒有數字 n 就不算
    if (!cloud.enabled) return;
    try { const t = await call('today'); if (!t.ok || typeof t.n !== 'number') return; avail = true; last = t; } catch { return; }
    try { const m = await call('me'); if (m.ok) me = m.pub; } catch { /* 還沒有雲端存檔：等第一次存檔再試 */ }
    if (state.invBy && !state.invSent && me) {
      const r = await call('invite', { code: state.invBy }).catch(() => ({}));
      if (r.ok || r.error === 'too-late' || r.error === 'bad-code') { state.invSent = 1; save(); }
    }
    inbox();
    loadGx();
  }

  async function inbox() {
    if (!avail) return;
    const r = await call('inbox').catch(() => null);
    if (!r?.ok) return;
    me = r.pub || me;
    const gifts = r.gifts || [];
    if (!gifts.length) return;
    const lamps = gifts.filter((g) => g.kind === 'lamp'), inv = gifts.filter((g) => g.kind === 'invite');
    if (lamps.length) {
      state.lampsGot = (state.lampsGot || 0) + lamps.length;
      wallet.earn(LAMP_FU * Math.min(lamps.length, 10), '好友點燈');
      const who = [...new Set(lamps.map((g) => g.from_name || '香客'))].slice(0, 3).map(esc).join('、');
      toast(`<b>${who}${lamps.length > 1 ? ` 等 ${lamps.length} 位` : ''}幫你點了一盞燈</b><br>福氣幣 +${LAMP_FU * Math.min(lamps.length, 10)}。到「今日 → 一起拜」也幫他們點一盞吧。`);
    }
    if (inv.length) {
      wallet.earn(INVITE_FU * inv.length, '邀請朋友');
      setTimeout(() => toast(`<b>${esc(inv[0].from_name || '朋友')}跟著你的邀請來拜拜了</b><br>同行福氣幣 +${INVITE_FU * inv.length}`), 2800);
    }
    save(); track?.('social_inbox', { lamp: lamps.length, invite: inv.length });
    call('seen', { gids: gifts.map((g) => g.gid) }).catch(() => {});
  }

  // 每天第一次上香之後（main.js checkin）
  async function pray() {
    if (!avail || state.prayDay === dayKey()) return;
    const r = await call('pray', { name: name() }).catch(() => null);
    if (!r?.ok) return;
    state.prayDay = dayKey(); last = r; save();
    if (gx?.cur) gx.cur.n++, gx.cur.mine++;
    festCheck();
    if (r.invited && !state.invGot) { state.invGot = 1; save(); wallet.earn(INVITE_FU, '受邀同行'); setTimeout(() => toast(`<b>朋友邀你來的，一起拜第一天</b><br>同行福氣幣 +${INVITE_FU}`), 3200); }
    setTimeout(() => toast(`<b>今天已經有 ${r.n} 人一起拜</b><br>到「今日 → 一起拜」送一句祝福到祈福牆。`), 4600);
  }

  // 全體共修（N6 A＋B＋C）：每週全廟點燈、節慶全體祈福、祈福牆每週話題
  const GX_FU = 50, FEST_FU = 30;
  async function loadGx() {
    const r = await call('gx').catch(() => null); if (!r?.ok) return null;
    gx = r;
    // 上週全廟點燈達標、你也有點：補發一次
    const L = r.last;
    if (L && L.n >= L.goal && L.mine > 0 && state.gxClaim !== L.week) {
      state.gxClaim = L.week; save(); wallet.earn(GX_FU, '全廟點燈達標');
      setTimeout(() => toast(`<b>上週全廟點燈達標了！</b><br>大家一起點了 ${L.n} 盞（你點了 ${L.mine} 盞），福氣幣 +${GX_FU}`), 5200);
    }
    return r;
  }
  const festGoal = () => Math.max(20, Math.round((gx?.cur?.goal || 50) / 5));
  function festCheck() {
    const f = fest?.(); if (!f || !last || state.prayDay !== dayKey() || state.festGx === dayKey()) return;
    if ((last.n || 0) >= festGoal()) { state.festGx = dayKey(); save(); wallet.earn(FEST_FU, `${f}全體祈福`); toast(`<b>${esc(f)}全體祈福圓滿</b><br>今天 ${last.n} 人一起拜，福氣幣 +${FEST_FU}`); }
  }
  const gxLine = () => (gx?.cur ? `這週全廟點燈 ${gx.cur.n}／${gx.cur.goal} 盞${gx.cur.n >= gx.cur.goal ? '（達標）' : ''}・你點了 ${gx.cur.mine} 盞` : '');
  function gxHtml() {
    if (!gx?.cur) return '';
    const c = gx.cur, pct = Math.min(100, Math.round((c.n / c.goal) * 100)), t = gx.topic, sum = t.votes.reduce((a, b) => a + b, 0) || 1, f = fest?.();
    return `
      <h3 class="quest-h">每週全廟點燈</h3>
      <div class="gx-bar" role="progressbar" aria-valuenow="${c.n}" aria-valuemax="${c.goal}"><i style="width:${pct}%"></i><b>${c.n}／${c.goal} 盞</b></div>
      <p class="hint">${c.n >= c.goal ? '這週已經達標！' : `還差 ${c.goal - c.n} 盞。`}每個人每天上香就點亮一盞，達標後下週打開，有點燈的人都得福氣幣 ${GX_FU}。你這週點了 ${c.mine} 盞。</p>
      ${f ? `<h3 class="quest-h">${esc(f)}全體祈福</h3><div class="gx-bar fest"><i style="width:${Math.min(100, Math.round(((last?.n || 0) / festGoal()) * 100))}%"></i><b>${last?.n || 0}／${festGoal()} 人</b></div>
        <p class="hint">今天一起來拜的人到 ${festGoal()} 人就圓滿，有上香的人福氣幣 +${FEST_FU}。${state.festGx === dayKey() ? '你已經領到了。' : ''}</p>` : ''}
      <h3 class="quest-h">祈福牆話題・${esc(t.q)}</h3>
      <div class="gx-topic">${t.opts.map((o, i) => `<button type="button" class="gx-opt${t.my === i ? ' on' : ''}" data-v="${i}"><span>${esc(o)}</span><i style="width:${Math.round((t.votes[i] / sum) * 100)}%"></i><small>${t.votes[i]}</small></button>`).join('')}</div>
      <p class="hint">${t.my == null ? '選一個，看看大家怎麼想。每週一換題。' : '你已經選了，可以改。每週一換題。'}</p>`;
  }

  async function open() {
    if (!avail) { openSheet('一起拜', '<p class="hint">一起拜要連上雲端才能用，現在連不上。你的參拜照常，不受影響。</p>'); return; }
    const body = openSheet('一起拜', '<p class="hint">讀取中……</p>');
    const [t, fam] = await Promise.all([call('today').catch(() => last), call('fam').catch(() => ({})), loadGx()]);
    if (t?.ok) last = t;
    festCheck();
    const wishes = new Map((last?.wishes || []).map(([w, c]) => [w, c]));
    const friends = state.friends || [];
    const invUrl = me ? shareUrl(`?inv=${me}`) : '';
    body.innerHTML = `
      <div class="soc-count"><b>${last?.n || 0}</b><span>人今天來拜拜</span></div>
      ${gxHtml()}
      <h3 class="quest-h">祈福牆</h3>
      <p class="hint">${state.wishDay === dayKey() ? '你今天的祝福已經掛上去了，可以換一句。' : '挑一句祝福，掛到今天的祈福牆（只能選，不能打字）。'}${state.prayDay === dayKey() ? '' : '先上一炷香才能掛。'}</p>
      <div class="soc-wishes">${WISHES.map((w, i) => `<button type="button" class="chip" data-w="${i}" ${state.prayDay === dayKey() ? '' : 'disabled'}>${w}<small>${wishes.get(w) || 0}</small></button>`).join('')}</div>
      <h3 class="quest-h">好友互點燈</h3>
      ${me ? `<p class="hint">你的好友碼：<b class="soc-code">${me}</b>　朋友輸入它就能幫你點燈。</p>
      <div class="row"><button type="button" class="btn gold" id="socInvite">邀請朋友一起拜</button></div>
      <p class="hint">朋友用你的邀請連結來、第一次上香後，你們各得福氣幣 ${INVITE_FU}。</p>` : '<p class="hint">雲端存檔還在建立，晚一點再來。</p>'}
      <div class="soc-add"><input type="text" id="socCode" maxlength="8" placeholder="朋友的好友碼" autocapitalize="characters"><input type="text" id="socName" maxlength="12" placeholder="稱呼"><button type="button" class="btn" id="socAdd">加入</button></div>
      ${friends.length ? `<ul class="soc-friends">${friends.map((f, i) => `<li><b>${esc(f.name)}</b><small>${f.pub}</small><button type="button" class="btn ${f.lit === dayKey() ? 'ghost' : 'gold'}" data-lamp="${i}" ${f.lit === dayKey() ? 'disabled' : ''}>${f.lit === dayKey() ? '今天點過了' : '幫他點燈'}</button></li>`).join('')}</ul>` : ''}
      <h3 class="quest-h">我家的廟</h3>
      ${fam?.code ? `<p class="hint">家庭碼：<b class="soc-code">${fam.code}</b>（最多 8 人）</p>
        <ul class="soc-fam">${(fam.members || []).map((m) => `<li class="${m.prayed ? 'on' : ''}"><b>${esc(m.name)}${m.me ? '（你）' : ''}</b><small>${m.prayed ? '今天拜過了' : '今天還沒來'}</small></li>`).join('')}</ul>
        <p class="hint">${(fam.members || []).filter((m) => m.prayed).length}／${(fam.members || []).length} 人今天上過香</p>
        <button type="button" class="btn ghost" id="famLeave">離開這個家庭</button>`
      : `<p class="hint">全家一起拜：建一個家庭碼給家人，就能看到誰今天上過香。</p>
        <div class="row"><button type="button" class="btn gold" id="famNew">建立我家的廟</button></div>
        <div class="soc-add"><input type="text" id="famCode" maxlength="6" placeholder="家人給的家庭碼" autocapitalize="characters"><button type="button" class="btn" id="famJoin">加入</button></div>`}
      <p class="hint" id="socMsg" role="status"></p>`;
    const msg = (t) => { const m = body.querySelector('#socMsg'); if (m) m.textContent = t; };
    body.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', async () => {
      const r = await call('vote', { opt: +b.dataset.v }).catch(() => null);
      if (r?.ok) { gx = { ...gx, ...r }; sfx?.chime?.(); track?.('social_topic'); open(); } else msg('現在連不上，等一下再試。');
    }));
    body.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', async () => {
      const r = await call('pray', { wish: +b.dataset.w, name: name() }).catch(() => null);
      if (r?.ok) { state.wishDay = dayKey(); last = r; save(); sfx?.chime?.(); track?.('social_wish'); open(); } else msg('現在連不上，等一下再試。');
    }));
    body.querySelector('#socInvite')?.addEventListener('click', async () => {
      track?.('social_invite');
      const text = `我在心靈大廟拜拜，一起來吧！用我的邀請連結，第一次上香我們都有福氣幣。`;
      try { if (navigator.share) { await navigator.share({ title: '心靈大廟', text, url: invUrl }); return; } } catch { return; }
      try { await navigator.clipboard.writeText(`${text}\n${invUrl}`); msg('邀請連結複製好了，貼給朋友就行。'); } catch { msg(invUrl); }
    });
    body.querySelector('#socAdd')?.addEventListener('click', () => {
      const pub = body.querySelector('#socCode').value.trim().toUpperCase(), nm = body.querySelector('#socName').value.trim().slice(0, 12) || '朋友';
      if (!/^[A-Z0-9]{8}$/.test(pub) || pub === me) { msg('好友碼是 8 個英文字母或數字。'); return; }
      const l = (state.friends ||= []); if (!l.some((f) => f.pub === pub)) { l.push({ pub, name: nm }); save(); }
      open();
    });
    body.querySelectorAll('[data-lamp]').forEach((b) => b.addEventListener('click', async () => {
      const f = state.friends[+b.dataset.lamp]; b.disabled = true;
      const r = await call('lamp', { to: f.pub, name: name() }).catch(() => null);
      if (r?.ok || r?.error === 'already') { f.lit = dayKey(); save(); sfx?.chime?.(); track?.('social_lamp'); open(); }
      else { b.disabled = false; msg(r?.error === 'no-user' ? '找不到這個好友碼，請朋友再確認一次。' : r?.error === 'limit' ? '今天點太多盞了，明天再點。' : '現在連不上，等一下再試。'); }
    }));
    body.querySelector('#famNew')?.addEventListener('click', async () => { const r = await call('famCreate', { name: name() }).catch(() => null); if (r?.ok) { track?.('social_fam', { how: 'new' }); open(); } else msg('現在連不上，等一下再試。'); });
    body.querySelector('#famJoin')?.addEventListener('click', async () => {
      const code = body.querySelector('#famCode').value.trim().toUpperCase();
      const r = await call('famJoin', { code, name: name() }).catch(() => null);
      if (r?.ok) { track?.('social_fam', { how: 'join' }); open(); } else msg(r?.error === 'no-fam' ? '找不到這個家庭碼。' : r?.error === 'full' ? '這個家已經 8 個人了。' : r?.error === 'bad-code' ? '家庭碼是 6 個英文字母或數字。' : '現在連不上，等一下再試。');
    });
    body.querySelector('#famLeave')?.addEventListener('click', async () => { await call('famLeave', {}).catch(() => null); open(); });
  }

  // 21 天小修行（N5-C）：蓋章時記一筆，家人在「全家共用一座廟」看得到
  const habit = (h) => { if (avail) call('habit', { h }).catch(() => null); };
  const famHabit = async () => (avail ? call('fam').catch(() => null) : null);
  return { boot, pray, open, inbox, habit, famHabit, gxLine, get avail() { return avail; }, count: () => last?.n || 0 };
}
