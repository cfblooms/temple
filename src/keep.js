// 節慶限定小物（12-21 黏著度方案 R5 C）：17 個節慶，玩完（蓋到印章）掉一件限定小物，收在香火季面板。
// 以前就蓋過章的節慶，開機時直接補發，不用再玩一次。
// 存檔：state.keep = { 節慶代號: 拿到的日子 }
const A = import.meta.glob('./assets/keep/*.webp', { eager: true, import: 'default' });
export const keepImg = (k) => A[`./assets/keep/${k}.webp`];
export const KEEPS = [
  ['chunjie', '春節', '倒福掛飾'], ['yuanxiao', '元宵', '兔子提燈'], ['tiangong', '天公生', '紅紙甘蔗'], ['fengpao', '鹽水蜂炮', '迷你炮城'],
  ['qigui', '乞龜', '紅龜粿'], ['qingming', '清明', '潤餅捲'], ['mazu', '媽祖生', '進香令旗'], ['duanwu', '端午', '五彩香包'],
  ['qixi', '七夕', '叼紅線的喜鵲'], ['zhongyuan', '中元普渡', '紙糊水燈'], ['qianggu', '搶孤', '順風旗'], ['zhongqiu', '中秋', '柚子帽'],
  ['chongyang', '重陽', '菊花風箏'], ['dongzhi', '冬至', '紅白湯圓'], ['weiya', '尾牙', '刈包'], ['songshen', '送神', '麥芽糖罐'], ['chuxi', '除夕', '元寶紅包'],
].map(([id, fest, name]) => ({ id, fest, name, img: keepImg(id) }));

export function createKeep({ state, save, toast, esc }) {
  const got = () => (state.keep ||= {});
  function grant(id, day, quiet) {
    const k = KEEPS.find((x) => x.id === id); if (!k || got()[id]) return null;
    got()[id] = day || 1; save();
    if (!quiet) setTimeout(() => toast(`<b>節慶限定小物：${esc(k.name)}</b><br>${esc(k.fest)}才拿得到，收進「今日 → 香火季」。已收集 ${count()}／${KEEPS.length}`), 2400);
    return k;
  }
  const count = () => KEEPS.filter((k) => got()[k.id]).length;
  // 以前蓋過的章補發
  for (const id of Object.keys(state.festStamps || {})) grant(id, state.festStamps[id], true);
  const html = () => `<div class="keep-grid">${KEEPS.map((k) => `<figure class="${got()[k.id] ? 'on' : 'no'}"><img src="${k.img}" alt="${got()[k.id] ? esc(k.name) : '還沒拿到'}" loading="lazy"><figcaption>${got()[k.id] ? esc(k.name) : esc(k.fest)}</figcaption></figure>`).join('')}</div>`;
  return { grant, count, html, total: KEEPS.length };
}
