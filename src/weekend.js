// 週末廟會（12-22 回訪新點子 N8 A＋C；B 神明出巡要等新圖）
//   A：週六、週日夜市彩券加倍，每個週末來逛夜市蓋一個「週末章」，集滿 4 個送擺飾。
//   C：週末一起拜加倍：週末當天第一次上香，每日上香的福氣幣再送一份。
// 存檔：state.wkend = { stamps: [週六的 dayKey], bonus: dayKey }
import { wallet } from './wallet.js';

export const isWeekend = (d = new Date()) => d.getDay() === 0 || d.getDay() === 6;

export function createWeekend({ state, save, dayKey, toast, decor }) {
  const s = state.wkend || (state.wkend = { stamps: [], bonus: '' });
  const satKey = () => { const d = new Date(); if (d.getDay() === 0) d.setDate(d.getDate() - 1); return dayKey(d); };
  const stamped = () => s.stamps.includes(satKey());
  // A：進夜市就蓋週末章
  function market() {
    if (!isWeekend() || stamped()) return;
    s.stamps.push(satKey()); if (s.stamps.length > 60) s.stamps = s.stamps.slice(-60);
    const n = s.stamps.length; let extra = '';
    if (n % 4 === 0) { const d = decor?.()?.gift?.('週末章集滿 4 個'); extra = `<br>集滿 ${n} 個：${d || ''}`; }
    save();
    setTimeout(() => toast(`<b>週末廟會章 +1</b>（共 ${n} 個）<br>今天彩券加倍！${extra}`), 900);
  }
  // C：週末第一次上香再送一份每日福氣
  function checkin(fu) {
    if (!isWeekend() || s.bonus === dayKey() || !fu) return;
    s.bonus = dayKey(); save();
    wallet.earn(fu, '週末一起拜加倍');
    setTimeout(() => toast(`<b>週末一起拜加倍</b><br>每日上香福氣幣再送 ${fu}`), 3400);
  }
  const line = () => (isWeekend() ? `週末廟會中：夜市彩券加倍、上香福氣加倍${stamped() ? '・今天已蓋章' : '・逛夜市蓋週末章'}` : `週末才有：夜市彩券加倍、上香福氣加倍（已集 ${s.stamps.length} 章）`);
  return { market, checkin, line, on: isWeekend, tixMul: () => (isWeekend() ? 2 : 1) };
}
