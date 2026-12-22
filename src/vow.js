// 心願簿＋還願（12-21 黏著度方案 R2）
//   求籤時留下的心願會記在心願簿。3 天、7 天後打開遊戲，那位神明會問「後來怎麼了？」
//   成真了 → 還願：在那一殿掛一面還願牌＋福氣幣；還在努力 → 14 天後再問；放下了 → 收起來。
//   年底回顧卡（R2-B）：這一年許了幾個願、實現幾個，做成圖片分享（不印心願內容，只印數字）。
// 存檔：state.vows = [{ id, date, hall, god, wish, no, st: 'open'|'try'|'done'|'let', next: dayKey, done? }]
//       state.vowAsked = 今天問過的 dayKey（一天最多問一次）
import { wallet } from './wallet.js';

const DONE_FU = 66;
const TRY_FU = 6;
const MAX_OPEN = 12;

export function createVows({ state, save, dayKey, HALLS, openSheet, closeSheet, sheetOpen, donateAsk, toast, sfx, esc, burst, track, curHall }) {
  const list = () => (state.vows ||= []);
  const addDays = (n, d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() + n); return dayKey(x); };
  const toDate = (k) => new Date(k.replace(/-/g, '/'));
  const ago = (k) => Math.round((toDate(dayKey()) - toDate(k)) / 864e5);
  const due = (v) => (v.st === 'open' || v.st === 'try') && toDate(v.next) <= toDate(dayKey());

  function add(hall, wish, no = 0) {
    wish = String(wish || '').trim().slice(0, 30);
    if (!wish || !HALLS[hall]) return null;
    const l = list();
    if (l.some((v) => v.wish === wish && (v.st === 'open' || v.st === 'try'))) return null; // 同一個心願不重複記
    const open = l.filter((v) => v.st === 'open' || v.st === 'try');
    if (open.length >= MAX_OPEN) open[0].st = 'let'; // 太多了：最舊的自動收起來
    const v = { id: Date.now().toString(36), date: dayKey(), hall, god: HALLS[hall].god, wish, no, st: 'open', next: addDays(3) };
    l.push(v); save(); track?.('vow_add', { hall });
    return v;
  }

  // 神明回頭問：一天最多一個
  function ask() {
    if (state.vowAsked === dayKey()) return false;
    const v = list().find(due);
    if (!v) return false;
    state.vowAsked = dayKey(); save();
    const d = ago(v.date);
    const body = openSheet(`${v.god}想問你`, `
      <div class="vow-ask">
        <p class="vow-god">「${d} 天前，你在我這裡說：</p>
        <p class="vow-wish">${esc(v.wish)}</p>
        <p class="vow-god">後來怎麼了？」</p>
      </div>
      <div class="vow-btns">
        <button class="btn gold" data-v="done">成真了，回來還願</button>
        <button class="btn" data-v="try">還在努力</button>
        <button class="btn ghost" data-v="let">放下了，謝謝</button>
      </div>`);
    body.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => answer(v, b.dataset.v, body)));
    return true;
  }

  function answer(v, how, body) {
    track?.('vow_answer', { how, days: ago(v.date) });
    if (how === 'done') {
      v.st = 'done'; v.done = dayKey(); save();
      wallet.earn(DONE_FU, '還願');
      sfx?.chime?.(); burst?.('heart', 182, 360, 8);
      body.innerHTML = `
        <div class="vow-plaque" aria-label="還願牌"><small>還願</small><b>${esc(v.wish)}</b><span>${esc(state.name || '信眾')} 敬謝・${v.done.replace(/-/g, '.')}</span></div>
        <p class="hint">恭喜！還願牌掛在${esc(v.god)}的殿裡了，福氣幣 +${DONE_FU}。真實的廟裡，願望實現了會帶供品回來謝神；有空就去${esc(v.god)}那裡上一炷香吧。</p>
        <button class="btn gold" id="vowOk">好</button>`;
    } else if (how === 'try') {
      v.st = 'try'; v.next = addDays(14); save();
      wallet.earn(TRY_FU, '神明加油');
      body.innerHTML = `<p class="vow-god">「慢慢來，我陪著你。兩個禮拜後再跟我說說。」</p><p class="hint">福氣幣 +${TRY_FU}</p><button class="btn gold" id="vowOk">好</button>`;
    } else {
      v.st = 'let'; save();
      body.innerHTML = `<p class="vow-god">「放下也是一種圓滿。有新的心事，隨時來找我。」</p><button class="btn gold" id="vowOk">好</button>`;
    }
    body.querySelector('#vowOk').addEventListener('click', closeSheet);
    if (how === 'done') donateAsk?.(v.id, body); // 12-22 D1：還願那一刻問一次要不要添香油
  }

  // 心願簿：今日面板進來
  function open() {
    const l = list();
    const yr = String(new Date().getFullYear());
    const mine = l.filter((v) => v.date.startsWith(yr));
    const row = (v) => `<li class="vow-row st-${v.st}"><b>${esc(v.wish)}</b><small>${esc(v.god)}・${v.date.slice(5).replace('-', '/')}${v.st === 'done' ? '・已還願' : v.st === 'let' ? '・放下了' : `・${v.next.slice(5).replace('-', '/')} 神明會問你`}</small></li>`;
    const body = openSheet('心願簿', `
      <p class="hint">求籤時留下的心願會記在這裡（只有你看得到）。過幾天神明會回頭問你後來怎麼了，願望成真就回來還願。</p>
      <div class="vow-new"><input type="text" id="vowIn" maxlength="30" placeholder="想跟${esc(HALLS[curHall()]?.god || '神明')}說的心願"><button class="btn gold" id="vowAdd">記下</button></div>
      ${l.length ? `<ul class="vow-list">${[...l].reverse().map(row).join('')}</ul>` : '<p class="hint">還沒有心願。</p>'}
      <button class="btn" id="vowYear">${yr} 心願回顧卡（${mine.length} 個願、${mine.filter((v) => v.st === 'done').length} 個實現）</button>`);
    body.querySelector('#vowAdd').addEventListener('click', () => {
      const v = add(curHall(), body.querySelector('#vowIn').value);
      if (v) { sfx?.chime?.(); toast(`<b>心願記下了</b><br>${esc(v.god)}三天後會問你後來怎麼了。`); open(); }
    });
    body.querySelector('#vowYear').addEventListener('click', () => open.onYear?.());
  }

  // 年底回顧卡（只印數字，不印心願內容）
  async function renderYear(faceUrl, topGod, best) {
    const yr = String(new Date().getFullYear());
    const mine = list().filter((v) => v.date.startsWith(yr));
    const done = mine.filter((v) => v.st === 'done').length;
    const W = 800, H = 1000, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#5A1E14'); grd.addColorStop(1, '#2A0E0A'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,214,120,${0.12 + (i % 4) * 0.08})`; g.beginPath(); g.arc((i * 173) % W, (i * 97) % 300, 2 + (i % 3), 0, 7); g.fill(); }
    g.fillStyle = '#FFF4E0'; g.beginPath(); g.roundRect(60, 170, W - 120, H - 230, 32); g.fill();
    g.textAlign = 'center'; g.fillStyle = '#FFE08A'; g.font = '900 60px "Noto Serif TC", serif'; g.fillText(`${yr} 心願回顧`, W / 2, 120);
    if (faceUrl) {
      try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = faceUrl; });
        g.save(); g.beginPath(); g.arc(W / 2, 270, 64, 0, Math.PI * 2); g.clip(); g.drawImage(im, W / 2 - 64, 206, 128, 128 * im.height / im.width); g.restore(); } catch {}
    }
    g.fillStyle = '#3B1F17'; g.font = '700 38px sans-serif'; g.fillText(state.name || '香客', W / 2, 380);
    g.fillStyle = '#8E2A1E'; g.font = '900 46px "Noto Serif TC", serif';
    g.fillText(mine.length ? `這一年你許了 ${mine.length} 個願` : '這一年，平平安安', W / 2, 470);
    g.fillText(mine.length ? `${done} 個已經實現` : '就是最好的願望', W / 2, 540);
    const rows = [['最常去拜', topGod || '—'], ['最長連續參拜', `${best || state.streak || 0} 天`], ['還在努力的', `${mine.filter((v) => v.st === 'open' || v.st === 'try').length} 個`]];
    rows.forEach(([k, v], i) => {
      const y = 640 + i * 90;
      g.fillStyle = '#FFE9C2'; g.beginPath(); g.roundRect(120, y - 50, W - 240, 72, 18); g.fill();
      g.textAlign = 'left'; g.fillStyle = '#8A5A32'; g.font = '28px sans-serif'; g.fillText(k, 150, y);
      g.textAlign = 'right'; g.fillStyle = '#8E2A1E'; g.font = '900 32px sans-serif'; g.fillText(v, W - 150, y);
    });
    g.textAlign = 'center'; g.fillStyle = '#8A5A32'; g.font = '26px sans-serif'; g.fillText('心靈大廟・明年也一起來拜拜', W / 2, 935);
    return c;
  }

  // 開機後：等其他面板（補香券等）過去再問
  function boot() {
    const t = (n = 0) => { if (sheetOpen()) { if (n < 8) setTimeout(() => t(n + 1), 4000); return; } ask(); };
    setTimeout(t, 7000);
  }

  const pending = () => list().filter(due).length;
  const openCount = () => list().filter((v) => v.st === 'open' || v.st === 'try').length;
  return { add, ask, open, boot, renderYear, pending, openCount, list };
}
