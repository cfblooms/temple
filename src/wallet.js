// 福氣幣：全廟共用的遊戲幣（存在 state.fu）。
// 任何模組都可以直接 import { wallet } from './wallet.js'，main.js 開機時呼叫 wallet.bind(state, save, fx)。
//   wallet.balance()              → 目前有幾枚
//   wallet.earn(n, why, x?, y?)   → 加錢；給了場景座標就在那裡飄「福氣 +n」
//   wallet.spend(n, why)          → 夠就扣掉並回 true，不夠回 false（不扣，會跳提示）
//   wallet.onChange(fn)           → 餘額改變時呼叫 fn(balance, delta, why)
const START = 100; // 新香客見面禮
let st = null, persist = () => {}, fx = {};
const subs = [];
// 原因代碼 → 中文（避免畫面顯示 mini、dailyq 這種英文代碼）
const WHY = { mini: '小玩法加碼', dailyq: '每日一問', 'dailyq-week': '每日一問連續七天', 'mini-week': '連續七天加碼', 'quiz-new': '題庫新收集' };
const whyText = (w) => WHY[w] || (String(w).startsWith('surprise-') ? '小驚喜' : w);
const tell = (d, why) => subs.forEach((f) => { try { f(st.fu, d, why); } catch {} });
// 明細：最近 60 筆（時間、增減、原因），存在 state.fuLog，福氣幣怎麼變的隨時查得到
const note = (d, why) => { if (!st || !d) return; (st.fuLog ||= []).push([Date.now(), d, why || '']); if (st.fuLog.length > 60) st.fuLog.splice(0, st.fuLog.length - 60); };

export const wallet = {
  bind(state, save, opts = {}) {
    st = state; persist = save; fx = { ...fx, ...opts }; // 可以重複 bind，選項會合併
    if (typeof st.fu !== 'number' || !Number.isFinite(st.fu)) { st.fu = START; persist(); }
    tell(0, 'bind');
  },
  balance: () => (st ? st.fu : 0),
  history: () => (st?.fuLog || []).slice().reverse(),
  earn(n, why = '', x, y) {
    why = whyText(why); n = Math.round(n); if (!st || n <= 0) return;
    st.fu += n; note(n, why); persist(); tell(n, why);
    if (x != null && fx.emit) fx.emit('text', x, y, { text: `福氣 +${n}`, color: '#FFD86A' });
  },
  spend(n, why = '') {
    why = whyText(why); n = Math.round(n); if (!st || n < 0) return false;
    if (st.fu < n) { tell(0, 'short'); fx.short && fx.short(n - st.fu, why); return false; }
    st.fu -= n; note(-n, why); persist(); tell(-n, why);
    return true;
  },
  onChange(fn) { subs.push(fn); if (st) fn(st.fu, 0, 'bind'); return () => subs.splice(subs.indexOf(fn), 1); },
};

// 怎麼賺福氣幣（集中在這裡，方便之後調）
export const EARN = {
  checkin: 20, // 每天第一次上香
  week: 50, // 連續第 7、14、21… 天再加
  hall: 5, // 每座殿當天第一次上香
  ingot: 30, // 摸財神金元寶（每天一次）
};
