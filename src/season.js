// 香火季（12-21 黏著度方案 R5 A：免費香火季）
//   每個月一季。平常做的事累積「香火點」：每天第一次上香 +10、每日小任務每完成一項 +3、
//   小玩法 ★2 以上 +2、還願 +10、一起拜（祈福牆、幫朋友點燈）+3。一天最多 40 點，不用天天爆肝。
//   四階獎勵：① 福氣幣 ② 補香券 ③ 廟宇擺飾 ④ 本季稱號＋擺飾碎片。月底沒領完的不補，下個月重新一季。
//   付費軌（R5 B）和節慶限定掉落（R5 C）要等綠界和新圖，這裡先只做免費軌。
// 事件從 analytics.onTrack 接（checkin、mini、vow_answer、social_*、fest_stamp、share），每日小任務從 main.js 包 daily.hit 接。
// 存檔：state.season = { m: 'YYYY-M', pt, day: dayKey, dpt: 今天已得點數, got: [階], hits: { 今天已算過的事 } }、state.seasonTitles = [稱號…]
import { wallet } from './wallet.js';

export const DAY_CAP = 40;
export const TIERS = [
  { at: 40, name: '福氣幣 +80', give: 'fu', n: 80 },
  { at: 120, name: '補香券 ×1', give: 'bx' },
  { at: 220, name: '廟宇擺飾一件', give: 'decor' },
  { at: 320, name: '本季稱號＋擺飾碎片 ×5', give: 'title' },
];
// 事件 → [點數, 一天最多算幾次]
export const POINTS = {
  checkin: [10, 1], quest: [3, 6], mini: [2, 5], vow: [10, 1], social: [3, 2], fest: [10, 1], share: [3, 1],
};
const SEASON_NAME = ['', '新春', '春燈', '春分', '清明', '浴佛', '端午', '盛夏', '中元', '秋祭', '重陽', '秋收', '歲末'];

export function createSeason({ state, save, dayKey, toast, esc, openSheet, decor, shard, keep, badge }) {
  const monthKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; };
  const mon = () => new Date().getMonth() + 1;
  const title = () => `${mon()}月・${SEASON_NAME[mon()]}香火守護`;
  function s() {
    const m = monthKey();
    if (state.season?.m !== m) { state.season = { m, pt: 0, day: '', dpt: 0, got: [], hits: {} }; save(); }
    const x = state.season;
    if (x.day !== dayKey()) { x.day = dayKey(); x.dpt = 0; x.hits = {}; }
    return x;
  }
  const daysLeft = () => { const d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 0); return end.getDate() - d.getDate() + 1; };

  /** 記一件事。kind = POINTS 的鍵 */
  function add(kind, uniq) { // uniq：同一件事一天只算一次（例如同一個小任務）
    const rule = POINTS[kind]; if (!rule) return 0;
    const x = s(), [pt, max] = rule, h = x.hits;
    if (uniq && h[`${kind}:${uniq}`]) return 0;
    if ((h[kind] || 0) >= max || x.dpt >= DAY_CAP) return 0;
    if (uniq) h[`${kind}:${uniq}`] = 1;
    const n = Math.min(pt, DAY_CAP - x.dpt);
    h[kind] = (h[kind] || 0) + 1; x.dpt += n; x.pt += n;
    const out = [];
    for (const t of TIERS) if (x.pt >= t.at && !x.got.includes(t.at)) { x.got.push(t.at); out.push(give(t)); }
    save();
    if (out.length) setTimeout(() => toast(`<b>${mon()}月香火季・升階！</b><br>${out.join('<br>')}`), 1200);
    return n;
  }
  function give(t) {
    if (t.give === 'fu') { wallet.earn(t.n, '香火季'); return `福氣幣 +${t.n}`; }
    if (t.give === 'bx') {
      const b = (state.bx ||= { n: 0, m: '' });
      if (b.n < 3) { b.n++; return '補香券 +1（漏掉一天可以接上連續天數）'; }
      wallet.earn(120, '香火季'); return '補香券已經滿 3 張，換成福氣幣 +120';
    }
    if (t.give === 'decor') { const g = decor?.()?.gift?.('香火季'); return g ? esc(g) : (wallet.earn(200, '香火季'), '擺飾都收齊了，換成福氣幣 +200'); }
    if (t.give === 'title') { const tl = title(), ts = (state.seasonTitles ||= []); if (!ts.includes(tl)) ts.push(tl); shard?.(5); return `稱號「${esc(tl)}」、擺飾碎片 +5`; }
    return '';
  }

  function open() {
    const x = s(), max = TIERS[TIERS.length - 1].at, pct = Math.min(100, Math.round(x.pt / max * 100));
    const rows = TIERS.map((t, i) => `<li class="${x.got.includes(t.at) ? 'on' : ''}"><b>${'①②③④'[i]}</b><span>${t.at} 點</span><em>${t.give === 'title' ? `稱號「${esc(title())}」＋擺飾碎片 ×5${badge ? `<img src="${badge}" alt="香火季徽章">` : ''}` : t.name}</em>${x.got.includes(t.at) ? '<i>已領</i>' : ''}</li>`).join('');
    const how = [['每天第一次上香', 10], ['每日小任務每一項', 3], ['小玩法拿到 2 星以上', 2], ['回答心願簿（還願）', 10], ['一起拜：祈福牆、幫朋友點燈', 3], ['玩完節慶', 10], ['分享籤詩、平安符', 3]];
    openSheet(`${mon()}月香火季`, `
      <div class="season-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${x.pt}"><i style="width:${pct}%"></i>${TIERS.map((t) => `<s style="left:${t.at / max * 100}%"></s>`).join('')}</div>
      <p class="season-pt"><b>${x.pt}</b> / ${max} 香火點<br>這一季還剩 ${daysLeft()} 天・今天已得 ${x.dpt}／${DAY_CAP}</p>
      <ol class="season-tiers">${rows}</ol>
      <h3 class="quest-h">怎麼累積香火點</h3>
      <ul class="season-how">${how.map(([a, b]) => `<li><span>${a}</span><b>+${b}</b></li>`).join('')}</ul>
      <p class="hint">一天最多 ${DAY_CAP} 點，常來的話兩三週就能領完。每個月 1 號開新的一季，稱號會留著。</p>
      ${keep ? `<h3 class="quest-h">節慶限定小物 ${keep.count()}／${keep.total}</h3><p class="hint">每個節慶玩完會掉一件，只有那個節慶拿得到。</p>${keep.html()}` : ''}`);
  }
  const line = () => { const x = s(), nx = TIERS.find((t) => x.pt < t.at); return nx ? `${x.pt} 點・再 ${nx.at - x.pt} 點領「${nx.give === 'title' ? '本季稱號' : nx.name}」` : `${x.pt} 點・本季獎勵全部領完`; };
  return { add, open, line, state: s, title };
}
