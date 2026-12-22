// 週末神明出巡（12-22 回訪新點子 N8-B）：週六、週日進殿時，出巡隊伍從畫面下面走過去。
//   前導（旗、鑼、鼓）→ 神轎（媽祖＋四位轎夫）→→ 千里眼、順風耳（guards.webp）。
//   點神轎「鑽轎腳」：每個週末日一次，福氣幣 +30。
// 存檔：state.parade = { day: 最後一次自動出巡的 dayKey, duck: 最後一次鑽轎腳的 dayKey }
import { wallet } from './wallet.js';

const IMG = import.meta.glob('./assets/parade/*.webp', { eager: true, import: 'default' });
const img = (k) => IMG[`./assets/parade/${k}.webp`] || '';
const DUCK_FU = 30;
export const isWeekend = (d = new Date()) => d.getDay() === 0 || d.getDay() === 6;

export function createParade({ state, save, dayKey, wrap, toast, sfx, burst, track }) {
  const p = () => state.parade || (state.parade = { day: '', duck: '' });
  let el = null;
  function run() {
    if (el || !img('sedan')) return;
    el = document.createElement('div'); el.className = 'parade';
    el.innerHTML = `${img('guards') ? `<img class="pd-guards" src="${img('guards')}" alt="">` : ''}<button type="button" class="pd-sedan" aria-label="鑽轎腳"><img src="${img('sedan')}" alt=""></button><img class="pd-lead" src="${img('lead')}" alt="">`;
    wrap.appendChild(el);
    sfx?.gong?.(); sfx?.drum?.();
    el.querySelector('.pd-sedan').addEventListener('click', (e) => {
      e.stopPropagation();
      if (p().duck === dayKey()) { toast?.('今天已經鑽過轎腳了，下個週末再來。'); return; }
      p().duck = dayKey(); save(); wallet.earn(DUCK_FU, '鑽轎腳');
      sfx?.chime?.(); burst?.('spark', 182, 560, 16); track?.('parade_duck');
      toast?.(`<b>鑽轎腳！</b><br>媽祖保佑你一整週平安，福氣幣 +${DUCK_FU}`);
    });
    el.addEventListener('animationend', (e) => { if (e.target === el) { el.remove(); el = null; } });
  }
  // 週末第一次進殿：自動走一次
  function enter() {
    if (!isWeekend() || p().day === dayKey()) return;
    p().day = dayKey(); save(); setTimeout(run, 1800);
  }
  const line = () => (isWeekend() ? `今天神明出巡！${p().duck === dayKey() ? '已經鑽過轎腳' : '點神轎鑽轎腳，福氣幣 +30'}` : '週六、週日進殿，會看到媽祖神轎出巡');
  return { run, enter, line, on: isWeekend };
}
