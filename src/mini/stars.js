// 小玩法星等＋個人最佳＋進階挑戰（12-21 黏著度方案 G1 A＋C、G2 A 防亂點）
//   ★1 完成；★2 沒有亂點（每秒點擊太多＝亂點，只拿 1 星、沒有福氣幣）；★3 時間在個人最佳的 115% 以內（第一次玩只拿 2 星，記下最佳）。
//   ★3 給「擺飾碎片」1 片，集滿 10 片換一件廟宇擺飾。
//   同一款拿過 3 次 ★3 → 結果卡多一顆「進階挑戰」：要在最佳時間的 90% 內完成，過了碎片 +2、記進階紀錄。
// 存檔：state.minibest = { id: 秒數 }、state.mini3 = { id: ★3 次數 }、state.minipro = { id: 進階最佳 }、state.shard = 碎片數
export const SHARD_FOR_GIFT = 10;
const MASH_RATE = 5; // 每秒超過 5 下
const MASH_MIN = 14; // 而且總共點超過 14 下，才算亂點

export function startClock(st) {
  const c = { t0: performance.now(), taps: 0 };
  const on = () => { c.taps++; };
  st.svg.addEventListener('pointerdown', on, true);
  st.onCleanup?.(() => st.svg.removeEventListener('pointerdown', on, true));
  c.stop = () => st.svg.removeEventListener('pointerdown', on, true);
  return c;
}

/** 玩完算星；回傳 { stars, secs, best, newBest, mash, pro, proOk } */
export function grade(state, id, clock, { assisted = false, skipped = false, pro = 0 } = {}) {
  clock.stop?.();
  const secs = Math.max(1, Math.round((performance.now() - clock.t0) / 100) / 10);
  if (assisted || skipped) return { stars: 0, secs, mash: false };
  const mash = clock.taps >= MASH_MIN && clock.taps / secs > MASH_RATE;
  const bestMap = (state.minibest ||= {}), best = bestMap[id];
  let stars = mash ? 1 : 2;
  if (!mash && best && secs <= best * 1.15) stars = 3;
  const newBest = !mash && (!best || secs < best);
  if (newBest) bestMap[id] = secs;
  if (stars === 3) { const m = (state.mini3 ||= {}); m[id] = (m[id] || 0) + 1; }
  let proOk = false;
  if (pro) { proOk = !mash && secs <= pro; if (proOk) { const p = (state.minipro ||= {}); if (!p[id] || secs < p[id]) p[id] = secs; } }
  return { stars, secs, best: newBest ? secs : best, prevBest: best, newBest, mash, pro, proOk };
}

export const canPro = (state, id) => (state.mini3?.[id] || 0) >= 3 && !!state.minibest?.[id];
export const proLimit = (state, id) => Math.max(3, Math.round(state.minibest[id] * 0.9 * 10) / 10);

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export function starsHtml(g) {
  if (!g || !g.stars) return '';
  const s = '★'.repeat(g.stars) + '☆'.repeat(3 - g.stars);
  const line = g.mash ? '點太快像在亂點，這次只算 1 星、沒有福氣幣。慢慢來，看準了再點！'
    : g.pro ? (g.proOk ? `進階挑戰成功！${mmss(g.secs)}（目標 ${mmss(g.pro)}）` : `差一點！這次 ${mmss(g.secs)}，目標 ${mmss(g.pro)}`)
    : !g.prevBest ? `這次 ${mmss(g.secs)}，記成你的最佳。下次接近這個時間就有 3 星。`
    : g.newBest ? `新紀錄！${mmss(g.secs)}（原本 ${mmss(g.prevBest)}）`
    : `這次 ${mmss(g.secs)}・最佳 ${mmss(g.best)}${g.stars < 3 ? '・接近最佳就有 3 星' : ''}`;
  return `<span class="mini-stars" aria-label="${g.stars} 星">${s}</span><small class="mini-time">${line}</small>`;
}
