// 24 節氣小任務（12-22 回訪新點子 N7-A）
//   每個節氣（約兩週）廟裡有一件應景的小事，做到就在「節氣冊」蓋一個節氣章，福氣幣 +15。一年 24 個。
//   做的都是本來就有的動作（上香、獻供、摸虎爺……），只是換個說法、配一句節氣習俗。
// 存檔：state.jieqi = { got: { '2026-冬至': dayKey }, }
import { wallet } from './wallet.js';

// [名稱, 國曆月, 21 世紀 C 值, 要做的動作（daily.hit 的 key）, 任務, 習俗小知識]
export const TERMS = [
  ['小寒', 1, 5.4055, 'offer', '獻一份熱熱的供品', '小寒吃菜飯、喝熱湯，最冷的日子快到了。'],
  ['大寒', 1, 20.12, 'tiger', '摸摸虎爺幫祂取暖', '大寒是一年最冷的時候，也是尾牙、準備過年的季節。'],
  ['立春', 2, 3.87, 'incense', '春天第一炷香', '立春「咬春」吃春捲，迎接新的一年。'],
  ['雨水', 2, 18.73, 'candle', '點一支蠟燭', '雨水開始下春雨，萬物醒來。'],
  ['驚蟄', 3, 5.63, 'greet', '向一位神明問安', '驚蟄春雷響、蟲子醒，民間這天祭白虎、打小人。'],
  ['春分', 3, 20.646, 'jiao', '擲一次筊問問今年上半年', '春分晝夜一樣長，傳說這天最容易立蛋。'],
  ['清明', 4, 4.81, 'incense', '為祖先上一炷香', '清明掃墓、吃潤餅，記得想念家人。'],
  ['穀雨', 4, 20.1, 'offer', '獻上清茶', '穀雨採春茶，雨生百穀。'],
  ['立夏', 5, 5.52, 'tiger', '摸摸虎爺準備過夏天', '立夏秤人、吃蛋，祈求夏天不消瘦。'],
  ['小滿', 5, 21.04, 'draw', '求一支籤看看小滿', '小滿：小小的滿足就好，不要太滿。'],
  ['芒種', 6, 5.678, 'candle', '點一支蠟燭給忙碌的自己', '芒種忙著播種，也是送花神的日子。'],
  ['夏至', 6, 21.37, 'offer', '獻一份清涼的供品', '夏至白天最長，冬至餃子夏至麵。'],
  ['小暑', 7, 7.108, 'greet', '向一位神明問安', '小暑開始熱，吃點清淡的。'],
  ['大暑', 7, 22.83, 'tiger', '幫虎爺消暑摸一摸', '大暑最熱，喝伏茶、吃仙草。'],
  ['立秋', 8, 7.5, 'incense', '立秋一炷香', '立秋「貼秋膘」，暑氣慢慢退。'],
  ['處暑', 8, 23.13, 'candle', '點一支蠟燭', '處暑出暑，中元普渡也在這個季節。'],
  ['白露', 9, 7.646, 'offer', '獻上鮮花', '白露早晚有露水，記得多穿一件。'],
  ['秋分', 9, 23.042, 'jiao', '擲一次筊問問下半年', '秋分晝夜又一樣長，中秋常在附近。'],
  ['寒露', 10, 8.318, 'greet', '向一位神明問安', '寒露登高、賞菊，重陽也快到了。'],
  ['霜降', 10, 23.438, 'draw', '求一支籤', '霜降吃柿子，「柿柿」如意。'],
  ['立冬', 11, 7.438, 'offer', '獻一份補冬的供品', '立冬補冬，吃麻油雞、薑母鴨。'],
  ['小雪', 11, 22.36, 'tiger', '摸摸虎爺', '小雪醃菜、曬臘肉。'],
  ['大雪', 12, 7.18, 'candle', '點一支蠟燭暖暖身', '大雪進補，天冷記得保暖。'],
  ['冬至', 12, 21.94, 'offer', '獻上一碗湯圓（任何供品都算）', '冬至吃湯圓，吃了就長一歲。'],
];
const termDay = (y, i) => { const [, m, C] = TERMS[i]; const Y = y % 100; return Math.floor(Y * 0.2422 + C) - Math.floor((m <= 2 ? Y - 1 : Y) / 4); };
/** 某一天屬於哪個節氣：回傳 { i, name, year, start: Date, next: Date } */
export function termOf(d = new Date()) {
  const y = d.getFullYear(), day = new Date(y, d.getMonth(), d.getDate());
  const list = [];
  for (const yy of [y - 1, y, y + 1]) TERMS.forEach((t, i) => list.push({ i, year: yy, at: new Date(yy, t[1] - 1, termDay(yy, i)) }));
  list.sort((a, b) => a.at - b.at);
  let k = list.findIndex((x) => x.at > day) - 1; if (k < 0) k = 0;
  const cur = list[k];
  return { i: cur.i, name: TERMS[cur.i][0], year: cur.year, start: cur.at, next: list[k + 1].at, nextName: TERMS[list[k + 1].i][0], first: +cur.at === +day };
}

export function createJieqi({ state, save, dayKey, openSheet, esc, toast }) {
  const s = state.jieqi || (state.jieqi = { got: {} });
  const cur = () => termOf();
  const key = (t = cur()) => `${t.year}-${t.name}`;
  const done = () => !!s.got[key()];
  const task = () => TERMS[cur().i];
  const daysLeft = () => Math.max(1, Math.round((cur().next - new Date(new Date().toDateString())) / 864e5));
  function hit(act) {
    if (done() || task()[3] !== act) return;
    const t = cur(); s.got[key(t)] = dayKey(); save();
    wallet.earn(15, `${t.name}小任務`);
    setTimeout(() => toast(`<b>${t.name}章 +1</b>　福氣幣 +15<br>${esc(task()[5])}`), 1400);
  }
  const line = () => { const t = cur(), k = task(); return `${t.name}：${k[4]}${done() ? '（完成）' : `・還有 ${daysLeft()} 天`}`; };
  function open() {
    const t = cur(), k = task(), yr = new Date().getFullYear();
    const got = (n) => Object.keys(s.got).some((x) => x.endsWith('-' + n) && +x.slice(0, 4) >= yr - 1);
    openSheet('節氣冊', `
      <p class="hb-say"><b>現在是${t.name}</b>（到 ${t.next.getMonth() + 1}/${t.next.getDate()} ${t.nextName}）<br>${esc(k[5])}</p>
      <p class="hint">這個節氣的小任務：<b>${esc(k[4])}</b>${done() ? '　✓ 已蓋章' : `（還有 ${daysLeft()} 天）`}</p>
      <div class="jq-grid">${TERMS.map(([n]) => `<i class="jq-st${got(n) ? ' on' : ''}${n === t.name ? ' now' : ''}">${n}</i>`).join('')}</div>
      <p class="hint">每兩週換一個節氣，一年蓋滿 24 個。已蓋 ${TERMS.filter(([n]) => got(n)).length} 個。</p>`);
  }
  // 新節氣第一天打開：提醒一次
  function boot(wait = 4200) {
    const t = cur(); if (s.seen === key(t)) return;
    if (!state.lastCheckin) return; // 新玩家第一天先不跳節氣卡，等他第一次上香後下次開機再提
    s.seen = key(t); save();
    setTimeout(() => toast(`<b>${t.first ? '今天起是' : '現在是'}${t.name}</b><br>${esc(task()[5])}<br>節氣小任務：${esc(task()[4])}`), wait);
  }
  return { hit, line, open, boot, done, cur };
}
