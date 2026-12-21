// 小玩法「小驚喜」（12-21 黏著度方案 G2-C）
//   好好玩完（★2 以上、沒有亂點、沒有直接過關）有 10% 機率碰到稀有加碼，一天最多 2 次。
//   不改玩法本身，只是讓結果卡偶爾不一樣，有「再玩一次搞不好又遇到」的期待。
// 存檔：state.surp = { d: 日期, n: 今天次數, all: 累計次數 }
import { wallet } from '../wallet.js';
import ingotUrl from '../assets/cai/ingot.webp';
import tigerUrl from '../assets/tiger/hat.webp';
import mazuUrl from '../assets/gods/mazu.webp';

export const SURPRISE_P = 0.1, SURPRISE_DAY = 2;
const KINDS = [
  { id: 'ingot', w: 5, title: '金元寶雨！', say: '財神路過，撒下一把金元寶。', img: ingotUrl, fu: 18 },
  { id: 'god', w: 3, title: '神明加碼！', say: '神明看你認真玩，多送你兩片擺飾碎片。', img: mazuUrl, shard: 2 },
  { id: 'tiger', w: 4, title: '虎爺跑來湊熱鬧！', say: '虎爺叼來一枚福氣幣袋，尾巴搖不停。', img: tigerUrl, fu: 10 },
];

/** g = 星等結果。回傳 null 或 { kind, html, got[] }；shard(n) 由呼叫端給（碎片集滿會換擺飾） */
export function rollSurprise(state, g, { rand = Math.random, today = new Date().toDateString(), shard } = {}) {
  if (!g || g.mash || (g.stars || 0) < 2) return null;
  const s = (state.surp ||= { d: '', n: 0, all: 0 });
  if (s.d !== today) { s.d = today; s.n = 0; }
  if (s.n >= SURPRISE_DAY || rand() >= SURPRISE_P) return null;
  let r = rand() * KINDS.reduce((a, k) => a + k.w, 0), k = KINDS[0];
  for (const x of KINDS) { if ((r -= x.w) < 0) { k = x; break; } }
  s.n++; s.all = (s.all || 0) + 1;
  const got = [];
  if (k.fu) { wallet.earn(k.fu, `surprise-${k.id}`); got.push(`小驚喜：福氣幣 +${k.fu}`); }
  if (k.shard) shard?.(k.shard);
  const html = `<span class="mini-surprise"><img src="${k.img}" alt="" width="34" height="34"><span><b>${k.title}</b>${k.say}</span></span>`;
  return { kind: k.id, title: k.title, html, got };
}
