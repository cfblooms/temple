// 廟宇圖鑑總覽（12-21 黏著度方案 R6）
//   A：把散在各處的收集（籤詩、奇遇、香客、擺飾、節慶印章、香火等級）合成一本，算全廟完成度 %，25/50/75/100% 有稱號＋擺飾。
//   B：每月主題：每個月指定一類，這個月新收集到 N 個就有「X 月收藏家」稱號＋福氣幣。
//   C：隱藏奇遇本來就有（daily.js 的奇遇圖鑑，沒遇過顯示 ？？？），這裡把它放進總圖鑑。
// 存檔：state.atlasGot = [25, 50…]、state.atlasMonth = { m: 'YYYY-M', cat, base, done }、state.atlasTitles = [稱號…]
import { wallet } from './wallet.js';

const STEPS = [[25, '廟宇見習生', 60], [50, '廟宇常客', 120], [75, '廟宇通', 200], [100, '廟宇守護者', 400]];
const MONTH_FU = 60;

export function createAtlas({ state, save, openSheet, closeSheet, esc, toast, decor, cats }) {
  // cats: [{ id, name, have(), total(), open(), month: 本月要多收集幾個 }]
  const pct = () => {
    const r = cats.map((c) => Math.min(1, c.total() ? c.have() / c.total() : 0));
    return Math.floor((r.reduce((a, b) => a + b, 0) / r.length) * 100);
  };
  const monthKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; };
  function month() {
    const m = monthKey();
    if (state.atlasMonth?.m !== m) {
      const d = new Date(), c = cats[(d.getFullYear() * 12 + d.getMonth()) % cats.length];
      state.atlasMonth = { m, cat: c.id, base: c.have(), done: false }; save();
    }
    const a = state.atlasMonth, c = cats.find((x) => x.id === a.cat) || cats[0];
    const got = Math.max(0, c.have() - a.base), need = Math.min(c.month, Math.max(1, c.total() - a.base));
    return { ...a, c, got, need, mon: new Date().getMonth() + 1 };
  }
  const titles = () => (state.atlasTitles ||= []);

  // 進度有變的時候檢查（開面板、開機）
  function check(quiet) {
    const p = pct(), got = (state.atlasGot ||= []), out = [];
    for (const [at, title, fu] of STEPS) {
      if (p >= at && !got.includes(at)) {
        got.push(at); titles().push(title); wallet.earn(fu, `廟宇圖鑑 ${at}%`);
        const g = decor?.()?.gift?.(`廟宇圖鑑 ${at}%`);
        out.push(`<b>廟宇圖鑑 ${at}%</b>　稱號「${title}」、福氣幣 +${fu}${g ? `、${esc(g)}` : ''}`);
      }
    }
    const mo = month();
    if (!mo.done && mo.got >= mo.need) {
      state.atlasMonth.done = true; const t = `${mo.mon} 月${mo.c.name}收藏家`; titles().push(t); wallet.earn(MONTH_FU, '每月主題');
      out.push(`<b>本月主題完成</b>　稱號「${t}」、福氣幣 +${MONTH_FU}`);
    }
    if (out.length) { save(); if (!quiet) out.forEach((h, i) => setTimeout(() => toast(h), 400 + i * 2600)); }
    return out;
  }

  function open() {
    check();
    const p = pct(), mo = month(), got = state.atlasGot || [];
    const next = STEPS.find(([at]) => !got.includes(at));
    const body = openSheet('廟宇圖鑑', `
      <div class="atl-top"><div class="atl-ring" style="--p:${p}"><b>${p}%</b><small>全廟完成度</small></div>
        <p class="hint">${next ? `到 ${next[0]}%：稱號「${next[1]}」＋一件擺飾＋福氣幣 ${next[2]}` : '全部完成了，你是廟宇守護者！'}</p></div>
      <div class="atl-month${mo.done ? ' done' : ''}"><b>${mo.mon} 月主題：${esc(mo.c.name)}</b><small>${mo.done ? '完成了！' : `這個月再收集 ${Math.max(0, mo.need - mo.got)} 個`}・獎勵稱號＋福氣幣 ${MONTH_FU}</small><div class="meter"><i style="width:${Math.min(100, Math.round((mo.got / mo.need) * 100))}%"></i></div></div>
      <div class="atl-list">${cats.map((c) => { const h = c.have(), t = c.total(); return `<button type="button" class="today-row" data-cat="${c.id}"><span><b>${esc(c.name)}</b><small>${h}／${t}${c.hint ? `・${esc(c.hint)}` : ''}</small></span><em class="atl-pct">${t ? Math.floor((h / t) * 100) : 0}%</em><i aria-hidden="true">›</i></button>`; }).join('')}</div>
      ${titles().length ? `<p class="hint">你的稱號：${titles().map(esc).join('、')}</p>` : ''}`);
    body.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { const c = cats.find((x) => x.id === b.dataset.cat); closeSheet(); setTimeout(() => c?.open(), 60); }));
  }

  return { open, pct, check, month, titles };
}
