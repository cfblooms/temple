// 新手 30 天旅程（12-22 回訪新點子 N1 A＋B＋C）
//   A：新玩家第 1 天開正殿、財神、月老、土地公、天公（全廟巡禮會用到），之後照「來過第幾天」一殿一殿開門。
//      隨時可以按「我想先看全部」直接全開。老玩家（以前上過香）一律全開，不受影響。
//   B：前 30 天每天第一次打開有一份見面禮（第 7、30 天擺飾，第 14 天補香券，第 3、21 天擺飾碎片）。
//   C：前 7 天廟公每天帶路：「今天去某殿上一炷香」，做到了福氣幣 +20。
//   天數算「來過幾天」，不是日曆天：中間沒來不會錯過。
// 存檔：state.journey = { on: 是不是新玩家, days: [dayKey…], skip: 全開, gift: 領到第幾天, guide: { d: 天數, done } }
import { wallet } from './wallet.js';

export const OPEN_DAY = { main: 1, cai: 1, yue: 1, tudi: 1, tg: 1, wen: 2, gy: 3, san: 4, ji: 5, zs: 7, gg: 10, ts: 14, mu: 21, ml: 30 };
const GUIDE = [null, 'main', 'wen', 'gy', 'san', 'ji', 'yue', 'zs']; // 第 1–7 天帶路去哪一殿
const GIFT = { 3: { shard: 3 }, 7: { decor: 1 }, 14: { bx: 1 }, 21: { shard: 5 }, 30: { decor: 1, title: '滿月香客' } };
export const JOURNEY_DAYS = 30;

export function createJourney({ state, save, dayKey, halls, toast, esc, decor, shard, onDay }) {
  if (!state.journey) state.journey = { on: !state.lastCheckin && !(state.affection > 0) && !(state.bestStreak > 0), days: [], skip: 0, gift: 0 };
  const j = state.journey;
  const day = () => j.days.length;
  const active = () => j.on && !j.skip && day() <= JOURNEY_DAYS;
  /** 這一殿還沒開：回傳第幾天開，開了回傳 0 */
  const lockDay = (id) => (active() && (OPEN_DAY[id] || 1) > day() ? OPEN_DAY[id] : 0);
  const name = (id) => halls[id]?.god || id;
  const nextOpen = () => Object.entries(OPEN_DAY).filter(([, d]) => d > day()).sort((a, b) => a[1] - b[1])[0];
  const guideHall = () => (j.on && day() >= 1 && day() <= 7 ? GUIDE[day()] : null);

  // 開機：今天第一次來，天數 +1，發見面禮、說今天開了哪一殿
  function visit() {
    if (!j.on || j.days.includes(dayKey())) return;
    j.days.push(dayKey()); if (j.days.length > JOURNEY_DAYS + 1) j.days = j.days.slice(-JOURNEY_DAYS - 1);
    const d = day(); save();
    if (d > JOURNEY_DAYS) return;
    if (d === JOURNEY_DAYS) onDay?.(d); // 第 30 天：滿月香客（香油錢箱的感謝卡）
    const lines = [];
    // B：見面禮
    if (j.gift < d) {
      j.gift = d; const g = GIFT[d] || {}, fu = 10 + d;
      wallet.earn(fu, `第 ${d} 天見面禮`); lines.push(`第 ${d} 天見面禮：福氣幣 +${fu}`);
      if (g.shard) { shard?.(g.shard); lines.push(`擺飾碎片 +${g.shard}`); }
      if (g.bx) { const b = (state.bx ||= { n: 0, m: '' }); if (b.n < 3) { b.n++; lines.push('補香券 +1'); } else { wallet.earn(120, '見面禮'); lines.push('福氣幣 +120'); } }
      if (g.decor) { const n = decor?.()?.gift?.(`第 ${d} 天見面禮`); if (n) lines.push(esc(n)); }
      if (g.title) { (state.seasonTitles ||= []).push(g.title); lines.push(`稱號「${g.title}」`); }
      save();
    }
    // A：今天開門的殿
    if (!j.skip) { const opened = Object.keys(OPEN_DAY).filter((id) => OPEN_DAY[id] === d && halls[id]); if (opened.length && d > 1) lines.unshift(`<b>今天${opened.map(name).join('、')}開門了！</b>`); }
    // C：帶路
    const gh = guideHall(); if (gh) lines.push(`廟公帶路：今天去${esc(name(gh))}上一炷香（福氣幣 +20）`);
    setTimeout(() => toast(lines.join('<br>')), 2600);
  }
  // 上香時看是不是帶路的那一殿
  function incense(hall) {
    const gh = guideHall(); if (!gh || hall !== gh) return;
    const g = (j.guide ||= { d: 0, done: 0 }); if (g.d === day()) return;
    g.d = day(); g.done = (g.done || 0) + 1; save();
    wallet.earn(20, '廟公帶路');
    setTimeout(() => toast(`<b>廟公帶路完成</b>（${g.done}／7）<br>福氣幣 +20。${day() < 7 ? '明天再帶你去下一殿。' : '一週的帶路走完了，以後就照你喜歡的拜。'}`), 1800);
  }
  function skipAll() { j.skip = 1; save(); }
  const line = () => {
    if (!active()) return '';
    const nx = nextOpen(), gh = guideHall(), g = j.guide;
    return `第 ${day()} 天${nx ? `・第 ${nx[1]} 天${name(nx[0])}開門` : ''}${gh ? `・今天帶路：${name(gh)}${g?.d === day() ? '（完成）' : ''}` : ''}`;
  };
  return { visit, incense, lockDay, active, day, line, skipAll, nextOpen };
}
