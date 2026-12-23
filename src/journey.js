// 新手 30 天旅程（12-22 回訪新點子 N1 A＋B＋C）
//   A：新玩家第 1 天開正殿、財神、月老、土地公、天公（全廟巡禮會用到），之後照「來過第幾天」一殿一殿開門。
//      隨時可以按「我想先看全部」直接全開。老玩家（以前上過香）一律全開，不受影響。
//   B：前 30 天每天第一次打開有一份見面禮（第 7、30 天擺飾，第 14 天補香券，第 3、21 天擺飾碎片）。
//   C：前 7 天廟公每天帶路：「今天去某殿上一炷香」，做到了福氣幣 +20。
//   天數算「來過幾天」，不是日曆天：中間沒來不會錯過。
// 12-22 試玩清單 解鎖 C（A 的部分）：
//   殿的開門天數改算「上香過幾天」(j.inc)，不是「打開幾天」(j.days)。沒來不會歸零，不用連續。
//   算法：開門天數 = 上香過的天數 + 1（今天還沒上香時；今天上完香就停在原地，明天才開下一殿）。
//   見面禮、帶路還是照「來過第幾天」(j.days)，這樣第一次打開就有禮物。
//   還沒開門的殿顯示剪影＋「還要 N 天」；開門那天有一個開門儀式；第一次進新開的殿可以「請神入殿」（福氣幣 20，也可以先看看）。
// 存檔：state.journey = { on: 是不是新玩家, days: [dayKey…], inc: [上香的 dayKey…], seen: [已經辦過開門儀式的殿], invited: { 殿: 1 }, skip: 全開, gift: 領到第幾天, guide: { d: 天數, done } }
import { wallet } from './wallet.js';

export const OPEN_DAY = { main: 1, cai: 1, yue: 1, tudi: 1, tg: 1, wen: 2, gy: 3, san: 4, ji: 5, zs: 7, gg: 10, ts: 14, mu: 21, ml: 30 };
const GUIDE = [null, 'main', 'wen', 'gy', 'san', 'ji', 'yue', 'zs']; // 第 1–7 天帶路去哪一殿
const GIFT = { 3: { shard: 3 }, 7: { decor: 1 }, 14: { bx: 1 }, 21: { shard: 5 }, 30: { decor: 1, title: '滿月香客' } };
export const JOURNEY_DAYS = 30;

export function createJourney({ state, save, dayKey, halls, toast, esc, decor, shard, onDay }) {
  if (!state.journey) state.journey = { on: !state.lastCheckin && !(state.affection > 0) && !(state.bestStreak > 0), days: [], skip: 0, gift: 0 };
  const j = state.journey;
  if (!Array.isArray(j.days)) j.days = []; // 存檔缺欄位時不要整個遊戲卡在開廟門
  if (!j.inc) j.inc = (j.days || []).slice(); // 舊存檔：以前來過的天數都當作拜過，不讓人倒退
  const day = () => j.days.length;
  /** 開門天數：上香過的天數 +（今天還沒上香就再 +1） */
  const ud = () => Math.max(1, j.inc.length + (j.inc.includes(dayKey()) ? 0 : 1));
  // 舊存檔：已經開門的殿當作辦過儀式、請過神，不要一次跳出一堆
  if (!j.seen) { j.seen = day() > 0 ? Object.keys(OPEN_DAY).filter((id) => OPEN_DAY[id] <= ud()) : []; j.invited = Object.fromEntries(j.seen.map((id) => [id, 1])); save(); }
  j.invited ||= {};
  const active = () => j.on && !j.skip && day() <= JOURNEY_DAYS;
  /** 這一殿還沒開：回傳第幾天開，開了回傳 0 */
  const lockDay = (id) => (active() && (OPEN_DAY[id] || 1) > ud() ? OPEN_DAY[id] : 0);
  /** 還要拜幾天才開（沒鎖回 0） */
  const daysLeft = (id) => { const lk = lockDay(id); return lk ? Math.max(1, lk - ud()) : 0; };
  const name = (id) => halls[id]?.god || id;
  const nextOpen = () => Object.entries(OPEN_DAY).filter(([, d]) => d > ud()).sort((a, b) => a[1] - b[1])[0];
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
    // A：今天開門的殿（改成開門儀式，見 ritual()）
    // C：帶路
    const gh = guideHall(); if (gh) lines.push(`廟公帶路：今天去${esc(name(gh))}上一炷香（福氣幣 +20）`);
    setTimeout(() => toast(lines.join('<br>')), 2600);
  }
  /** 開門儀式：還沒辦過、而且現在已經開門的殿（第 1 天就開的不辦）。回傳殿 id 陣列，辦過就記起來。 */
  function newlyOpened() {
    if (!active()) return [];
    const ids = Object.keys(OPEN_DAY).filter((id) => OPEN_DAY[id] > 1 && OPEN_DAY[id] <= ud() && halls[id] && !j.seen.includes(id));
    if (ids.length) { j.seen.push(...ids); save(); }
    return ids;
  }
  /** 這一殿開了但還沒請神入殿（只有 journey 管的殿） */
  const needInvite = (id) => active() && (OPEN_DAY[id] || 1) > 1 && (OPEN_DAY[id] || 1) <= ud() && !j.invited[id];
  const invite = (id) => { j.invited[id] = 1; save(); };
  // 上香時看是不是帶路的那一殿
  function incense(hall) {
    if (j.on && !j.inc.includes(dayKey())) { j.inc.push(dayKey()); if (j.inc.length > JOURNEY_DAYS + 1) j.inc = j.inc.slice(-JOURNEY_DAYS - 1); save(); }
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
    return `拜過 ${j.inc.length} 天${nx ? `・再拜 ${Math.max(1, nx[1] - ud())} 天${name(nx[0])}開門` : ''}${gh ? `・今天帶路：${name(gh)}${g?.d === day() ? '（完成）' : ''}` : ''}`;
  };
  return { visit, incense, lockDay, daysLeft, ud, active, day, line, skipAll, nextOpen, newlyOpened, needInvite, invite, prayed: () => j.inc.length };
}
