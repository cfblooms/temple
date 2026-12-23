// 回來的理由（12-21 黏著度方案第 1 批）
//   R1 補香券：漏了 1～2 天（虎爺守護每週免費補一天，先用它；不夠的才用券），回來時廟公問要不要用補香券接上連續天數。每月送 1 張（最多存 3 張），也能用福氣幣買。
//   R4 虎爺離線禮物：離開 6 小時以上回來，虎爺叼著小禮物等你（福氣幣，偶爾一樣供品）。
// 存檔：state.bx = { n: 張數, m: 'YYYY-M' 上次送券的月份 }、state.bxAsked = 今天問過的 dayKey、state.seen = 上次離開的時間
import { wallet } from './wallet.js';

export const BX_PRICE = 120; // 一張補香券的福氣幣價格
const BX_MAX = 3;
const GIFT_MIN_H = 6; // 離開幾小時以上才有禮物
const GIFT_CAP_H = 24;

export function initComeback({ state, save, dayKey, openSheet, closeSheet, sheetOpen, toast, burst, sfx, esc, pantry, items, track }) {
  const bx = () => (state.bx ||= { n: 0, m: '' });
  const monthKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}`;
  const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); };

  // 每月第一次打開送一張（玩過至少一天的人才送，新玩家第一天不用）
  function monthly() {
    const b = bx();
    if (b.m === monthKey() || !state.lastCheckin) return false;
    b.m = monthKey();
    if (b.n >= BX_MAX) { save(); return false; }
    b.n += 1; save(); return true;
  }

  // 漏了幾天（0 = 沒漏；最後一次上香是昨天或今天）
  function missed() {
    if (!state.lastCheckin || (state.streak || 0) < 2) return 0;
    for (let i = 0; i <= 3; i++) if (state.lastCheckin === daysAgo(i + 1)) return i;
    if (state.lastCheckin === dayKey()) return 0;
    return 99; // 太久沒來，補不回來
  }

  function offer() {
    const gap = missed();
    if (gap < 1 || gap > 2 || state.bxAsked === dayKey()) return false;
    // main.js 的「虎爺守護」每週免費補一天：這週還沒用就先算它的，補香券只補剩下的
    const m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
    const guard = state.guardWeek !== dayKey(m) ? 1 : 0;
    const need = gap - guard;
    if (need < 1) return false;
    const b = bx(), have = Math.min(b.n, need), buy = need - have, cost = buy * BX_PRICE;
    const can = wallet.balance() >= cost;
    const body = openSheet('補香券', `
      <p class="hint">${gap === 1 ? '昨天' : '這兩天'}沒來，神明有點想你。用補香券接上，連續參拜就不會斷。</p>
      <div class="cat-panel">
        <div class="stat"><small>目前連續</small><b>${state.streak} 天</b></div>
        <div class="stat"><small>你的補香券</small><b>${b.n} 張</b></div>
        <div class="stat"><small>需要</small><b>${need} 張</b></div>
      </div>
      <p class="hint">${buy ? `補香券不夠，還差 ${buy} 張，可以用福氣幣 ${cost} 買（你有 ${wallet.balance()}）。` : `用 ${need} 張補香券接上。`}每個月會送你 1 張，最多存 ${BX_MAX} 張。</p>
      <div class="row">
        <button class="btn gold" id="bxUse" ${can ? '' : 'disabled'}>${buy ? `用福氣幣 ${cost} 接上` : `用 ${need} 張接上`}</button>
        <button class="btn ghost" id="bxNo">不用了，重新開始</button>
      </div>`);
    state.bxAsked = dayKey(); save();
    body.querySelector('#bxUse').addEventListener('click', () => {
      if (buy && !wallet.spend(cost, '補香券')) return;
      b.n -= have;
      state.lastCheckin = daysAgo(1 + guard); // 當作補到那天有來；剩下一天（若有）由虎爺守護接上，今天上香連續天數照算
      state.bxUsed = (state.bxUsed || 0) + need;
      save(); sfx?.chime?.(); track?.('streak_save', { n: need, paid: buy > 0 ? 1 : 0, streak: state.streak });
      closeSheet();
      toast(`<b>連續 ${state.streak} 天接上了</b><br>今天上一炷香，就是第 ${state.streak + 1} 天。`);
    });
    body.querySelector('#bxNo').addEventListener('click', () => { track?.('streak_lost', { streak: state.streak }); closeSheet(); });
    return true;
  }

  /* ---- R4 虎爺離線禮物 ---- */
  const mark = () => { state.seen = Date.now(); save(); };
  function tigerGift() {
    const last = state.seen, now = Date.now();
    if (!last || !state.lastCheckin) return false; // 第一次玩的人沒有
    const h = (now - last) / 3.6e6;
    if (h < GIFT_MIN_H) return false;
    const hrs = Math.min(h, GIFT_CAP_H);
    const fu = 10 + Math.round((hrs - GIFT_MIN_H) * (20 / (GIFT_CAP_H - GIFT_MIN_H))); // 6 小時 10、24 小時以上 30
    const cheap = items().filter((it) => it.price <= 40 && !(it.tags || []).some((t) => t === 'kuqian' || t === 'pudu'));
    const it = Math.random() < 0.35 && cheap.length ? cheap[Math.floor(Math.random() * cheap.length)] : null;
    wallet.earn(fu, '虎爺帶回來的', 130, 420);
    if (it) pantry.add(it.id);
    burst?.('heart', 130, 430, 4);
    toast(`<b>虎爺帶回來的</b><br>你不在的時候，虎爺替你巡了一圈廟：福氣幣 +${fu}${it ? `、${esc(it.name)} ×1（在供品籃）` : ''}`);
    track?.('tiger_gift', { h: Math.round(hrs) });
    return true;
  }

  // 開機：先算禮物（要用上次離開時間），再記下現在
  function boot() {
    const gift = tigerGift();
    const got = monthly();
    mark();
    addEventListener('pagehide', mark);
    document.addEventListener('visibilitychange', () => { if (document.hidden) mark(); else { if (tigerGift()) mark(); } });
    // 歡迎詞、香火補發等提示都在前 3 秒；補香券等它們過去、也不要蓋住別的面板
    const tryOffer = (n = 0) => { if (sheetOpen()) { if (n < 6) setTimeout(() => tryOffer(n + 1), 4000); return; } if (!offer() && got) toast(`<b>本月補香券 +1</b><br>下次漏 1～2 天，回來可以用它接上連續天數（現在 ${bx().n} 張）。`); };
    setTimeout(tryOffer, gift ? 5200 : 3200);
  }

  return { boot, tickets: () => bx().n, buy() { if (bx().n >= BX_MAX) return false; if (!wallet.spend(BX_PRICE, '補香券')) return false; bx().n += 1; save(); return true; }, max: BX_MAX };
}
