// 廟方的日常：
//  - 公佈欄：每週一換內容（神明生日倒數、季節性登記、志工、本週供品、拜拜小知識、失物招領…），用週數當種子，同一週大家看到一樣的。
//  - 廟公記得你上次求的籤：隔天以後第一次回來，廟公會問「上次那件事後來怎麼樣了？」（main.js 的 greet 用 memoLine）。

function seedRand(n) { let h = (n * 2654435761) >>> 0; return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
// 週一開始的週數（本地時間）
export function weekNo(d = new Date()) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((t.getTime() / 864e5 + 3) / 7); }

const FRUIT = ['椪柑、茂谷柑', '草莓、橘子', '蓮霧、草莓', '枇杷、香蕉', '荔枝、鳳梨', '芒果、荔枝', '芒果、火龍果', '火龍果、龍眼', '柚子、文旦', '柿子、柚子', '柳丁、柿子', '椪柑、柳丁'];
const POOL = [
  ['志工', '週六早上 8 點清掃全廟、擦拭神桌，歡迎報名，結束有平安麵。'],
  ['提醒', '金紙請投環保金亭，一次不要放太多，廟公會幫忙看火。'],
  ['提醒', '殿內請勿使用閃光燈拍神明，拍照輕聲細語就好。'],
  ['提醒', '廟埕鴿子請不要餵麵包，牠們會吃壞肚子。'],
  ['失物招領', '一把紅色折疊傘、一串機車鑰匙（有小烏龜吊飾），請到服務台認領。'],
  ['失物招領', '一個粉紅色保溫杯、一副老花眼鏡，請到服務台認領。'],
  ['小知識', '點三炷香代表敬天、地、人；插香要用左手，表示恭敬。'],
  ['小知識', '擲筊一正一反是聖筊，兩平面朝上是笑筊（神明笑笑沒說），兩凸面朝上是陰筊。'],
  ['小知識', '供品擺一下就可以收回家吃，叫做「吃平安」，不要浪費。'],
  ['小知識', '拜拜時先報上自己的名字、生日和住址，神明才知道是誰來問事。'],
  ['小知識', '進廟走龍門（右手邊）、出廟走虎門（左手邊），中門是給神明走的。'],
  ['服務台', '平安符過爐請排隊，一次三圈，順時針。'],
  ['服務台', '香油錢收據週一到週五 9:00–17:00 開立。'],
  ['廟口', '週末晚上廟口有夜市，請不要把機車停在廟埕。'],
  ['廟口', '進香團本週六中午抵達，鞭炮聲比較大，請多包涵。'],
  ['義診', '每月第二個週日上午，廟埕有免費量血壓。'],
];

// FESTS：[農曆月, 起日, 迄日, 名稱]；lunar(d)：回傳 { mon, day, leap }
function nextBirthday(fests, lunar, today = new Date()) {
  const skip = new Set(['春節', '中秋', '尾牙']);
  for (let i = 0; i < 400; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i), L = lunar(d);
    if (!L || L.leap) continue;
    const f = fests.find(([m, a, , name]) => !skip.has(name) && m === L.mon && a === L.day);
    if (f) return { name: f[3], days: i, date: d };
  }
  return null;
}

export function notices({ fests, lunar, fahuiLine, wx }) {
  const today = new Date(), wk = weekNo(today), rnd = seedRand(wk), L = lunar(today);
  const out = [];
  if (wx?.kind === 'typhoon') out.push(['緊急', '颱風期間暫停夜間開放，請大家在家線上參拜，注意安全。', true]);
  const bd = nextBirthday(fests, lunar, today);
  if (bd) out.push(['神明生日', bd.days === 0 ? `今天是<b>${bd.name}</b>！歡迎來祝壽，戲台有酬神戲。` : `<b>${bd.name}</b>還有 <b>${bd.days}</b> 天（${bd.date.getMonth() + 1}/${bd.date.getDate()}），廟方準備中。`]);
  if (L && (L.mon >= 11 || L.mon === 1)) out.push(['登記', '新年度<b>光明燈、安太歲</b>開放登記，請到太歲殿。']);
  else if (L && (L.mon === 6 || L.mon === 7)) out.push(['登記', '<b>中元普渡</b>開放登記供品桌與普渡牌位。']);
  if (fahuiLine) out.push(['法會', fahuiLine]);
  out.push(['本週供品', `當季水果：${FRUIT[today.getMonth()]}。鮮花請挑香味淡的。`]);
  const pool = POOL.slice();
  while (out.length < 6 && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return { wk, list: out };
}

export function boardHtml({ list }, esc) {
  return `<div class="board">${list.map(([tag, text, urgent]) => `<div class="board-item${urgent ? ' urgent' : ''}"><span class="board-tag">${esc(tag)}</span><p>${text}</p></div>`).join('')}
    <p class="hint">公佈欄每週一換新內容。</p></div>`;
}

// 廟公記得：上次（隔天以後）求的籤
export function memoLine(memo, today, cn, esc) {
  if (!memo || memo.date === today) return '';
  const days = Math.round((new Date(today.replace(/-/g, '/')) - new Date(memo.date.replace(/-/g, '/'))) / 864e5);
  if (!(days >= 1 && days <= 30)) return '';
  const when = days === 1 ? '昨天' : days === 2 ? '前天' : `${days} 天前`;
  const what = memo.wish ? `問「${esc(memo.wish)}」` : '抽籤';
  return `廟公：「${when}你在${esc(memo.god)}前${what}，抽到第${cn(memo.no)}籤${memo.level ? `（${esc(memo.level)}）` : ''}，後來怎麼樣了？」`;
}
