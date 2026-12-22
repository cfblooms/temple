// 21 天小修行（12-22 回訪新點子 N5 A＋B＋C）
//   A：挑一個小習慣＋一位陪你的神明，做到就蓋一格，21 格圓滿。漏掉不歸零，慢慢蓋滿就好。
//   B：蓋章時可以寫一句感恩日記（只存在自己手機）。
//   C：跟家人一起修行：有「全家共用一座廟」的話，家人看得到你今天做到了沒（只傳第幾個習慣，不傳自己打的字）。
// 存檔：state.habit = { h: 習慣索引（-1 自訂）, own: 自訂文字, god, start, days: [dayKey], notes: {dayKey: 一句話}, done: 已圓滿次數 }
import { wallet } from './wallet.js';

export const HABITS = ['早點睡覺', '每天多喝水', '走路 20 分鐘', '睡前少滑手機', '讀書 10 分鐘', '跟家人說謝謝', '記帳存一點錢', '吃一份蔬果'];
const GOAL = 21;
const CHEER = ['開始就是最難的一步，你做到了。', '第二天，慢慢來。', '三天了，習慣正在發芽。', '今天也有記得，很好。', '一點一點，就會不一樣。', '已經快一週了。', '一週圓滿！給自己拍拍手。'];

export function createHabit({ state, save, dayKey, openSheet, closeSheet, esc, toast, halls, thumb, social, sfx, burst, decor, shard }) {
  const H = () => state.habit;
  const name = (h = H()) => (h ? (h.h >= 0 ? HABITS[h.h] : h.own || '自訂修行') : '');
  const doneToday = () => !!H()?.days?.includes(dayKey());
  const count = () => H()?.days?.length || 0;
  const line = () => (H() ? `${name()}・${count()}／${GOAL}${doneToday() ? '（今天蓋好了）' : '・今天還沒蓋'}` : '挑一個小習慣，神明陪你 21 天');

  function pickView() {
    const gods = Object.keys(halls);
    const body = openSheet('21 天小修行', `
      <p class="hint">挑一個想養成的小習慣，再挑一位陪你的神明。做到了就回來蓋一格，漏掉不歸零，蓋滿 21 格就圓滿。</p>
      <div class="hb-pick">${HABITS.map((t, i) => `<button type="button" class="hb-opt" data-h="${i}">${t}</button>`).join('')}
        <label class="hb-own"><input type="text" maxlength="12" placeholder="或自己寫一個（12 字內）" id="hbOwn"></label></div>
      <p class="hint" style="margin-top:10px">陪你的神明：</p>
      <div class="hb-gods">${gods.map((g) => `<button type="button" class="hb-god${g === (state.home || 'main') ? ' on' : ''}" data-g="${g}"><img src="${thumb(g)}" alt=""><span>${esc(halls[g].god)}</span></button>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button type="button" class="btn gold" id="hbGo" disabled>先選一個習慣</button></div>`);
    let h = null, g = state.home || 'main';
    const go = body.querySelector('#hbGo'), own = body.querySelector('#hbOwn');
    const ready = () => { go.disabled = h == null && !own.value.trim(); go.textContent = go.disabled ? '先選一個習慣' : '開始修行'; };
    body.querySelector('.hb-pick').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; h = +b.dataset.h; own.value = ''; body.querySelectorAll('.hb-opt').forEach((x) => x.classList.toggle('on', x === b)); ready(); });
    own.addEventListener('input', () => { if (own.value.trim()) { h = null; body.querySelectorAll('.hb-opt').forEach((x) => x.classList.remove('on')); } ready(); });
    body.querySelector('.hb-gods').addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (!b) return; g = b.dataset.g; body.querySelectorAll('.hb-god').forEach((x) => x.classList.toggle('on', x === b)); });
    go.addEventListener('click', () => {
      state.habit = { h: h == null ? -1 : h, own: h == null ? own.value.trim().replace(/[<>]/g, '').slice(0, 12) : '', god: g, start: dayKey(), days: [], notes: {}, done: H()?.done || 0 };
      save(); sfx?.knock?.(); closeSheet(); setTimeout(open, 80);
    });
  }

  function mark(note) {
    const h = H(); if (!h || doneToday()) return;
    h.days.push(dayKey()); if (note) h.notes[dayKey()] = note.replace(/[<>]/g, '').slice(0, 30);
    const n = h.days.length; let extra = '';
    wallet.earn(5, '21 天小修行');
    if (n === 7) { shard?.(3); extra = '<br>蓋滿一週：擺飾碎片 +3'; }
    if (n === 14) { wallet.earn(50, '修行兩週'); extra = '<br>蓋滿兩週：福氣幣 +50'; }
    if (n >= GOAL) {
      h.done = (h.done || 0) + 1; wallet.earn(100, '修行圓滿');
      const t = `${halls[h.god]?.god || ''}座下修行人`; if (!(state.seasonTitles ||= []).includes(t)) state.seasonTitles.push(t);
      const d = decor?.()?.gift?.('21 天修行圓滿');
      extra = `<br><b>21 天圓滿！</b>福氣幣 +100、稱號「${esc(t)}」${d ? `、${esc(d)}` : ''}`;
    }
    save(); social?.habit?.(h.h);
    burst?.('spark', 182, 400, 14);
    toast(`<b>修行第 ${n} 格</b>　福氣幣 +5${extra}`);
  }

  async function open() {
    const h = H(); if (!h) return pickView();
    if (h.days.length >= GOAL && !doneToday()) { // 上一輪圓滿了：可以再挑一個
      const body = openSheet('21 天小修行', `<p class="hint">「${esc(name())}」已經圓滿了（共圓滿 ${h.done} 次）。要再挑一個新習慣嗎？</p><div class="row"><button type="button" class="btn gold" id="hbNew">再挑一個</button></div>`);
      body.querySelector('#hbNew').addEventListener('click', () => { closeSheet(); setTimeout(pickView, 80); });
      return;
    }
    const n = count(), god = halls[h.god] || halls.main, today = doneToday();
    const cells = Array.from({ length: GOAL }, (_, i) => `<i class="hb-cell${i < n ? ' on' : ''}${i === n && !today ? ' next' : ''}">${i < n ? '印' : i + 1}</i>`).join('');
    const notes = Object.entries(h.notes || {}).slice(-5).reverse();
    const body = openSheet('21 天小修行', `
      <div class="hb-head"><img src="${thumb(h.god)}" alt=""><div><b>${esc(name())}</b><small>${esc(god.god)}陪你・第 ${n}／${GOAL} 格</small></div></div>
      <p class="hb-say">${esc(god.god)}：「${today ? '今天做到了，明天見。' : CHEER[Math.min(n, CHEER.length - 1)] + '今天做到了就來蓋一格。'}」</p>
      <div class="hb-grid">${cells}</div>
      ${today ? '<p class="hint">今天已經蓋好了。漏掉不會歸零，明天記得回來。</p>' : `
        <label class="hb-note"><span>一句感恩日記（可不寫）</span><input type="text" id="hbNote" maxlength="30" placeholder="今天想謝謝……"></label>
        <div class="row"><button type="button" class="btn gold" id="hbMark">今天做到了，蓋章</button></div>`}
      ${notes.length ? `<details class="hb-notes"><summary>我的感恩日記（最近 ${notes.length} 則）</summary><ul>${notes.map(([d, t]) => `<li><small>${d.slice(5)}</small>${esc(t)}</li>`).join('')}</ul></details>` : ''}
      <div class="hb-fam" id="hbFam"></div>
      <div class="row"><button type="button" class="btn ghost" id="hbShare">找家人一起修行</button><button type="button" class="btn ghost" id="hbReset">換一個習慣</button></div>`);
    body.querySelector('#hbMark')?.addEventListener('click', () => { mark(body.querySelector('#hbNote').value.trim()); closeSheet(); setTimeout(open, 600); });
    body.querySelector('#hbReset').addEventListener('click', () => { if (h.days.length && !confirmSwap(body)) return; closeSheet(); setTimeout(pickView, 80); });
    body.querySelector('#hbShare').addEventListener('click', () => share(body));
    // C：家人今天做到了沒
    const fam = await social?.famHabit?.().catch?.(() => null);
    const box = body.querySelector('#hbFam');
    if (box && fam?.members?.length > 1) box.innerHTML = `<p class="hint">家人修行：</p><ul class="soc-fam">${fam.members.map((m) => `<li class="${m.habitDone ? 'on' : ''}"><b>${esc(m.name)}${m.me ? '（你）' : ''}</b><small>${m.habit >= 0 && HABITS[m.habit] ? HABITS[m.habit] : m.habit === -1 ? '自訂修行' : '還沒開始'}${m.habitDone ? '・今天做到了' : ''}</small></li>`).join('')}</ul>`;
  }
  // 換習慣要按兩次（已經蓋了幾格）
  function confirmSwap(body) {
    const b = body.querySelector('#hbReset');
    if (b.dataset.sure) return true;
    b.dataset.sure = 1; b.textContent = `再按一次：放棄目前 ${count()} 格`; return false;
  }
  async function share(body) {
    const text = `我在小廟修行 21 天：「${name()}」，已經 ${count()} 格了。一起來，每天互相看得到有沒有做到。`;
    const url = location.origin + location.pathname;
    try { if (navigator.share) { await navigator.share({ title: '一起修行 21 天', text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); } catch { /* 不能複製也沒關係 */ }
    const p = document.createElement('p'); p.className = 'hint'; p.textContent = social?.avail ? '已複製邀請文字。到「一起拜」建立全家的廟，把家庭碼給家人，就看得到彼此的修行。' : '已複製邀請文字，貼給家人就好。';
    body.appendChild(p);
  }
  return { open, line, doneToday, count, has: () => !!H() };
}
